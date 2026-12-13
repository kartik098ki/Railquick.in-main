import { IrctcApi, type PnrResult, type LiveRunningStatus, type TrainSchedule } from "irctc-api";
import type {
  NormalizedJourneyData,
  NormalizedStation,
} from "@/lib/railkitNormalizer";
import { isRailQuickAvailable } from "@/lib/railquickAvailability";
import { resolveTrainInfo, TRAIN_DIRECTORY } from "@/lib/trainDatabase";
import { railkitCache } from "@/lib/railkitCacheAndLimiter";

const API_KEY =
  process.env.IRCTC_DEV_API_KEY ||
  process.env.RAILKIT_API_KEY ||
  "";

export const irctcClient = new IrctcApi({
  apiKey: API_KEY,
  timeout: 22000,
});

const WORD_EXPANSIONS: Record<string, string> = {
  SF: "Superfast",
  EXP: "Express",
  EX: "Express",
  RAJ: "Rajdhani",
  MMCT: "Mumbai Central",
  NDLS: "New Delhi",
  HWH: "Howrah",
  LJN: "Lucknow",
  BSB: "Varanasi",
  SVDK: "Katra",
  NZM: "Hazrat Nizamuddin",
  ANVT: "Anand Vihar",
  JN: "Jn",
};

/** Formats abbreviated IRCTC names ("MMCT TEJAS RAJ", "Kerala Sf Exp") into clean full display names. */
export function formatTrainDisplayName(trainNo: string, rawName?: string): string {
  const dirEntry = TRAIN_DIRECTORY[trainNo];
  const cleanedRaw = String(rawName || "").trim();
  const isGeneric = !cleanedRaw || /^train\s+\d+$/i.test(cleanedRaw);

  if (dirEntry && dirEntry.trainName && dirEntry.stops?.length >= 3) {
    // Prefer verified curated directory name ONLY when the train truly exists in TRAIN_DIRECTORY
    if (isGeneric || cleanedRaw.length < dirEntry.trainName.length - 3) {
      return dirEntry.trainName
        .split(/\s+/)
        .map((w) => (WORD_EXPANSIONS[w.toUpperCase()] ? WORD_EXPANSIONS[w.toUpperCase()] : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
        .join(" ");
    }
  }

  if (isGeneric) return `Train ${trainNo}`;

  return cleanedRaw
    .split(/\s+/)
    .map((word) => {
      const cleanWord = word.replace(/[^A-Za-z0-9-]/g, "");
      const upper = cleanWord.toUpperCase();
      if (WORD_EXPANSIONS[upper]) return WORD_EXPANSIONS[upper];
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/** Converts "today", "yesterday", "tomorrow", "DD-MM-YYYY", or "YYYY-MM-DD" to IST YYYY-MM-DD for IRCTC Live API. */
export function toIsoDateForIrctcApi(dateParam?: string): string | undefined {
  const nowUtc = Date.now();
  const istNow = new Date(nowUtc + (330 + new Date(nowUtc).getTimezoneOffset()) * 60000);
  const toIso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const clean = String(dateParam || "").trim().toLowerCase();
  if (!clean || clean === "today") return toIso(istNow);
  if (clean === "yesterday") return toIso(new Date(istNow.getTime() - 86_400_000));
  if (clean === "tomorrow") return toIso(new Date(istNow.getTime() + 86_400_000));

  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;

  const dmyMatch = clean.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }

  const MONTHS: Record<string, string> = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
  };
  const dmmmyMatch = clean.match(/^(\d{1,2})[-/\s]([a-z]{3})[-/\s](\d{4})/);
  if (dmmmyMatch) {
    return `${dmmmyMatch[3]}-${MONTHS[dmmmyMatch[2]] || "01"}-${dmmmyMatch[1].padStart(2, "0")}`;
  }

  // Matches "Nov 23, 2026 10:05:00 AM" / "Dec 13, 2026" returned by IRCTC PNR API
  const monthFirstMatch = clean.match(/^([a-z]{3})[-/\s,]+(\d{1,2})[-/\s,]+(\d{4})/);
  if (monthFirstMatch && MONTHS[monthFirstMatch[1]]) {
    return `${monthFirstMatch[3]}-${MONTHS[monthFirstMatch[1]]}-${monthFirstMatch[2].padStart(2, "0")}`;
  }

  const parsedTs = Date.parse(String(dateParam || "").trim());
  if (!Number.isNaN(parsedTs)) {
    return toIso(new Date(parsedTs));
  }

  return undefined;
}

async function fetchScheduleCached(trainNumber: string): Promise<TrainSchedule | null> {
  const cacheKey = `irctc:sched:v1:${trainNumber}`;
  const cached = railkitCache.get<TrainSchedule>(cacheKey);
  if (cached) return cached;

  const sched = await irctcClient.trains.getSchedule(trainNumber).catch(() => null);
  if (sched && Array.isArray(sched.stations) && sched.stations.length > 0) {
    railkitCache.set(cacheKey, sched, 86_400_000); // 24-hour cache prevents redundant schedule API calls
  }
  return sched;
}

function parseStatusAndCoach(passengers: any[] = [], topQuota?: string): {
  status: string;
  coach: string;
  berth: string;
  quota: string;
} {
  const first = passengers[0];
  if (!first) {
    return { status: "CONFIRMED", coach: "", berth: "", quota: topQuota || "GN" };
  }
  const rawStatus = String(
    first.currentStatus || first.status || first.bookingStatus || first.raw || "CNF"
  ).trim();
  const upper = rawStatus.toUpperCase();
  let status = rawStatus;
  if (upper.startsWith("CNF")) status = "CONFIRMED";
  else if (upper.startsWith("RAC")) status = rawStatus;
  else if (upper.includes("WL")) status = rawStatus;

  let coach = String(first.coach || "").trim();
  let berth = String(first.seat || "").trim();
  let berthText = String(first.berth || "").trim();
  if (!berth && /^\d+$/.test(berthText)) {
    berth = berthText;
  }
  const rawStr = String(first.raw || rawStatus).trim();
  if ((!coach || !berth) && rawStr.includes("/")) {
    const parts = rawStr.split("/").map((p) => p.trim());
    if (parts.length >= 3 && rawStr.toUpperCase().startsWith("CNF")) {
      if (!coach) coach = parts[1] || "";
      if (!berth) berth = parts[2] || "";
    }
  }

  return {
    status,
    coach,
    berth,
    quota: first.quota || topQuota || "GN",
  };
}

function normalizeStationKey(name?: string): string {
  return String(name || "")
    .toLowerCase()
    .replace(/\b(hazrat|h\.?|veerangana|lakshmibai|v\.?|pt\.?|pandit|deen|dayal|upadhyaya|junction|jn|cantt|central|terminus|terminal|road|halt|town|city)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function mapLiveRunningToLiveData(
  live: LiveRunningStatus,
  trainNo: string,
  schedule?: TrainSchedule | null
): NonNullable<NormalizedJourneyData["live"]> {
  const stops: any[] = Array.isArray(live.stops) ? live.stops : [];
  const schedStations: any[] = Array.isArray(schedule?.stations) ? schedule.stations : [];

  // Build lookup map from normalized schedule station name -> schedule station metadata (exact IRCTC code, scheduled times, distance)
  const schedByKey = new Map<string, any>();
  for (const sc of schedStations) {
    const key = normalizeStationKey(sc.name);
    if (key && !schedByKey.has(key)) {
      schedByKey.set(key, sc);
    }
  }

  let lastPassedIdx = -1;
  let currentIdx = -1;
  for (let i = 0; i < stops.length; i++) {
    const st = stops[i];
    const stStatus = String(st.status || "").toLowerCase();
    if (stStatus === "current" || stStatus === "arrived" || stStatus === "at station") {
      currentIdx = i;
      lastPassedIdx = i;
    } else if (stStatus === "passed" || stStatus === "completed" || stStatus === "departed" || st.hasDeparted) {
      lastPassedIdx = i;
    }
  }

  const rawLocStatusLower = String(live.locationStatus || "").toLowerCase();
  const rawCurrLocKey = normalizeStationKey(live.currentLocation);
  let matchedCurrLocIdx = -1;
  if (rawCurrLocKey) {
    matchedCurrLocIdx = stops.findIndex((st) => {
      const k = normalizeStationKey(st.stationName || st.name);
      return Boolean(k && (k === rawCurrLocKey || k.includes(rawCurrLocKey) || rawCurrLocKey.includes(k)));
    });
  }

  const isCompletedRun =
    rawLocStatusLower.includes("reached") ||
    (lastPassedIdx >= stops.length - 1 && stops.length > 0 && matchedCurrLocIdx !== 0);
  const isYetToStartRun =
    rawLocStatusLower.includes("yet to start") && lastPassedIdx < 0 && currentIdx < 0;

  let activeIdx = isCompletedRun
    ? stops.length - 1
    : currentIdx >= 0
    ? currentIdx
    : matchedCurrLocIdx >= Math.max(0, lastPassedIdx)
    ? matchedCurrLocIdx
    : lastPassedIdx >= 0
    ? lastPassedIdx
    : -1;

  if (!isCompletedRun && !isYetToStartRun && rawLocStatusLower.includes("departed") && matchedCurrLocIdx > activeIdx) {
    activeIdx = matchedCurrLocIdx;
  }

  const isEnRouteDeparted =
    !isCompletedRun &&
    !isYetToStartRun &&
    activeIdx >= 0 &&
    (rawLocStatusLower.includes("departed") ||
      rawLocStatusLower.includes("left") ||
      rawLocStatusLower.includes("crossed") ||
      (currentIdx < 0 && lastPassedIdx >= 0));

  const livePositionKind: NonNullable<NormalizedJourneyData["live"]>["livePositionKind"] =
    isCompletedRun
      ? "completed"
      : isYetToStartRun
      ? "upcoming"
      : isEnRouteDeparted
      ? "en_route"
      : "at_station";

  const stations: NormalizedStation[] = stops.map((st, idx) => {
    const stStatus = String(st.status || "").toLowerCase();
    const isCurrent = isCompletedRun
      ? idx === stops.length - 1
      : !isYetToStartRun &&
        (activeIdx >= 0
          ? idx === activeIdx
          : stStatus === "current" || stStatus === "arrived" || stStatus === "at station");
    const isPassed =
      !isYetToStartRun &&
      !isCurrent &&
      (isCompletedRun ||
        (activeIdx >= 0 ? idx < activeIdx : false) ||
        stStatus === "passed" ||
        stStatus === "completed" ||
        stStatus === "departed" ||
        Boolean(st.hasDeparted));
    const state: NormalizedStation["state"] = isCurrent
      ? "current"
      : isPassed
      ? "completed"
      : "upcoming";

    const stName = st.stationName || st.name || "";
    const normKey = normalizeStationKey(stName);
    let matchedSched = schedByKey.get(normKey);
    if (!matchedSched && normKey.length >= 4) {
      for (const [k, sc] of schedByKey.entries()) {
        if (k.includes(normKey) || normKey.includes(k)) {
          matchedSched = sc;
          break;
        }
      }
    }
    if (!matchedSched && idx === 0 && schedStations.length > 0) {
      matchedSched = schedStations[0];
    } else if (!matchedSched && idx === stops.length - 1 && schedStations.length > 0) {
      matchedSched = schedStations[schedStations.length - 1];
    }

    const stCode = st.stationCode || st.code || matchedSched?.code || "";
    const delayMins = Number(st.delayMin ?? st.delayMinutes ?? 0);

    const actualArr =
      st.expectedArrival && st.expectedArrival !== "--"
        ? st.expectedArrival
        : st.arrives && st.arrives !== "--"
        ? st.arrives
        : undefined;
    const actualDep =
      st.expectedDeparture && st.expectedDeparture !== "--"
        ? st.expectedDeparture
        : st.departs && st.departs !== "--"
        ? st.departs
        : undefined;

    const schedArr =
      matchedSched?.arrival && matchedSched.arrival !== "--"
        ? matchedSched.arrival
        : actualArr;
    const schedDep =
      matchedSched?.departure && matchedSched.departure !== "--"
        ? matchedSched.departure
        : actualDep;

    const resolvedDist =
      typeof st.distanceKm === "number" && (idx === 0 || st.distanceKm > 0)
        ? Math.round(st.distanceKm)
        : typeof matchedSched?.distanceKm === "number"
        ? Math.round(matchedSched.distanceKm)
        : undefined;

    const rawPf = st.platform ?? st.expectedPlatform ?? matchedSched?.platform;
    const cleanPf = rawPf !== undefined && rawPf !== null && String(rawPf).trim() !== ""
      ? String(rawPf).trim()
      : undefined;

    return {
      code: stCode,
      name: stName || stCode,
      platform: cleanPf,
      distanceKm: resolvedDist,
      scheduledArrival: schedArr,
      actualArrival: actualArr,
      scheduledDeparture: schedDep,
      actualDeparture: actualDep,
      delayText: st.delayStr || (delayMins > 0 ? `+${delayMins} min` : "Right Time"),
      delayMinutes: delayMins,
      state,
      deliveryAvailable: isRailQuickAvailable(trainNo, stCode || stName),
    };
  });

  const safeActiveIdx = activeIdx >= 0 ? activeIdx : 0;
  const currentNorm = stations[safeActiveIdx];
  // When "departed from X", activeIdx IS the station the train just departed;
  // only step back to activeIdx - 1 when the train is halted AT a station or completed at destination.
  const prevNorm =
    isYetToStartRun
      ? undefined
      : isEnRouteDeparted
      ? stations[safeActiveIdx]
      : safeActiveIdx > 0
      ? stations[safeActiveIdx - 1]
      : undefined;
  const nextNorm =
    isYetToStartRun
      ? stations[0]
      : isCompletedRun
      ? undefined
      : safeActiveIdx + 1 >= 0 && safeActiveIdx + 1 < stations.length
      ? stations[safeActiveIdx + 1]
      : undefined;

  const lastNorm = stations[stations.length - 1];
  const lastSched = schedStations[schedStations.length - 1];
  const maxKnownStationDist = stations.reduce(
    (max, st) => (typeof st.distanceKm === "number" && st.distanceKm > max ? st.distanceKm : max),
    0
  );
  const totalDist =
    typeof (live as any).totalDistanceKm === "number" && (live as any).totalDistanceKm > 0
      ? Math.round((live as any).totalDistanceKm)
      : typeof schedule?.totalDistance === "number" && schedule.totalDistance > 0
      ? Math.round(schedule.totalDistance)
      : typeof lastNorm?.distanceKm === "number" && lastNorm.distanceKm > 0
      ? Math.round(lastNorm.distanceKm)
      : typeof lastSched?.distanceKm === "number" && lastSched.distanceKm > 0
      ? Math.round(lastSched.distanceKm)
      : maxKnownStationDist > 0
      ? Math.round(maxKnownStationDist)
      : undefined;

  // Compute timestamps FIRST so crossing stops can use travel-time distance interpolation accurately
  const parseStopMins = (timeStr: string | undefined, dayOffset: number): number | undefined => {
    if (!timeStr) return undefined;
    const m = String(timeStr).trim().match(/(\d{1,2}):(\d{2})/);
    if (!m) return undefined;
    const hh = parseInt(m[1], 10);
    const mm = parseInt(m[2], 10);
    if (hh > 23 || mm > 59) return undefined;
    return dayOffset * 1440 + hh * 60 + mm;
  };

  let rollingDay = 0;
  let lastClockMins = -1;
  const absArrMins: (number | undefined)[] = [];
  const absDepMins: (number | undefined)[] = [];
  for (let i = 0; i < stations.length; i++) {
    const rawStop = stops[i];
    const explicitDay = Number(rawStop?.day);
    if (Number.isFinite(explicitDay) && explicitDay >= 1) {
      rollingDay = explicitDay - 1;
    }
    const arrStr = stations[i].actualArrival || stations[i].scheduledArrival;
    const depStr = stations[i].actualDeparture || stations[i].scheduledDeparture;
    let aMins = parseStopMins(arrStr, rollingDay);
    if (aMins !== undefined) {
      if (!Number.isFinite(explicitDay) && lastClockMins >= 0 && aMins < lastClockMins - 60) {
        rollingDay += 1;
        aMins = parseStopMins(arrStr, rollingDay);
      }
      if (aMins !== undefined) lastClockMins = aMins;
    }
    let dMins = parseStopMins(depStr, rollingDay);
    if (dMins !== undefined) {
      if (!Number.isFinite(explicitDay) && lastClockMins >= 0 && dMins < lastClockMins - 60) {
        rollingDay += 1;
        dMins = parseStopMins(depStr, rollingDay);
      }
      if (dMins !== undefined) lastClockMins = dMins;
    }
    absArrMins.push(aMins);
    absDepMins.push(dMins);
  }

  // Time-weighted distance interpolation for crossing stops omitting IRCTC distanceKm
  if (stations.length > 1) {
    for (let i = 0; i < stations.length; i++) {
      if (typeof stations[i].distanceKm === "number") continue;
      let prevIdx = -1;
      for (let p = i - 1; p >= 0; p--) {
        if (typeof stations[p].distanceKm === "number") {
          prevIdx = p;
          break;
        }
      }
      let nextIdx = -1;
      for (let n = i + 1; n < stations.length; n++) {
        if (typeof stations[n].distanceKm === "number") {
          nextIdx = n;
          break;
        }
      }
      const prevD = prevIdx >= 0 ? (stations[prevIdx].distanceKm as number) : 0;
      const anchorPrevIdx = prevIdx >= 0 ? prevIdx : 0;
      const nextD =
        nextIdx >= 0
          ? (stations[nextIdx].distanceKm as number)
          : totalDist !== undefined
          ? totalDist
          : prevD;
      const anchorNextIdx = nextIdx >= 0 ? nextIdx : stations.length - 1;
      if (anchorNextIdx > anchorPrevIdx && nextD >= prevD) {
        const tPrev = absDepMins[anchorPrevIdx] ?? absArrMins[anchorPrevIdx];
        const tCurr = absArrMins[i] ?? absDepMins[i];
        const tNext = absArrMins[anchorNextIdx] ?? absDepMins[anchorNextIdx];
        let ratio = (i - anchorPrevIdx) / (anchorNextIdx - anchorPrevIdx);
        if (
          tPrev !== undefined &&
          tCurr !== undefined &&
          tNext !== undefined &&
          tNext > tPrev &&
          tCurr >= tPrev &&
          tCurr <= tNext
        ) {
          ratio = (tCurr - tPrev) / (tNext - tPrev);
        }
        stations[i].distanceKm = Math.round(prevD + ratio * (nextD - prevD));
      }
    }
  }

  // Advance distance smoothly mid-section when en route past a departed halt
  let coveredDist: number | undefined = isYetToStartRun
    ? 0
    : isCompletedRun && totalDist !== undefined
    ? totalDist
    : typeof stations[safeActiveIdx]?.distanceKm === "number"
    ? Math.round(stations[safeActiveIdx].distanceKm as number)
    : undefined;

  if (
    !isYetToStartRun &&
    !isCompletedRun &&
    isEnRouteDeparted &&
    coveredDist !== undefined &&
    nextNorm &&
    typeof nextNorm.distanceKm === "number" &&
    nextNorm.distanceKm > coveredDist
  ) {
    const segDelta = nextNorm.distanceKm - coveredDist;
    coveredDist = Math.round(coveredDist + Math.min(Math.max(1, segDelta * 0.25), Math.max(1, segDelta - 1)));
    if (totalDist !== undefined && coveredDist >= totalDist) {
      coveredDist = Math.max(0, totalDist - 1);
    }
  }

  let speedKmh: number | undefined;
  if (!isYetToStartRun && !isCompletedRun && stations.length > 1) {
    // Prefer exact adjacent section speed around activeIdx
    let prevTimeIdx = -1;
    for (let i = safeActiveIdx; i >= 0; i--) {
      if (typeof stations[i].distanceKm === "number" && (absDepMins[i] ?? absArrMins[i]) !== undefined) {
        prevTimeIdx = i;
        break;
      }
    }
    let nextTimeIdx = -1;
    for (let i = Math.max(safeActiveIdx + 1, prevTimeIdx + 1); i < stations.length; i++) {
      if (typeof stations[i].distanceKm === "number" && (absArrMins[i] ?? absDepMins[i]) !== undefined) {
        nextTimeIdx = i;
        break;
      }
    }
    if (prevTimeIdx >= 0 && nextTimeIdx > prevTimeIdx) {
      const kmDelta = (stations[nextTimeIdx].distanceKm as number) - (stations[prevTimeIdx].distanceKm as number);
      const tStart = (absDepMins[prevTimeIdx] ?? absArrMins[prevTimeIdx]) as number;
      const tEnd = (absArrMins[nextTimeIdx] ?? absDepMins[nextTimeIdx]) as number;
      const hrs = (tEnd - tStart) / 60;
      if (kmDelta >= 5 && hrs >= 0.08) {
        const candidate = Math.round(kmDelta / hrs);
        if (candidate >= 25 && candidate <= 155) {
          speedKmh = candidate;
        }
      }
    }
  }

  if (speedKmh === undefined && totalDist && totalDist > 0 && stations.length > 1) {
    const startMins = absDepMins[0] ?? absArrMins[0];
    const endMins = absArrMins[stations.length - 1] ?? absDepMins[stations.length - 1];
    if (startMins !== undefined && endMins !== undefined && endMins > startMins) {
      const avg = Math.round(totalDist / ((endMins - startMins) / 60));
      if (avg >= 25 && avg <= 140) {
        speedKmh = avg;
      }
    }
  }

  const currentSpeed = speedKmh
    ? isCompletedRun
      ? `Avg ${speedKmh} km/h`
      : isYetToStartRun
      ? `Sched ${speedKmh} km/h`
      : `~${speedKmh} km/h`
    : undefined;

  const remainingDist =
    totalDist !== undefined && coveredDist !== undefined
      ? Math.max(0, totalDist - coveredDist)
      : undefined;

  const progress = isYetToStartRun
    ? 0
    : isCompletedRun
    ? 100
    : totalDist && coveredDist !== undefined
    ? Math.min(99, Math.max(1, Math.round((coveredDist / totalDist) * 100)))
    : undefined;

  const delayMins = Number(
    (live as any).currentDelayMin ??
      (live as any).delayMinutes ??
      currentNorm?.delayMinutes ??
      0
  );
  const rawLocStatus = String(live.locationStatus || "").trim();
  const rawCurrLoc = String(live.currentLocation || "").trim();
  const formattedStatusHeadline = isCompletedRun
    ? `Reached Destination · ${rawCurrLoc || lastNorm?.name || ""}`
    : isYetToStartRun
    ? `Yet to depart ${rawCurrLoc || stations[0]?.name || ""}${stations[0]?.scheduledDeparture ? ` at ${stations[0].scheduledDeparture}` : ""}`
    : rawLocStatus && rawCurrLoc
    ? `${rawLocStatus.charAt(0).toUpperCase() + rawLocStatus.slice(1)} ${rawCurrLoc}${currentNorm?.code ? ` (${currentNorm.code})` : ""}`
    : `${currentNorm?.name || "In Transit"}${currentNorm?.code ? ` (${currentNorm.code})` : ""}`;

  const statusText = isYetToStartRun
    ? "Scheduled · Not Departed"
    : isCompletedRun
    ? delayMins > 0
      ? `Arrived ${delayMins} min late`
      : "Arrived On Time"
    : delayMins > 0
    ? `Delayed by ${delayMins} min`
    : "Running On Time";

  const formatStopLabel = (s: NormalizedStation | undefined) =>
    s ? (s.code ? `${s.name} (${s.code})` : s.name) : undefined;

  return {
    statusNote: formattedStatusHeadline,
    currentStation: formattedStatusHeadline,
    currentStationCode: currentNorm?.code || "",
    previousStation: prevNorm ? formatStopLabel(prevNorm) : undefined,
    previousStationCode: prevNorm?.code,
    nextStation: nextNorm ? formatStopLabel(nextNorm) : undefined,
    nextStationCode: nextNorm?.code,
    delay: delayMins,
    statusText,
    progress,
    currentSpeed,
    speedKmh,
    livePositionKind,
    distanceCovered: coveredDist,
    totalDistance: totalDist,
    distanceRemaining: remainingDist,
    stations,
    journeyState: isCompletedRun ? "completed" : isYetToStartRun ? "upcoming" : "live",
    lastUpdated: (live as any).lastUpdated || live.scrapedAt || "Just now",
  };
}

export interface IrctcPnrLookupResult {
  data: NormalizedJourneyData | null;
  notFound?: boolean;
  errorMessage?: string;
}

export async function fetchPnrWithIrctcApi(
  cleanPnr: string
): Promise<IrctcPnrLookupResult> {
  try {
    const pnrRes: any = await irctcClient.pnr.check(cleanPnr);
    const resolvedTrainNo =
      pnrRes?.trainNumber || pnrRes?.trainNo || pnrRes?.train_number || pnrRes?.train?.number;
    if (!pnrRes || !resolvedTrainNo) {
      return { data: null, notFound: true, errorMessage: "PNR not found." };
    }

    const trainNo = String(resolvedTrainNo).trim();
    const { status, coach, berth, quota } = parseStatusAndCoach(
      pnrRes.passengers,
      pnrRes.quota
    );
    const localInfo = resolveTrainInfo(trainNo);

    // Fetch cached schedule + live status for PNR journey date in parallel using the same API key
    const [liveTrainData, scheduleRes] = await Promise.all([
      fetchLiveTrainWithIrctcApi(trainNo, pnrRes.journeyDate).catch(() => null),
      fetchScheduleCached(trainNo),
    ]);

    const fromCode = String(
      pnrRes.from?.code ||
        pnrRes.boardingPoint ||
        pnrRes.from_station_code ||
        (scheduleRes as any)?.originCode ||
        scheduleRes?.originStation ||
        localInfo?.from.code ||
        ""
    ).toUpperCase();
    const toCode = String(
      pnrRes.to?.code ||
        pnrRes.destinationStation ||
        pnrRes.to_station_code ||
        (scheduleRes as any)?.destinationCode ||
        scheduleRes?.destStation ||
        localInfo?.to.code ||
        ""
    ).toUpperCase();

    const schedFrom = scheduleRes?.stations?.find(
      (s: any) => String(s.code || "").toUpperCase() === fromCode
    );
    const schedTo = scheduleRes?.stations?.find(
      (s: any) => String(s.code || "").toUpperCase() === toCode
    );
    const firstSched = scheduleRes?.stations?.[0];
    const lastSched = scheduleRes?.stations?.[scheduleRes.stations.length - 1];

    const passengersList = Array.isArray(pnrRes.passengers)
      ? pnrRes.passengers.map((p: any, idx: number) => {
          const pSeat = String(p.seat || (p.berth && /^\d+$/.test(String(p.berth)) ? p.berth : "") || berth || "-");
          const pBerthText =
            p.berth && !/^\d+$/.test(String(p.berth))
              ? String(p.berth)
              : pSeat !== "-"
              ? `Seat ${pSeat}`
              : undefined;
          const pRawSt = String(p.currentStatus || p.status || p.bookingStatus || status || "CNF").trim();
          const pStatus = pRawSt.toUpperCase() === "CNF" ? "CONFIRMED" : pRawSt;
          return {
            number: p.number || p.passengerSerialNumber || idx + 1,
            coach: p.coach || coach || "-",
            seat: pSeat,
            berthType: pBerthText,
            status: pStatus,
            bookingStatus: p.bookingStatus || p.raw,
          };
        })
      : [];

    const runningDaysStr = Array.isArray(scheduleRes?.runningDays)
      ? scheduleRes.runningDays.join(", ")
      : localInfo?.runningDays;

    return {
      data: {
        pnr: cleanPnr,
        train: {
          number: trainNo,
          name: formatTrainDisplayName(
            trainNo,
            pnrRes.trainName || scheduleRes?.trainName || localInfo?.trainName
          ),
          type: scheduleRes?.trainType || localInfo?.trainType || "Express",
        },
        journey: {
          date: pnrRes.journeyDate || "",
          source:
            (pnrRes.from as any)?.name ||
            schedFrom?.name ||
            firstSched?.name ||
            localInfo?.from.name ||
            fromCode,
          sourceCode: fromCode,
          destination:
            (pnrRes.to as any)?.name ||
            schedTo?.name ||
            lastSched?.name ||
            localInfo?.to.name ||
            toCode,
          destinationCode: toCode,
          boardingPoint:
            (pnrRes.from as any)?.name ||
            schedFrom?.name ||
            firstSched?.name ||
            localInfo?.from.name ||
            fromCode,
          boardingPointCode: fromCode,
          class: pnrRes.class || scheduleRes?.classes?.[0] || "3A",
          quota,
          chartStatus: pnrRes.chartStatus || "Chart Status Available",
          distance: scheduleRes?.totalDistance || undefined,
          runningDays: runningDaysStr,
        },
        passenger: {
          coach,
          seat: berth,
          berthType: berth ? `Berth ${berth}` : "",
          status,
          bookingStatus: pnrRes.passengers?.[0]?.bookingStatus,
          passengersList,
        },
        live: liveTrainData?.live || null,
      },
    };
  } catch (err: any) {
    const status = err?.status || err?.statusCode;
    const code = String(err?.code || "").toUpperCase();
    const msg = String(err?.message || "");
    if (
      status === 404 ||
      status === 400 ||
      code.includes("NOT_FOUND") ||
      msg.toLowerCase().includes("not found") ||
      msg.toLowerCase().includes("flushed")
    ) {
      return {
        data: null,
        notFound: true,
        errorMessage: "PNR not found (Flushed PNR or not yet generated). Please verify your 10-digit IRCTC PNR.",
      };
    }
    return { data: null };
  }
}

export async function fetchLiveTrainWithIrctcApi(
  trainNumber: string,
  dateParam?: string
): Promise<NormalizedJourneyData | null> {
  try {
    const requestedIso = toIsoDateForIrctcApi(dateParam);
    const todayIso = toIsoDateForIrctcApi("today");
    const isDefaultToday = !dateParam || dateParam.trim().toLowerCase() === "today";

    const [liveOutcome, scheduleOutcome] = await Promise.allSettled([
      irctcClient.live.getStatus(
        trainNumber,
        requestedIso ? { date: requestedIso } : undefined
      ),
      fetchScheduleCached(trainNumber),
    ]);

    let liveRes: LiveRunningStatus | null =
      liveOutcome.status === "fulfilled" ? liveOutcome.value : null;
    const schedule: TrainSchedule | null =
      scheduleOutcome.status === "fulfilled" ? scheduleOutcome.value : null;

    // If checking "today" cleanly and today's train hasn't left origin yet, probe yesterday's departure once
    // so actively running overnight/multi-day trains immediately display their real current running station.
    if (
      isDefaultToday &&
      liveRes &&
      String(liveRes.locationStatus || "").toLowerCase().includes("yet to start")
    ) {
      const yesterdayIso = toIsoDateForIrctcApi("yesterday");
      if (yesterdayIso && yesterdayIso !== todayIso) {
        const yestLive = await irctcClient.live
          .getStatus(trainNumber, { date: yesterdayIso })
          .catch(() => null);
        if (yestLive && Array.isArray(yestLive.stops) && yestLive.stops.length > 0) {
          const yLocStatus = String(yestLive.locationStatus || "").toLowerCase();
          const isYesterdayStillActiveOnTrack =
            !yLocStatus.includes("yet to start") &&
            !yLocStatus.includes("reached destination") &&
            yestLive.stops.some((s: any) => s.status === "upcoming");
          if (isYesterdayStillActiveOnTrack) {
            liveRes = yestLive;
          }
        }
      }
    }

    const runningDaysStr = Array.isArray(schedule?.runningDays)
      ? schedule.runningDays.join(", ")
      : undefined;

    if (liveRes && Array.isArray(liveRes.stops) && liveRes.stops.length > 0) {
      const firstStop: any = liveRes.stops[0];
      const lastStop: any = liveRes.stops[liveRes.stops.length - 1];
      const firstSched = schedule?.stations?.[0];
      const lastSched = schedule?.stations?.[schedule.stations.length - 1];
      const mappedLive = mapLiveRunningToLiveData(liveRes, trainNumber, schedule);

      // Enrich active & immediate upcoming stations with genuine NTES platform numbers via cached station board
      if (mappedLive.journeyState !== "completed") {
        const focusStart = Math.max(
          0,
          mappedLive.stations.findIndex((s) => s.state === "current")
        );
        const targetStations = mappedLive.stations
          .slice(focusStart, focusStart + 3)
          .filter((s) => s.code && !s.platform);

        await Promise.all(
          targetStations.map(async (st) => {
            try {
              const codeUpper = st.code.toUpperCase();
              const boardCacheKey = `irctc:stboard:v1:${codeUpper}`;
              let board: any = railkitCache.get(boardCacheKey);
              if (!board) {
                board = await (irctcClient.live as any)
                  .getStation(codeUpper, { hours: 8 })
                  .catch(() => null);
                if (board && Array.isArray(board.trains)) {
                  railkitCache.set(boardCacheKey, board, 180_000);
                }
              }
              const match = board?.trains?.find(
                (t: any) => String(t.trainNo || "").trim() === trainNumber
              );
              const pfNum = match?.platform?.number
                ? String(match.platform.number).trim()
                : "";
              if (pfNum && pfNum !== "-") {
                st.platform = pfNum;
              }
            } catch {
              // Keep platform omitted if station board unavailable
            }
          })
        );
      }

      return {
        train: {
          number: String(liveRes.trainNumber || schedule?.trainNo || trainNumber),
          name: formatTrainDisplayName(
            trainNumber,
            schedule?.trainName || liveRes.trainName
          ),
          type: schedule?.trainType || resolveTrainInfo(trainNumber).trainType || "Express",
        },
        journey: {
          date: liveRes.startDate || dateParam || "today",
          source: firstSched?.name || firstStop?.stationName || "",
          sourceCode: (schedule as any)?.originCode || firstSched?.code || firstStop?.stationCode || "",
          destination: lastSched?.name || lastStop?.stationName || "",
          destinationCode: (schedule as any)?.destinationCode || lastSched?.code || lastStop?.stationCode || "",
          boardingPoint: firstSched?.name || firstStop?.stationName || "",
          boardingPointCode: (schedule as any)?.originCode || firstSched?.code || firstStop?.stationCode || "",
          class: schedule?.classes?.[0] || "3A",
          quota: "GN",
          chartStatus: "Live Status",
          distance: mappedLive.totalDistance,
          runningDays: runningDaysStr,
        },
        passenger: {
          coach: "",
          seat: "",
          berthType: "",
          status: "LIVE",
          passengersList: [],
        },
        live: mappedLive,
      };
    }

    if (schedule && Array.isArray(schedule.stations) && schedule.stations.length > 0) {
      const firstSt = schedule.stations[0];
      const lastSt = schedule.stations[schedule.stations.length - 1];
      const stations: NormalizedStation[] = schedule.stations.map((st) => ({
        code: st.code,
        name: st.name,
        platform: st.platform || undefined,
        distanceKm: typeof st.distanceKm === "number" ? Math.round(st.distanceKm) : undefined,
        scheduledArrival: st.arrival && st.arrival !== "--" ? st.arrival : undefined,
        actualArrival: st.arrival && st.arrival !== "--" ? st.arrival : undefined,
        scheduledDeparture: st.departure && st.departure !== "--" ? st.departure : undefined,
        actualDeparture: st.departure && st.departure !== "--" ? st.departure : undefined,
        delayText: "Scheduled",
        delayMinutes: 0,
        state: "upcoming",
        deliveryAvailable: isRailQuickAvailable(trainNumber, st.code),
      }));

      return {
        train: {
          number: String(schedule.trainNo || trainNumber),
          name: schedule.trainName || `Train ${trainNumber}`,
          type: schedule.trainType || "Express",
        },
        journey: {
          date: dateParam || "today",
          source: firstSt?.name || (schedule as any).originCode || schedule.originStation,
          sourceCode: firstSt?.code || (schedule as any).originCode || schedule.originStation,
          destination: lastSt?.name || (schedule as any).destinationCode || schedule.destStation,
          destinationCode: lastSt?.code || (schedule as any).destinationCode || schedule.destStation,
          boardingPoint: firstSt?.name || (schedule as any).originCode || schedule.originStation,
          boardingPointCode: firstSt?.code || (schedule as any).originCode || schedule.originStation,
          class: schedule.classes?.[0] || "3A",
          quota: "GN",
          chartStatus: "Schedule Loaded",
          distance: schedule.totalDistance,
          runningDays: runningDaysStr,
        },
        passenger: {
          coach: "",
          seat: "",
          berthType: "",
          status: "SCHEDULED",
          passengersList: [],
        },
        live: null,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function searchTrainsWithIrctcApi(
  query: string
): Promise<Array<{ trainNo: string; trainName: string; route: string; runningDays?: string[] }>> {
  try {
    if (/^\d{4,5}$/.test(query)) {
      const sched = await fetchScheduleCached(query);
      if (sched && sched.trainNo) {
        const first = sched.stations?.[0];
        const last = sched.stations?.[sched.stations.length - 1];
        const fromStr = first ? `${first.name} (${first.code})` : sched.originStation;
        const toStr = last ? `${last.name} (${last.code})` : sched.destStation;
        return [
          {
            trainNo: String(sched.trainNo),
            trainName: formatTrainDisplayName(String(sched.trainNo), sched.trainName),
            route: `${fromStr} ⇄ ${toStr}`,
            runningDays: Array.isArray(sched.runningDays) ? sched.runningDays : undefined,
          },
        ];
      }
    } else {
      const list = await irctcClient.trains.searchByName(query);
      if (Array.isArray(list) && list.length > 0) {
        return list.slice(0, 12).map((t: any) => {
          const tNo = String(t.trainNo || t.trainNumber || t.number || "").trim();
          const from = String(t.from || t.fromStation || t.originStation || "").trim();
          const to = String(t.to || t.toStation || t.destStation || "").trim();
          const dir = TRAIN_DIRECTORY[tNo];
          const dirDays =
            dir?.runningDays && dir.stops?.length >= 3
              ? dir.runningDays.toLowerCase().includes("all 7") || dir.runningDays.toLowerCase().includes("daily")
                ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                : dir.runningDays.toLowerCase().startsWith("except ")
                ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].filter(
                    (d) => !d.toLowerCase().startsWith(dir.runningDays.replace(/^except\s+/i, "").trim().slice(0, 3).toLowerCase())
                  )
                : dir.runningDays.split(",").map((s) => s.trim().slice(0, 3))
              : undefined;
          return {
            trainNo: tNo,
            trainName: formatTrainDisplayName(tNo, String(t.trainName || t.name || "").trim()),
            route: from && to ? `${from} ⇄ ${to}` : "Indian Railways Express",
            runningDays: dirDays,
          };
        }).filter((t) => t.trainNo && t.trainName);
      }
    }
    return [];
  } catch {
    return [];
  }
}
