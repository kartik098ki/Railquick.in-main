import { NextResponse } from "next/server";
import { fetchRailkitLiveTrain } from "@/lib/railkitService";
import { formatDateForRailKit } from "@/lib/railkitClient";
import {
  CACHE_TTLS,
  railkitCache,
  checkRateLimit,
  getPublicTrainHeaders,
} from "@/lib/railkitCacheAndLimiter";
import { guardApiRequest } from "@/lib/apiSecurity";

export async function GET(request: Request) {
  const denied = guardApiRequest(request, { scope: "train", limitPerMinute: 30 });
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const rawTrainNo =
    searchParams.get("trainNumber")?.trim() || searchParams.get("trainNo")?.trim() || "";
  const trainNumber = rawTrainNo.replace(/\D/g, "").slice(0, 6);
  const rawDate = (searchParams.get("date")?.trim() || "").slice(0, 20);
  const forceRefresh = searchParams.get("refresh") === "true" || searchParams.get("refresh") === "1";

  if (!trainNumber || !/^\d{4,5}$/.test(trainNumber)) {
    return NextResponse.json(
      { success: false, error: "Please provide a valid 5-digit Indian Railways train number." },
      { status: 400 }
    );
  }

  // Per-IP Rate Limit check (30 requests/minute per IP for live train tracking)
  const rateStatus = checkRateLimit(request, "train", 30, 60_000);
  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many train tracking requests. Please wait ${rateStatus.retryAfterSeconds} seconds before refreshing.`,
        retryAfterSeconds: rateStatus.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateStatus.retryAfterSeconds) },
      }
    );
  }

  const formattedDate = formatDateForRailKit(rawDate);
  const trainCacheKey = `route:train:v3:${trainNumber}:${formattedDate}`;

  // Check smart cache (2-min TTL for live train telemetry; 45s manual refresh cooldown)
  const existingEntry = railkitCache.getEntry(trainCacheKey);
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
        { headers: getPublicTrainHeaders(60, 120) }
      );
    }
  }

  try {
    const outcome = await fetchRailkitLiveTrain(trainNumber, rawDate, forceRefresh);
    if (!outcome.data) {
      return NextResponse.json(
        {
          success: false,
          error:
            outcome.errorMessage ||
            `Live status is unavailable for Train ${trainNumber}. Please verify the 5-digit train number.`,
        },
        { status: outcome.statusCode || 404 }
      );
    }

    const saved = railkitCache.set(trainCacheKey, outcome.data, CACHE_TTLS.LIVE_TRAIN_MS);

    return NextResponse.json(
      {
        success: true,
        data: outcome.data,
        cached: false,
        lastUpdatedAt: new Date(saved.createdAt).toISOString(),
        ageSeconds: 0,
      },
      { headers: getPublicTrainHeaders(60, 120) }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: `Unable to load live status for Train ${trainNumber} right now. Please try again shortly.`,
      },
      { status: 503 }
    );
  }
}
