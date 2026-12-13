import { createHash, createHmac, randomBytes } from "node:crypto";
import { configure as configureRailkitSDK } from "railkit";
import {
  railkitCache,
  deduplicateRequest,
  getUpstreamPathCacheKey,
  getUpstreamPathTtlMs,
} from "@/lib/railkitCacheAndLimiter";
import { getRuntimeEnv } from "@/lib/runtimeEnv";

const BASE_URL = "https://api.railkit.in";
const SDK_VERSION = "1";
const DEFAULT_SDK_SIGNING_SECRET =
  getRuntimeEnv("RAILKIT_SDK_SIGNING_SECRET") ||
  "97c56e08b27b161124f88acd4f24d1bd50f48075f11dc23b9ea6c0bc9b2f8794";

export const PRIMARY_RAILKIT_KEY = getRuntimeEnv("RAILKIT_API_KEY");

export function getRailkitApiKey(): string {
  return getRuntimeEnv("RAILKIT_API_KEY", PRIMARY_RAILKIT_KEY);
}

export const IRCTC_DEV_API_KEY = PRIMARY_RAILKIT_KEY;
export const RAILKIT_API_KEYS = [PRIMARY_RAILKIT_KEY];

export interface RailkitRestResult {
  status: number;
  ok: boolean;
  json: any | null;
}

/**
 * Direct RailKit Enterprise REST client (`https://api.railkit.in`) with smart TTL caching,
 * in-flight request deduplication, and zero redundant retries to conserve API quota.
 */
export async function railkitRestGetWithStatus(
  path: string,
  timeoutMs = 10000,
  forceRefresh = false
): Promise<RailkitRestResult> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const cacheKey = getUpstreamPathCacheKey(cleanPath);
  const ttlMs = getUpstreamPathTtlMs(cleanPath);

  if (!forceRefresh) {
    const cached = railkitCache.get(cacheKey);
    if (cached) {
      return { status: 200, ok: true, json: cached };
    }
  }

  return deduplicateRequest(`rest:${cacheKey}`, async () => {
    try {
      const apiKey = getRailkitApiKey();
      if (!apiKey) {
        return { status: 500, ok: false, json: { success: false, error: "Railway telemetry key not configured." } };
      }
      const securityHeaders = buildSdkSecurityHeaders("GET", cleanPath, apiKey);
      const res = await fetch(`${BASE_URL}${cleanPath}`, {
        method: "GET",
        headers: {
          "x-api-key": apiKey,
          accept: "application/json",
          ...securityHeaders,
        },
        signal: AbortSignal.timeout(timeoutMs),
        cache: "no-store",
      });

      const clockShifted = updateClockOffsetFromHeader(res.headers.get("date"));
      const json = await res.json().catch(() => null);

      if (res.ok && json && json.success !== false) {
        railkitCache.set(cacheKey, json, ttlMs);
        return { status: res.status, ok: true, json };
      }

      // Only retry once on 401/403 clock-skew failure (never duplicate billable 400/404 calls)
      if ((res.status === 401 || res.status === 403) && clockShifted) {
        const retryHeaders = buildSdkSecurityHeaders("GET", cleanPath, apiKey, "", getServerNowMs());
        const retryRes = await fetch(`${BASE_URL}${cleanPath}`, {
          method: "GET",
          headers: {
            "x-api-key": apiKey,
            accept: "application/json",
            ...retryHeaders,
          },
          signal: AbortSignal.timeout(timeoutMs),
          cache: "no-store",
        });
        const retryJson = await retryRes.json().catch(() => null);
        if (retryRes.ok && retryJson && retryJson.success !== false) {
          railkitCache.set(cacheKey, retryJson, ttlMs);
          return { status: retryRes.status, ok: true, json: retryJson };
        }
        return { status: retryRes.status, ok: false, json: retryJson };
      }

      return { status: res.status, ok: false, json };
    } catch {
      return { status: 502, ok: false, json: null };
    }
  });
}

export function ensureRailkitConfigured(apiKey?: string): string {
  const key = (apiKey || getRailkitApiKey()).trim();
  if (!key) return "";
  try {
    configureRailkitSDK(key);
  } catch {
    // Ignore SDK reconfigure warning if already initialized
  }
  return key;
}

export async function irctcDevGet(path: string, timeoutMs = 10000): Promise<any | null> {
  const result = await railkitRestGetWithStatus(path, timeoutMs, false);
  return result.ok ? result.json : null;
}

// Automatically tracks offset between local machine clock and real upstream server clock
let serverClockOffsetMs = 0;
let hasSyncedClock = false;

export function getServerNowMs(): number {
  return Date.now() + serverClockOffsetMs;
}

export function getServerDate(): Date {
  return new Date(getServerNowMs());
}

/**
 * Formats relative ("today", "yesterday", "tomorrow") or explicit dates into DD-MM-YYYY
 * using the real server IST clock so local machine date skew never breaks live tracking.
 */
