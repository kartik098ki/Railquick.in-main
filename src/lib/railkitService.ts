import {
  railkitRestGetWithStatus,
  formatDateForRailKit,
} from "@/lib/railkitClient";
import {
  normalizeLiveTrainResponse,
  normalizePNRResponse,
  type NormalizedJourneyData,
  type NormalizedStation,
} from "@/lib/railkitNormalizer";
import {
  CACHE_TTLS,
  railkitCache,
  hashPnrCacheKey,
  deduplicateRequest,
} from "@/lib/railkitCacheAndLimiter";
import { resolveTrainInfo, TRAIN_DIRECTORY } from "@/lib/trainDatabase";
import { isRailQuickAvailable } from "@/lib/railquickAvailability";

function parseRailkitDaysOfRun(raw?: unknown): string[] | undefined {
  const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  if (Array.isArray(raw)) {
    const mapped = raw
      .map((d) => String(d).trim().slice(0, 3))
      .map((d) => d.charAt(0).toUpperCase() + d.slice(1).toLowerCase())
      .filter((d) => ALL_DAYS.includes(d));
    return mapped.length > 0 ? mapped : undefined;
  }
  const str = String(raw || "").trim().toLowerCase();
  if (!str) return undefined;
  if (str === "daily" || str.includes("all 7")) return ALL_DAYS;
  if (str.startsWith("except ")) {
    const ex = str.replace(/^except\s+/, "").trim().slice(0, 3);
    return ALL_DAYS.filter((d) => !d.toLowerCase().startsWith(ex));
  }
  const tokens = str
    .split(/[\s,]+/)
    .map((t) => t.trim().slice(0, 3))
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase())
    .filter((d) => ALL_DAYS.includes(d));
  return tokens.length > 0 ? tokens : undefined;
}

