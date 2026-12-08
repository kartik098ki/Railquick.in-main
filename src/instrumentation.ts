/**
 * Next.js Server Instrumentation Hook.
 * Runs once when the Node.js runtime initializes to activate Hybrid ML-KEM + P-384
 * TLS key exchange and high-throughput HTTP/HTTPS keep-alive connection pooling.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { applyNodePqcTlsDefaults } = await import("@/lib/tlsConfig");
    await applyNodePqcTlsDefaults();
  }
}
