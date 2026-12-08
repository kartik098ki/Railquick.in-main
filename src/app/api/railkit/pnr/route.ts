import { NextResponse } from "next/server";
import { normalizePNRResponse, normalizeLiveTrainResponse } from "@/lib/railkitNormalizer";
import { IRCTC_DEV_API_KEY, irctcDevGet } from "@/lib/railkitClient";
import { fetchPnrWithIrctcApi } from "@/lib/irctcClient";
import {
  CACHE_TTLS,
  railkitCache,
  hashPnrCacheKey,
  deduplicateRequest,
  checkRateLimit,
  getPrivatePnrHeaders,
} from "@/lib/railkitCacheAndLimiter";

async function fetchIrctcDevPnr(cleanPnr: string): Promise<any | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`https://api.irctc.dev/api/v1/pnr/${cleanPnr}`, {
      method: "GET",
      headers: {
        "x-api-key": IRCTC_DEV_API_KEY,
        accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      return {
        _notFound: res.status === 404 || res.status === 400,
        _error: errJson?.message || errJson?.error,
      };
    }
    const json = await res.json();
    if (json && (json.data || json.train_number || json.pnr_number || json.pnr)) {
      return json.data ? json : { data: json };
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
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
  const pnrCacheKey = `normalized:${hashPnrCacheKey(cleanPnr)}`;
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
    // 4. Lookup strictly through our configured IRCTC/RailKit API key
    const lookupOutcome = await deduplicateRequest(pnrCacheKey, async () => {
      const irctcOutcome = await fetchPnrWithIrctcApi(cleanPnr);
      if (irctcOutcome.data) {
        return { ok: true as const, data: irctcOutcome.data };
      }

      if (irctcOutcome.notFound) {
        return {
          ok: false as const,
          status: 404,
          error:
            irctcOutcome.errorMessage ||
            "PNR not found (Flushed or invalid 10-digit IRCTC PNR). Please verify your PNR number.",
        };
      }

      // Secondary REST probe on the exact same single IRCTC API key
      const pnrJson = await fetchIrctcDevPnr(cleanPnr);
      if (pnrJson?._notFound) {
        return {
          ok: false as const,
          status: 404,
          error:
            pnrJson._error ||
            "PNR not found (Flushed or invalid 10-digit IRCTC PNR). Please verify your PNR number.",
        };
      }

      if (pnrJson && pnrJson.data) {
        const journeyData = normalizePNRResponse(pnrJson, cleanPnr);
        if (journeyData && journeyData.train.number) {
          const liveRest = await irctcDevGet(
            `/api/v1/trains/${journeyData.train.number}/live/today`,
            6500
          );
          if (liveRest?.data) {
            const liveNorm = normalizeLiveTrainResponse(liveRest, journeyData.train.number, "today");
            if (liveNorm?.live) {
              journeyData.live = liveNorm.live;
            }
          }
          return { ok: true as const, data: journeyData };
        }
      }

      return {
        ok: false as const,
        status: 502,
        error: "Unable to verify this PNR with railway servers right now. Please try again shortly.",
      };
    });

    if (!lookupOutcome.ok) {
      return NextResponse.json(
        {
          success: false,
          error: lookupOutcome.error,
        },
        { status: lookupOutcome.status, headers: getPrivatePnrHeaders() }
      );
    }

    const saved = railkitCache.set(pnrCacheKey, lookupOutcome.data, CACHE_TTLS.PNR_STATUS_MS);

    return NextResponse.json(
      {
        success: true,
        data: lookupOutcome.data,
        cached: false,
        lastUpdatedAt: new Date(saved.createdAt).toISOString(),
        ageSeconds: 0,
      },
      { headers: getPrivatePnrHeaders() }
    );
  } catch (err: any) {
    console.warn("PNR lookup error:", err?.message || err);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to fetch PNR details right now. Please verify the 10-digit PNR and try again.",
      },
      { status: 500, headers: getPrivatePnrHeaders() }
    );
  }
}
