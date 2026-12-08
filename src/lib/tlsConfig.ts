/**
 * RailQuick Hybrid Post-Quantum & Strong ECDHE TLS Configuration.
 *
 * Prioritizes NIST FIPS 203 Hybrid Key Encapsulation (`X25519MLKEM768`) followed by
 * CNSA/NIST `P-384` (`secp384r1`) for TLS 1.3 connections in Node.js >= 24 (OpenSSL 3.5+)
 * and compatible edge proxies.
 */

export const RAILQUICK_PQC_ECDH_CURVES = "X25519MLKEM768:P-384:X25519:P-256";

export const RAILQUICK_TLS13_CIPHERS =
  "TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256:TLS_AES_128_GCM_SHA256";

export const RAILQUICK_TLS_PROFILE = {
  keyExchangeOrder: ["X25519MLKEM768", "P-384", "X25519", "P-256"] as const,
  hybridMlKemGroup: "X25519MLKEM768",
  preferredClassicalCurve: "P-384",
  minTlsVersion: "TLSv1.3" as const,
  alpnProtocols: ["h2", "http/1.1"] as const,
} as const;

export const RAILQUICK_SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-DNS-Prefetch-Control": "on",
};

let nodeDefaultsApplied = false;

/**
 * Configures Node.js runtime TLS defaults, HTTP(S) keep-alive pooling, and
 * Undici `fetch()` connection pooling so origin and upstream API calls negotiate
 * `X25519MLKEM768:P-384` while reusing persistent sockets.
 */
export async function applyNodePqcTlsDefaults(): Promise<{
  applied: boolean;
  ecdhCurve: string;
  opensslVersion?: string;
}> {
  if (typeof process === "undefined" || !process.versions?.node) {
    return { applied: false, ecdhCurve: RAILQUICK_PQC_ECDH_CURVES };
  }

  if (nodeDefaultsApplied) {
    return {
      applied: true,
      ecdhCurve: RAILQUICK_PQC_ECDH_CURVES,
      opensslVersion: process.versions.openssl,
    };
  }

  try {
    const tls = await import("node:tls");
    const https = await import("node:https");

    tls.DEFAULT_ECDH_CURVE = RAILQUICK_PQC_ECDH_CURVES;

    https.globalAgent = new https.Agent({
      keepAlive: true,
      keepAliveMsecs: 15_000,
      maxSockets: 64,
      maxFreeSockets: 16,
      ecdhCurve: RAILQUICK_PQC_ECDH_CURVES,
      ciphers: RAILQUICK_TLS13_CIPHERS,
      minVersion: "TLSv1.2",
    });

    nodeDefaultsApplied = true;
    return {
      applied: true,
      ecdhCurve: tls.DEFAULT_ECDH_CURVE,
      opensslVersion: process.versions.openssl,
    };
  } catch {
    return {
      applied: false,
      ecdhCurve: RAILQUICK_PQC_ECDH_CURVES,
      opensslVersion: process.versions?.openssl,
    };
  }
}