function formatRailkitTitle(raw?: string | null): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => {
      if (w === "sf") return "SF";
      if (w === "jn" || w === "jn.") return "Jn";
      if (w === "exp") return "Express";
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

/**
 * Fetches cached 24h train schedule/info from RailKit Enterprise `/api/v1/trains/:trainNo/info`.
 */
export async function getRailkitTrainInfoCached(trainNumber: string): Promise<any | null> {
  const cleanNo = trainNumber.replace(/\D/g, "").slice(0, 5);
  if (!cleanNo) return null;
  const res = await railkitRestGetWithStatus(`/api/v1/trains/${cleanNo}/info`, 10000, false);
  return res.ok ? res.json : null;
}

/**
 * Fetches live train tracking strictly via RailKit Enterprise APIs:
 * 1) Primary V1 NTES `/api/v1/trains/:trainNumber/live/:DD-MM-YYYY`
 * 2) Automatic fallback to V2 WIMT `/api/v2/trains/:trainNumber/live/:DD-MM-YYYY` ONLY if V1 misses
 * 3) Probing yesterday ONLY once if default/today is "yet to start" and yesterday is active on track
 * 4) Preserves stale live telemetry backup (5m) rather than fabricating fake percentages
 */
export async function fetchRailkitLiveTrain(
  trainNumber: string,
  rawDate?: string,
  forceRefresh = false
): Promise<{ data: NormalizedJourneyData | null; statusCode: number; errorMessage?: string }> {
  const cleanNo = trainNumber.replace(/\D/g, "").slice(0, 5);
  if (!cleanNo || cleanNo.length < 4) {
    return {
      data: null,
      statusCode: 400,
      errorMessage: "Please provide a valid 5-digit Indian Railways train number.",
    };
  }

  const formattedDate = formatDateForRailKit(rawDate);
  const normCacheKey = `normalized:rk:v3:${cleanNo}:${formattedDate}`;
  const staleBackupKey = `stale:rk:v3:${cleanNo}:${formattedDate}`;

  if (!forceRefresh) {
    const existing = railkitCache.get(normCacheKey);
    if (existing) {
      return { data: existing as NormalizedJourneyData, statusCode: 200 };
    }
  }

  // Fetch V1 NTES live + cached 24h train info in parallel
  const v1Path = `/api/v1/trains/${cleanNo}/live/${encodeURIComponent(formattedDate)}`;
  const [v1Res, infoRes] = await Promise.all([
    railkitRestGetWithStatus(v1Path, 12000, forceRefresh),
    getRailkitTrainInfoCached(cleanNo),
  ]);

  let liveRaw = v1Res.ok ? v1Res.json : null;
  let usedDate = formattedDate;

  // If V1 failed (non-400) or returned empty, try V2 WIMT once
  if (!liveRaw && v1Res.status !== 400) {
    const v2Res = await railkitRestGetWithStatus(
      `/api/v2/trains/${cleanNo}/live/${encodeURIComponent(formattedDate)}`,
      12000,
      forceRefresh
    );
    if (v2Res.ok) {
      liveRaw = v2Res.json;
    }
  }

  let normalized = liveRaw ? normalizeLiveTrainResponse(liveRaw, cleanNo, usedDate) : null;

  // If checking today by default and today's train hasn't departed yet, check yesterday's active run cleanly
  const isDefaultOrToday = !rawDate || rawDate.trim().toLowerCase() === "today";
  if (isDefaultOrToday && normalized?.live?.journeyState === "upcoming") {
    const yestDate = formatDateForRailKit("yesterday");
    if (yestDate !== formattedDate) {
      const yestRes = await railkitRestGetWithStatus(
        `/api/v1/trains/${cleanNo}/live/${encodeURIComponent(yestDate)}`,
        10000,
        false
      );
      if (yestRes.ok && yestRes.json) {
        const yestNorm = normalizeLiveTrainResponse(yestRes.json, cleanNo, yestDate);
        if (yestNorm?.live?.journeyState === "live") {
          normalized = yestNorm;
          usedDate = yestDate;
        }
      }
    }
  }

  const infoObj = infoRes?.data?.trainInfo;
  const infoRoute: any[] = Array.isArray(infoRes?.data?.route) ? infoRes.data.route : [];
  const runningDaysArr = parseRailkitDaysOfRun(infoObj?.running_days || infoObj?.runDays || infoObj?.daysOfRun);
  const runningDaysStr = runningDaysArr ? runningDaysArr.join(", ") : undefined;
  const localFallbackInfo = resolveTrainInfo(cleanNo);

  if (normalized) {
    // Enrich with authentic metadata from cached 24h train info
    if (infoObj) {
      if (infoObj.type) normalized.train.type = String(infoObj.type);
      if (infoObj.train_name) normalized.train.name = formatRailkitTitle(infoObj.train_name);
      if (infoObj.from_stn_name) normalized.journey.source = formatRailkitTitle(infoObj.from_stn_name);
      if (infoObj.from_stn_code) normalized.journey.sourceCode = String(infoObj.from_stn_code).toUpperCase();
      if (infoObj.to_stn_name) normalized.journey.destination = formatRailkitTitle(infoObj.to_stn_name);
      if (infoObj.to_stn_code) normalized.journey.destinationCode = String(infoObj.to_stn_code).toUpperCase();
    } else if (!normalized.train.type && localFallbackInfo.trainType) {
      normalized.train.type = localFallbackInfo.trainType;
    }
    if (runningDaysStr) normalized.journey.runningDays = runningDaysStr;
    normalized.journey.chartStatus = "Live Status";

    railkitCache.set(normCacheKey, normalized, CACHE_TTLS.LIVE_TRAIN_MS);
    railkitCache.set(staleBackupKey, normalized, 5 * 60 * 1000);
    return { data: normalized, statusCode: 200 };
  }

  // Fallback ONLY to recent genuine live cache if rate-limited briefly
  const stale = railkitCache.get(staleBackupKey);
  if (stale) {
    return { data: stale as NormalizedJourneyData, statusCode: 200 };
  }

  // Fallback to verified schedule timetable WITHOUT fabricating fake percentage bars
  if (infoObj && infoRoute.length > 0) {
    const first = infoRoute[0];
    const last = infoRoute[infoRoute.length - 1];
    const stations: NormalizedStation[] = infoRoute.map((st: any) => ({
      code: String(st.stnCode || st.code || "").toUpperCase(),
      name: formatRailkitTitle(st.stnName || st.name || ""),
      platform: st.platform && String(st.platform).trim() !== "-" ? String(st.platform).trim() : undefined,
      distanceKm: st.distance ? Math.round(Number(st.distance)) : undefined,
      scheduledArrival: st.arrival && st.arrival !== "--" ? String(st.arrival) : undefined,
      scheduledDeparture: st.departure && st.departure !== "--" ? String(st.departure) : undefined,
      delayText: "Scheduled",
      delayMinutes: 0,
      state: "upcoming",
      deliveryAvailable: isRailQuickAvailable(cleanNo, st.stnCode || st.code),
    }));

    const scheduleOnly: NormalizedJourneyData = {
      train: {
        number: String(infoObj.train_no || cleanNo),
        name: formatRailkitTitle(infoObj.train_name || `Train ${cleanNo}`),
        type: String(infoObj.type || "Express"),
      },
      journey: {
        date: formattedDate,
        source: formatRailkitTitle(infoObj.from_stn_name || first?.stnName || ""),
        sourceCode: String(infoObj.from_stn_code || first?.stnCode || "").toUpperCase(),
        destination: formatRailkitTitle(infoObj.to_stn_name || last?.stnName || ""),
        destinationCode: String(infoObj.to_stn_code || last?.stnCode || "").toUpperCase(),
        chartStatus: "Schedule Loaded",
        distance: last?.distance ? Math.round(Number(last.distance)) : undefined,
        runningDays: runningDaysStr,
      },
      passenger: { coach: "", seat: "", status: "", passengersList: [] },
      live: {
        statusNote: "Live status unavailable for this date — showing verified schedule",
        currentStation: formatRailkitTitle(infoObj.from_stn_name || first?.stnName || "Origin"),
        currentStationCode: String(infoObj.from_stn_code || first?.stnCode || "").toUpperCase(),
        statusText: "Scheduled Timetable",
        delay: 0,
        totalDistance: last?.distance ? Math.round(Number(last.distance)) : undefined,
        stations,
        journeyState: "upcoming",
        livePositionKind: "upcoming",
        lastUpdated: "Schedule Data",
      },
    };
    return { data: scheduleOnly, statusCode: 200 };
  }

  return {
    data: null,
    statusCode: v1Res.status === 404 || v1Res.status === 400 ? 404 : 502,
    errorMessage:
      v1Res.json?.error ||
      `Live status is unavailable for Train ${cleanNo}. Please verify the 5-digit train number.`,
  };
}

/**
 * Checks 10-digit PNR status via RailKit Enterprise `/api/v1/pnr/:pnr` (with SHA-256 private cache)
 * and enriches with live running telemetry via V1 NTES.
 */
export async function fetchRailkitPnr(
  cleanPnr: string,
  forceRefresh = false
): Promise<{ data: NormalizedJourneyData | null; notFound?: boolean; errorMessage?: string }> {
  const cacheKey = `normalized:rk:${hashPnrCacheKey(cleanPnr)}`;
  if (!forceRefresh) {
    const cached = railkitCache.get(cacheKey);
    if (cached) {
      return { data: cached as NormalizedJourneyData };
    }
  }

  return deduplicateRequest(`svc:${cacheKey}`, async () => {
    const res = await railkitRestGetWithStatus(`/api/v1/pnr/${cleanPnr}`, 18000, forceRefresh);

    if (!res.ok) {
      const errMsg = String(res.json?.error || res.json?.message || "").trim();
      const isNotFound =
        res.status === 400 ||
        res.status === 404 ||
        /flushed|not yet generated|not found|invalid/i.test(errMsg);
      return {
        data: null,
        notFound: isNotFound,
        errorMessage:
          errMsg ||
          "PNR not found (Flushed or not yet generated). Please verify your 10-digit IRCTC PNR.",
      };
    }

    const normalized = normalizePNRResponse(res.json, cleanPnr);
    if (!normalized || !normalized.train.number) {
      return {
        data: null,
        notFound: true,
        errorMessage: "PNR details could not be parsed. Please check the 10-digit PNR number.",
      };
    }

    // Attach cached live train status for the journey date
    try {
      const liveRes = await fetchRailkitLiveTrain(
        normalized.train.number,
        normalized.journey.date || "today",
        false
      );
      if (liveRes.data?.live) {
        normalized.live = liveRes.data.live;
        if (!normalized.journey.runningDays && liveRes.data.journey.runningDays) {
          normalized.journey.runningDays = liveRes.data.journey.runningDays;
        }
      }
    } catch {
      // Return verified PNR details even if live stream lags
    }

    railkitCache.set(cacheKey, normalized, CACHE_TTLS.PNR_STATUS_MS);
    return { data: normalized };
  });
}

/**
 * Searches Indian Railways trains by number prefix (`2-5` digits) or name (`>=2` letters)
 * strictly using cached RailKit endpoints (`/api/v1/trains/:prefix` & `/api/v1/trains/search?name=`).
 */
export async function searchRailkitTrains(
  rawQuery: string
): Promise<Array<{ trainNo: string; trainName: string; route: string; runningDays?: string[] }>> {
  const query = rawQuery.trim();
  if (!query || query.length < 2) return [];

  let path = "";
  if (/^\d{2,5}$/.test(query)) {
    path = `/api/v1/trains/${query}`;
  } else {
    const cleanAlpha = query.replace(/[^a-zA-Z\s]/g, " ").replace(/\s+/g, " ").trim();
    if (cleanAlpha.length < 2) return [];
    path = `/api/v1/trains/search?name=${encodeURIComponent(cleanAlpha)}`;
  }

  const res = await railkitRestGetWithStatus(path, 8000, false);
  const rawList = Array.isArray(res.json?.data?.trains)
    ? res.json.data.trains
    : Array.isArray(res.json?.data)
    ? res.json.data
    : [];

  return rawList
    .slice(0, 12)
    .map((item: any) => {
      const tNo = String(item.trainNo || item.trainNumber || item.train_no || "").trim();
      if (!tNo) return null;
      const local = TRAIN_DIRECTORY[tNo];
      const rawName = String(item.trainName || item.train_name || local?.trainName || "").trim();
      const fromCode = String(item.fromStnCode || item.source || local?.from.code || "").toUpperCase();
      const toCode = String(item.toStnCode || item.dest || local?.to.code || "").toUpperCase();
      const route = local
        ? `${local.from.name} (${local.from.code}) ⇄ ${local.to.name} (${local.to.code})`
        : fromCode && toCode
        ? `${fromCode} ⇄ ${toCode}`
        : item.sourceDeparture
        ? `Departs ${item.sourceDeparture} · ${String(item.trainType || "Express")}`
        : String(item.trainType || "Indian Railways");
      const runningDays =
        parseRailkitDaysOfRun(item.daysOfRun || item.runningDays) ||
        parseRailkitDaysOfRun(local?.runningDays);

      return {
        trainNo: tNo,
        trainName: formatRailkitTitle(rawName) || `Train ${tNo}`,
        route,
        runningDays,
      };
    })
    .filter(Boolean) as Array<{ trainNo: string; trainName: string; route: string; runningDays?: string[] }>;
}
