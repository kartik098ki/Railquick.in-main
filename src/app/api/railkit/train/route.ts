import { NextResponse } from "next/server";
import {
  getTrainInfo as railkitGetTrainInfo,
} from "railkit";
import {
  normalizeLiveTrainResponse,
  buildJourneyFromTrainInfo,
  buildFallbackJourneyFromDirectory,
} from "@/lib/railkitNormalizer";
import { irctcDevGet, railkitSignedGet, formatDateForRailKit } from "@/lib/railkitClient";
import { fetchLiveTrainWithIrctcApi } from "@/lib/irctcClient";
import {
  CACHE_TTLS,
  railkitCache,
  deduplicateRequest,
  checkRateLimit,
  getPublicTrainHeaders,
} from "@/lib/railkitCacheAndLimiter";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const trainNumber =
    searchParams.get("trainNumber")?.trim() || searchParams.get("trainNo")?.trim() || "";
  const rawDate = searchParams.get("date")?.trim() || "";
  const forceRefresh = searchParams.get("refresh") === "true" || searchParams.get("refresh") === "1";

  if (!trainNumber) {
    return NextResponse.json(
      { success: false, error: "Please provide a valid train number." },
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

  let formattedDate = formatDateForRailKit(rawDate);
  const trainCacheKey = `normalized:train:${trainNumber.toLowerCase()}:${(rawDate || "today").toLowerCase()}`;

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
      // 0. Primary: Official irctc-api SDK (IrctcApi.live.getStatus / IrctcApi.trains.getSchedule)
      const irctcTrain = await fetchLiveTrainWithIrctcApi(trainNumber, rawDate);
      if (irctcTrain) {
        return irctcTrain;
      }

      // 1A. When date is "today" (or empty), try api.irctc.dev first, then RailKit V1
      if (!rawDate || rawDate === "today") {
        const irctcToday = await irctcDevGet(`/api/v1/trains/${trainNumber}/live/today`, 6500);
        formattedDate = formatDateForRailKit(rawDate);
        if (irctcToday?.data) {
          const normalized = normalizeLiveTrainResponse(irctcToday, trainNumber, formattedDate);
          if (normalized) return normalized;
        }
        const todayJson = await railkitSignedGet(
          `/api/v1/trains/${trainNumber}/live/today`,
          6500,
          forceRefresh
        );
        if (todayJson?.success && todayJson?.data) {
          const normalized = normalizeLiveTrainResponse(todayJson, trainNumber, formattedDate);
          if (normalized) return normalized;
        }
      }

      // 1B. Try api.irctc.dev & V1 live endpoint with DD-MM-YYYY date
      const initialDate = formattedDate;
      const irctcV1 = await irctcDevGet(
        `/api/v1/trains/${trainNumber}/live/${encodeURIComponent(initialDate)}`,
        6500
      );
      if (irctcV1?.data) {
        const normalized = normalizeLiveTrainResponse(irctcV1, trainNumber, initialDate);
        if (normalized) return normalized;
      }
      const v1Json = await railkitSignedGet(
        `/api/v1/trains/${trainNumber}/live/${encodeURIComponent(initialDate)}`,
        6500,
        forceRefresh
      );
      if (v1Json?.success && v1Json?.data) {
        const normalized = normalizeLiveTrainResponse(v1Json, trainNumber, initialDate);
        if (normalized) return normalized;
      }

      // Recompute date after clock sync in case first call discovered a local machine clock offset
      const syncedDate = formatDateForRailKit(rawDate);
      if (syncedDate !== initialDate) {
        formattedDate = syncedDate;
        const retryV1 = await railkitSignedGet(
          `/api/v1/trains/${trainNumber}/live/${encodeURIComponent(syncedDate)}`,
          6500,
          forceRefresh
        );
        if (retryV1?.success && retryV1?.data) {
          const normalized = normalizeLiveTrainResponse(retryV1, trainNumber, syncedDate);
          if (normalized) return normalized;
        }
      }

      // 1C. Try V2 WIMT-backed live endpoint (/api/v2/trains/{no}/live/{date})
      const v2Json = await railkitSignedGet(
        `/api/v2/trains/${trainNumber}/live/${encodeURIComponent(formattedDate)}`,
        6500,
        forceRefresh
      );
      if (v2Json?.success && v2Json?.data) {
        const normalized = normalizeLiveTrainResponse(v2Json, trainNumber, formattedDate);
        if (normalized) return normalized;
      }

      // 1D. Try completed journey history (/api/v1/trains/{no}/history/{date})
      const historyJson = await railkitSignedGet(
        `/api/v1/trains/${trainNumber}/history/${encodeURIComponent(formattedDate)}`,
        5500
      );
      if (historyJson?.success && historyJson?.data) {
        const normalized = normalizeLiveTrainResponse(historyJson, trainNumber, formattedDate);
        if (normalized) return normalized;
      }

      // 2. Try signed /api/v1/trains/{trainNo}/info (cached 12h) for real train name, origin/dest & station route
      let infoJson = await railkitSignedGet(`/api/v1/trains/${trainNumber}/info`, 6000);
      if (!infoJson?.success || !infoJson?.data) {
        try {
          const sdkInfo = await railkitGetTrainInfo(trainNumber);
          if (sdkInfo?.success && sdkInfo?.data) {
            infoJson = sdkInfo;
          }
        } catch {}
      }
      if (infoJson?.success && infoJson?.data) {
        const fromInfo = buildJourneyFromTrainInfo(infoJson, trainNumber, formattedDate, rawDate);
        if (fromInfo) return fromInfo;
      }

      // 3. Fallback to verified directory schedule & live telemetry
      return buildFallbackJourneyFromDirectory(trainNumber, formattedDate, rawDate);
    });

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
    console.warn("Live train status upstream notice, using schedule telemetry:", err?.message || err);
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
}