export function formatDateForRailKit(rawDate?: string, baseNow?: Date): string {
  // Convert UTC epoch to IST (+05:30)
  const ref = baseNow || getServerDate();
  const istTime = new Date(ref.getTime() + (330 + ref.getTimezoneOffset()) * 60000);

  const fmt = (d: Date) =>
    `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;

  if (!rawDate || rawDate === "today") {
    return fmt(istTime);
  }
  if (rawDate === "yesterday") {
    return fmt(new Date(istTime.getTime() - 86400000));
  }
  if (rawDate === "tomorrow") {
    return fmt(new Date(istTime.getTime() + 86400000));
  }

  if (/^\d{2}-\d{2}-\d{4}$/.test(rawDate)) {
    return rawDate;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(rawDate)) {
    const [d, m, y] = rawDate.split("/");
    return `${d}-${m}-${y}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    const [y, m, d] = rawDate.split("-");
    return `${d}-${m}-${y}`;
  }

  const MONTHS: Record<string, string> = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
  };
  const matchDMMMY = rawDate.match(/^(\d{1,2})[-/ ]([a-zA-Z]{3})[-/ ](\d{4})/);
  if (matchDMMMY) {
    const d = matchDMMMY[1].padStart(2, "0");
    const m = MONTHS[matchDMMMY[2].toLowerCase()] || "01";
    const y = matchDMMMY[3];
    return `${d}-${m}-${y}`;
  }

  const parsed = new Date(rawDate);
  if (!isNaN(parsed.getTime())) {
    return fmt(parsed);
  }

  return rawDate;
}

function buildSdkSecurityHeaders(
  method: string,
  path: string,
  apiKey: string,
  payload = "",
  timestampMs = getServerNowMs()
) {
  const timestamp = String(timestampMs);
  const nonce = randomBytes(32).toString("hex");
  const payloadHash = createHash("sha256").update(payload).digest("hex");
  const canonical = [
    method.toUpperCase(),
    path,
    timestamp,
    nonce,
    payloadHash,
    apiKey.trim(),
  ].join("\n");

  const signature = createHmac("sha256", DEFAULT_SDK_SIGNING_SECRET)
    .update(canonical)
    .digest("hex");

  return {
    "x-irctc-sdk-ts": timestamp,
    "x-irctc-sdk-nonce": nonce,
    "x-irctc-sdk-payload-sha256": payloadHash,
    "x-irctc-sdk-signature": signature,
    "x-irctc-sdk-version": SDK_VERSION,
  };
}

function updateClockOffsetFromHeader(dateHeader: string | null): boolean {
  if (!dateHeader) return false;
  const srvMs = new Date(dateHeader).getTime();
  if (isNaN(srvMs)) return false;
  const newOffset = srvMs - Date.now();
  const changedSignificantly = Math.abs(newOffset - serverClockOffsetMs) > 45_000;
  serverClockOffsetMs = newOffset;
  hasSyncedClock = true;
  return changedSignificantly;
}

/**
 * Performs a signed GET request to https://api.railkit.in{path} using the official
 * RailKit v6 SDK HMAC-SHA256 headers, rotating across available API keys,
 * automatically correcting for any local machine clock offset, and applying
 * smart TTL caching + in-flight request deduplication.
 */
export async function railkitSignedGet(
  path: string,
  timeoutMs = 6500,
  forceRefresh = false
): Promise<any | null> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const cacheKey = getUpstreamPathCacheKey(cleanPath);
  const ttlMs = getUpstreamPathTtlMs(cleanPath);

  if (!forceRefresh) {
    const cached = railkitCache.get(cacheKey);
    if (cached) {
      return cached;
    }
  }

  return deduplicateRequest(cacheKey, async () => {
    const liveKey = getRailkitApiKey();
    const keys = liveKey ? [liveKey] : [];
    for (const apiKey of keys) {
      try {
        const securityHeaders = buildSdkSecurityHeaders("GET", cleanPath, apiKey);
        const res = await fetch(`${BASE_URL}${cleanPath}`, {
          method: "GET",
          headers: {
            "x-api-key": apiKey.trim(),
            Accept: "application/json",
            ...securityHeaders,
          },
          signal: AbortSignal.timeout(timeoutMs),
          cache: "no-store",
        });

        // Respect upstream 429 rate-limit without infinite retry loops
        if (res.status === 429) {
          continue;
        }

        const clockShifted = updateClockOffsetFromHeader(res.headers.get("date"));
        const json = await res.json().catch(() => null);

        if (res.ok && json && json.success !== false) {
          railkitCache.set(cacheKey, json, ttlMs);
          return json;
        }

        // If the first request failed due to local clock skew (e.g. machine date set to future/past),
        // immediately retry once with the synced server timestamp!
        if (clockShifted || (!res.ok && res.headers.get("date"))) {
          const retryHeaders = buildSdkSecurityHeaders("GET", cleanPath, apiKey, "", getServerNowMs());
          const retryRes = await fetch(`${BASE_URL}${cleanPath}`, {
            method: "GET",
            headers: {
              "x-api-key": apiKey.trim(),
              Accept: "application/json",
              ...retryHeaders,
            },
            signal: AbortSignal.timeout(timeoutMs),
            cache: "no-store",
          });
          const retryJson = await retryRes.json().catch(() => null);
          if (retryRes.ok && retryJson && retryJson.success !== false) {
            railkitCache.set(cacheKey, retryJson, ttlMs);
            return retryJson;
          }
        }
      } catch {
        // Try next key
      }
    }

    return null;
  });
}

export function isClockSynced(): boolean {
  return hasSyncedClock;
}
