import { createHash } from "node:crypto";

/**
 * Intelligent API Optimization Layer for RailQuick Railway Integrations:
 * 1. Multi-tier TTL Smart Cache (Static Train Info, Search, Live Running Status, Private Hashed PNR)
 * 2. In-Flight Request Deduplication (coalesces simultaneous identical requests into 1 API call)
 * 3. Per-IP Sliding-Window Rate Limiter (protects API credits against rapid clicks / bots)
 * 4. Smart Refresh & Cache-Control Header Builders (strict private no-store for PNR)
 */

export const CACHE_TTLS = {
  /** Static train schedule, route & coach info: 24 hours */
  TRAIN_INFO_MS: 24 * 60 * 60 * 1000,
  /** Completed historical journey data: 12 hours */
  TRAIN_HISTORY_MS: 12 * 60 * 60 * 1000,
  /** Train search / autocomplete queries: 6 hours */
  TRAIN_SEARCH_MS: 6 * 60 * 60 * 1000,
  /** Private PNR reservation status (server-memory, SHA-256 hashed key): 5 minutes */
  PNR_STATUS_MS: 5 * 60 * 1000,
  /** Live train running status (location, delay, platform ETA): 2 minutes */
  LIVE_TRAIN_MS: 2 * 60 * 1000,
  /** Minimum cooldown before a forced manual refresh triggers a new upstream call: 45 seconds */
  MIN_REFRESH_COOLDOWN_MS: 45 * 1000,
} as const;

interface CacheItem<T> {
  value: T;
  createdAt: number;
  expiresAt: number;
}

class SmartLRUCache<T = any> {
  private store = new Map<string, CacheItem<T>>();
  private maxEntries: number;

  constructor(maxEntries = 1500) {
    this.maxEntries = maxEntries;
  }

  getEntry(key: string): CacheItem<T> | null {
    const item = this.store.get(key);
    if (!item) return null;

    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }

    // Refresh LRU order
    this.store.delete(key);
    this.store.set(key, item);
    return item;
  }

  get(key: string): T | null {
    const entry = this.getEntry(key);
    return entry ? entry.value : null;
  }

  set(key: string, value: T, ttlMs: number): CacheItem<T> {
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    const now = Date.now();
    const entry: CacheItem<T> = {
      value,
      createdAt: now,
      expiresAt: now + ttlMs,
    };
    this.store.set(key, entry);
    return entry;
  }

  delete(key: string): void {
    this.store.delete(key);
  }
}

// Singleton cache & deduplication registries across hot reloads
const globalForRailkit = globalThis as unknown as {
  __rqSmartCache?: SmartLRUCache<any>;
  __rqInFlight?: Map<string, Promise<any>>;
  __rqRateLimits?: Map<string, number[]>;
};

export const railkitCache =
  globalForRailkit.__rqSmartCache ?? (globalForRailkit.__rqSmartCache = new SmartLRUCache(2000));

const inFlightRequests =
  globalForRailkit.__rqInFlight ?? (globalForRailkit.__rqInFlight = new Map<string, Promise<any>>());

const rateLimitWindows =
  globalForRailkit.__rqRateLimits ?? (globalForRailkit.__rqRateLimits = new Map<string, number[]>());

/**
 * Hashes a sensitive identifier (like a 10-digit PNR) with SHA-256 so raw PNRs
 * are never stored as plain-text cache keys in memory.
 */
export function hashPnrCacheKey(cleanPnr: string): string {
  const digest = createHash("sha256")
    .update(`rq_pnr_v1:${cleanPnr.trim()}`)
    .digest("hex");
  return `pnr:${digest}`;
}

/**
 * Coalesces simultaneous identical requests into a single execution.
 * While `key` is in flight, any subsequent caller with the same `key` awaits the same Promise.
 */
export async function deduplicateRequest<T>(
  key: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const existing = inFlightRequests.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = (async () => {
    try {
      return await fetcher();
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, promise);
  return promise;
}

/**
 * Determines the appropriate cache TTL for a raw RailKit upstream path.
 */
export function getUpstreamPathTtlMs(cleanPath: string): number {
  const lower = cleanPath.toLowerCase();
  if (lower.includes("/pnr/")) {
    return CACHE_TTLS.PNR_STATUS_MS;
  }
  if (lower.includes("/live/")) {
    return CACHE_TTLS.LIVE_TRAIN_MS;
  }
  if (lower.includes("/history/")) {
    return CACHE_TTLS.TRAIN_HISTORY_MS;
  }
  if (lower.includes("/info")) {
    return CACHE_TTLS.TRAIN_INFO_MS;
  }
  if (lower.includes("/search") || lower.includes("/trains/")) {
    return CACHE_TTLS.TRAIN_SEARCH_MS;
  }
  return CACHE_TTLS.LIVE_TRAIN_MS;
}

/**
 * Builds a privacy-safe cache key for an upstream RailKit path (hashes PNR paths).
 */
export function getUpstreamPathCacheKey(cleanPath: string): string {
  const pnrMatch = cleanPath.match(/\/pnr\/(\d{10})/);
  if (pnrMatch) {
    return `upstream:${hashPnrCacheKey(pnrMatch[1])}`;
  }
  return `upstream:${cleanPath.toLowerCase()}`;
}

/**
 * Extracts client IP address from standard Cloudflare / proxy headers.
 */
export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "local-client";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sliding-window per-IP rate limiter to prevent rapid repeated clicks or automated abuse
 * from exhausting RailKit API quota.
 */
export function checkRateLimit(
  request: Request,
  bucket: "pnr" | "train" | "search",
  maxRequestsPerMinute = 20,
  windowMs = 60_000
): RateLimitResult {
  const ip = getClientIp(request);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const windowStart = now - windowMs;

  const timestamps = (rateLimitWindows.get(key) || []).filter((ts) => ts > windowStart);

  if (timestamps.length >= maxRequestsPerMinute) {
    const oldestInWindow = timestamps[0] || now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + windowMs - now) / 1000)
    );
    rateLimitWindows.set(key, timestamps);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  timestamps.push(now);
  rateLimitWindows.set(key, timestamps);

  // Periodic cleanup if map grows large
  if (rateLimitWindows.size > 5000) {
    for (const [k, list] of rateLimitWindows.entries()) {
      if (list.every((ts) => ts <= windowStart)) {
        rateLimitWindows.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequestsPerMinute - timestamps.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Strict private headers for PNR endpoints — ensures CDNs/Cloudflare never publicly cache PNR data.
 */
export function getPrivatePnrHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "Cache-Control": "private, no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
    Expires: "0",
    "X-Robots-Tag": "noindex, nofollow",
    ...extra,
  };
}

/**
 * Cache headers for public non-sensitive train schedule / live status endpoints.
 */
export function getPublicTrainHeaders(
  maxAgeSeconds = 45,
  staleWhileRevalidateSeconds = 60,
  extra?: Record<string, string>
): Record<string, string> {
  return {
    "Cache-Control": `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}, stale-while-revalidate=${staleWhileRevalidateSeconds}`,
    ...extra,
  };
}
