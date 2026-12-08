/**
 * Cloudflare Free-Tier Deployment & Caching Configuration Reference for RailQuick
 * - Compatible with Cloudflare Workers Free Tier (nodejs_compat enabled)
 * - Uses in-worker LRU + TTL smart cache (no paid KV or R2 required)
 * - Ensures private PNR lookups are never cached at public CDN edge
 */
export const cloudflareConfig = {
  workerName: "railquick-web",
  domain: "https://railquick.in",
  freeTierMode: true,
  staticAssetsCacheControl: "public, max-age=31536000, immutable",
  pnrApiCacheControl: "private, no-store, no-cache, must-revalidate",
  tlsProfile: {
    minVersion: "TLSv1.3",
    preferredKeyExchange: "X25519MLKEM768:P-384:X25519:P-256",
    hybridMlKem: "X25519MLKEM768",
    ecdhFallback: "secp384r1",
  },
  requiredEnvVars: [
    "RAILKIT_API_KEY",
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
  ],
} as const;
