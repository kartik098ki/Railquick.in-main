import tls from "node:tls";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Duplex } from "node:stream";
import { execSync } from "node:child_process";

const RAILQUICK_PQC_CURVES = "X25519MLKEM768:P-384:X25519:P-256";
const RAILQUICK_TLS13_CIPHERS =
  "TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256:TLS_AES_128_GCM_SHA256";

function createInMemorySocketPair() {
  const clientSide = new Duplex({
    read() {},
    write(chunk, _encoding, callback) {
      serverSide.push(chunk);
      callback();
    },
    final(callback) {
      serverSide.push(null);
      callback();
    },
  });

  const serverSide = new Duplex({
    read() {},
    write(chunk, _encoding, callback) {
      clientSide.push(chunk);
      callback();
    },
    final(callback) {
      clientSide.push(null);
      callback();
    },
  });

  return [clientSide, serverSide];
}

function runHandshake(key, cert, serverCurve, clientCurve) {
  return new Promise((resolve, reject) => {
    const [clientPipe, serverPipe] = createInMemorySocketPair();
    const sCtx = tls.createSecureContext({
      key,
      cert,
      minVersion: "TLSv1.3",
      maxVersion: "TLSv1.3",
      ecdhCurve: serverCurve,
      ciphers: RAILQUICK_TLS13_CIPHERS,
      honorCipherOrder: true,
    });

    const serverSocket = new tls.TLSSocket(serverPipe, {
      isServer: true,
      secureContext: sCtx,
    });

    const clientSocket = tls.connect(
      {
        socket: clientPipe,
        rejectUnauthorized: false,
        minVersion: "TLSv1.3",
        ecdhCurve: clientCurve,
      },
      () => {
        const result = {
          clientRequestedCurve: clientCurve,
          serverCurveList: serverCurve,
          protocol: clientSocket.getProtocol(),
          cipher: clientSocket.getCipher()?.name,
          ephemeralKeyInfo: clientSocket.getEphemeralKeyInfo(),
        };
        clientSocket.end();
        serverSocket.end();
        resolve(result);
      }
    );

    clientSocket.on("error", reject);
    serverSocket.on("error", reject);
  });
}

async function main() {
  const opensslVer = process.versions.openssl;
  const hasP384Curve = crypto.getCurves().includes("secp384r1");
  const mlkemPair = crypto.generateKeyPairSync("ml-kem-768");

  if (!hasP384Curve) {
    throw new Error("secp384r1 (P-384) is not available in crypto.getCurves()");
  }
  if (mlkemPair.publicKey.asymmetricKeyType !== "ml-kem-768") {
    throw new Error("ML-KEM-768 key generation failed");
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "railquick-tls-verify-"));
  const keyPath = path.join(tmpDir, "key.pem");
  const certPath = path.join(tmpDir, "cert.pem");

  try {
    execSync(
      `openssl ecparam -name secp384r1 -genkey -noout -out "${keyPath}" && ` +
        `openssl req -new -x509 -key "${keyPath}" -out "${certPath}" -days 1 -subj "/CN=railquick.in"`,
      { stdio: "pipe" }
    );

    const key = fs.readFileSync(keyPath);
    const cert = fs.readFileSync(certPath);

    const mlkemResult = await runHandshake(key, cert, RAILQUICK_PQC_CURVES, "X25519MLKEM768");
    const p384Result = await runHandshake(key, cert, RAILQUICK_PQC_CURVES, "P-384");

    if (mlkemResult.protocol !== "TLSv1.3") {
      throw new Error(`Expected TLSv1.3 for X25519MLKEM768, got ${mlkemResult.protocol}`);
    }
    if (
      p384Result.protocol !== "TLSv1.3" ||
      p384Result.ephemeralKeyInfo?.name !== "secp384r1" ||
      p384Result.ephemeralKeyInfo?.size !== 384
    ) {
      throw new Error(`P-384 negotiation assertion failed: ${JSON.stringify(p384Result)}`);
    }

    // Confirm a strict classical-only server rejects an X25519MLKEM768-only client
    let classicalOnlyRejectedMlKem = false;
    try {
      await runHandshake(key, cert, "X25519:P-256", "X25519MLKEM768");
    } catch {
      classicalOnlyRejectedMlKem = true;
    }
    if (!classicalOnlyRejectedMlKem) {
      throw new Error("Expected classical-only server to fail X25519MLKEM768-only handshake");
    }

    console.log(
      JSON.stringify(
        {
          status: "PASS",
          nodeVersion: process.version,
          opensslVersion: opensslVer,
          mlKem768KeyGen: "ok",
          p384CurveSupported: hasP384Curve,
          hybridMlKemHandshake: mlkemResult,
          p384Handshake: p384Result,
          classicalServerRejectedMlKemOnlyClient: classicalOnlyRejectedMlKem,
        },
        null,
        2
      )
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("TLS verification failed:", err);
  process.exit(1);
});
