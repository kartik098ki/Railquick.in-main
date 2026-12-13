import { NextResponse } from "next/server";
import { fetchRailkitPnr } from "@/lib/railkitService";
import {
  CACHE_TTLS,
  railkitCache,
  hashPnrCacheKey,
  checkRateLimit,
  getPrivatePnrHeaders,
} from "@/lib/railkitCacheAndLimiter";
import { guardApiRequest } from "@/lib/apiSecurity";

export async function GET(request: Request) {
  const denied = guardApiRequest(request, { scope: "pnr", limitPerMinute: 15 });
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const rawPnr = searchParams.get("pnr")?.trim() || "";
  const forceRefresh = searchParams.get("refresh") === "true" || searchParams.get("refresh") === "1";

  // 1. Strict 10-digit numeric validation
  const cleanPnr = rawPnr.replace(/\D/g, "");

  if (cleanPnr.length !== 10) {
    return NextResponse.json(
      {
        success: false,
        error: "Please enter a valid 10-digit PNR.",
      },
      { status: 400, headers: getPrivatePnrHeaders() }
    );
  }

  // 2. Per-IP Rate Limiting (protects API quota against rapid clicks / bot scraping)
  const rateStatus = checkRateLimit(request, "pnr", 15, 60_000);
  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many PNR lookups in a short time. Please wait ${rateStatus.retryAfterSeconds} seconds and try again.`,
        retryAfterSeconds: rateStatus.retryAfterSeconds,
      },
      {
        status: 429,
        headers: getPrivatePnrHeaders({
          "Retry-After": String(rateStatus.retryAfterSeconds),
        }),
      }
    );
  }

  // 3. Check private hashed PNR cache (prevents duplicate API call when redirecting /pnr -> /pnr/result)
  const pnrCacheKey = `normalized:pnr:rk:${hashPnrCacheKey(cleanPnr)}`;
  const existingEntry = railkitCache.getEntry(pnrCacheKey);
  if (existingEntry) {
    const ageMs = Date.now() - existingEntry.createdAt;
    if (!forceRefresh || ageMs < CACHE_TTLS.MIN_REFRESH_COOLDOWN_MS) {
      return NextResponse.json(
        {
          success: true,
          data: existingEntry.value,
          cached: true,
          lastUpdatedAt: new Date(existingEntry.createdAt).toISOString(),
          ageSeconds: Math.floor(ageMs / 1000),
        },
        { headers: getPrivatePnrHeaders() }
      );
    }
  }

  try {
    const outcome = await fetchRailkitPnr(cleanPnr, forceRefresh);
    if (!outcome.data) {
      return NextResponse.json(
        {
          success: false,
          error:
            outcome.errorMessage ||
            "PNR not found (Flushed or not yet generated). Please verify your 10-digit IRCTC PNR.",
        },
        { status: outcome.notFound ? 404 : 502, headers: getPrivatePnrHeaders() }
      );
    }

    const saved = railkitCache.set(pnrCacheKey, outcome.data, CACHE_TTLS.PNR_STATUS_MS);

    return NextResponse.json(
      {
        success: true,
        data: outcome.data,
        cached: false,
        lastUpdatedAt: new Date(saved.createdAt).toISOString(),
        ageSeconds: 0,
      },
      { headers: getPrivatePnrHeaders() }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Unable to fetch PNR details right now. Please verify the 10-digit PNR and try again.",
      },
      { status: 500, headers: getPrivatePnrHeaders() }
    );
  }
}
