import { NextResponse } from "next/server";
import {
  normalizeLiveTrainResponse,
  buildFallbackJourneyFromDirectory,
} from "@/lib/railkitNormalizer";
import { irctcDevGet, formatDateForRailKit } from "@/lib/railkitClient";
import { fetchLiveTrainWithIrctcApi } from "@/lib/irctcClient";
import { TRAIN_DIRECTORY } from "@/lib/trainDatabase";
import {
  CACHE_TTLS,
  railkitCache,
  deduplicateRequest,
  checkRateLimit,
  getPublicTrainHeaders,
} from "@/lib/railkitCacheAndLimiter";

export async function GET(request: Request) {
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
  const trainCacheKey = `normalized:train:${trainNumber}:${(rawDate || "today").toLowerCase()}`;

  // Check smart cache (60s TTL for live train telemetry)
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
        { headers: getPublicTrainHeaders(45, 60) }
      );
    }
  }

  try {
    const resultData = await deduplicateRequest(trainCacheKey, async () => {
      // Primary: Live IrctcApi SDK (live.getStatus + trains.getSchedule) using configured API key
      const irctcTrain = await fetchLiveTrainWithIrctcApi(trainNumber, rawDate);
      if (irctcTrain) {
        return irctcTrain;
      }

      // Secondary: Direct api.irctc.dev live REST check using same single API key
      const irctcToday = await irctcDevGet(`/api/v1/trains/${trainNumber}/live/today`, 6500);
      if (irctcToday?.data) {
        const normalized = normalizeLiveTrainResponse(irctcToday, trainNumber, formattedDate);
        if (normalized) return normalized;
      }

      // Resilient fallback only when train is in verified directory
      if (TRAIN_DIRECTORY[trainNumber]) {
        return buildFallbackJourneyFromDirectory(trainNumber, formattedDate, rawDate);
      }

      return null;
    });

    if (!resultData) {
      return NextResponse.json(
        {
          success: false,
          error: `Train ${trainNumber} was not found. Please check the 5-digit train number and try again.`,
        },
        { status: 404 }
      );
    }

    const saved = railkitCache.set(trainCacheKey, resultData, CACHE_TTLS.LIVE_TRAIN_MS);

    return NextResponse.json(
      {
        success: true,
        data: resultData,
        cached: false,
        lastUpdatedAt: new Date(saved.createdAt).toISOString(),
        ageSeconds: 0,
      },
      { headers: getPublicTrainHeaders(45, 60) }
    );
  } catch (err: any) {
    console.warn("Live train status upstream notice:", err?.message || err);
    if (TRAIN_DIRECTORY[trainNumber]) {
      const fallbackData = buildFallbackJourneyFromDirectory(trainNumber, formattedDate, rawDate);
      return NextResponse.json(
        {
          success: true,
          data: fallbackData,
          cached: false,
          lastUpdatedAt: new Date().toISOString(),
        },
        { headers: getPublicTrainHeaders(30, 30) }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: `Live status could not be loaded for Train ${trainNumber}. Please verify the train number.`,
      },
      { status: 502 }
    );
  }
}
