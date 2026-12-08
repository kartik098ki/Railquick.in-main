import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import tls from "node:tls";
import { execSync } from "node:child_process";
import next from "next";

const RAILQUICK_PQC_CURVES = "X25519MLKEM768:P-384:X25519:P-256";
const RAILQUICK_TLS13_CIPHERS =
  "TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256:TLS_AES_128_GCM_SHA256";

tls.DEFAULT_ECDH_CURVE = RAILQUICK_PQC_CURVES;

const port = Number.parseInt(process.env.TLS_PORT || "3443", 10);
const hostname = process.env.HOSTNAME || "0.0.0.0";
const dev = process.env.NODE_ENV === "development";

function ensureTlsCredentials() {
  const envCert = process.env.TLS_CERT_PATH;
  const envKey = process.env.TLS_KEY_PATH;

  if (envCert && envKey && fs.existsSync(envCert) && fs.existsSync(envKey)) {
    return {
      cert: fs.readFileSync(envCert),
      key: fs.readFileSync(envKey),
      source: "env",
    };
  }

  const certDir = path.resolve(process.cwd(), ".next", "certs");
  const certPath = path.join(certDir, "localhost-p384.crt");
  const keyPath = path.join(certDir, "localhost-p384.key");

  if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
    fs.mkdirSync(certDir, { recursive: true });
    execSync(
      `openssl ecparam -name secp384r1 -genkey -noout -out "${keyPath}" && ` +
        `openssl req -new -x509 -key "${keyPath}" -out "${certPath}" -days 365 -subj "/CN=localhost"`,
      { stdio: "pipe" }
    );
  }

  return {
    cert: fs.readFileSync(certPath),
    key: fs.readFileSync(keyPath),
    source: "local-p384",
  };
}

async function main() {
  const { cert, key, source } = ensureTlsCredentials();
  const app = next({ dev, hostname, port });
  const handle = app.getRequestHandler();

  await app.prepare();

  const server = https.createServer(
    {
      key,
      cert,
      minVersion: "TLSv1.3",
      maxVersion: "TLSv1.3",
      ecdhCurve: RAILQUICK_PQC_CURVES,
      ciphers: RAILQUICK_TLS13_CIPHERS,
      honorCipherOrder: true,
      sessionTimeout: 300,
    },
    (req, res) => {
      res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-TLS-Key-Exchange", "X25519MLKEM768, P-384");
      handle(req, res);
    }
  );

  server.keepAliveTimeout = 60_000;
  server.headersTimeout = 65_000;

  server.listen(port, hostname, () => {
    console.log(
      `[RailQuick TLS] HTTPS TLS 1.3 (${RAILQUICK_PQC_CURVES}) listening on https://${hostname}:${port} (cert=${source}, openssl=${process.versions.openssl})`
    );
  });
}

main().catch((err) => {
  console.error("[RailQuick TLS] Startup failed:", err);
  process.exit(1);
});
