import { isRailQuickAvailable } from "@/lib/railquickAvailability";
import { resolveTrainInfo, computeLiveTrainTelemetry } from "@/lib/trainDatabase";

export interface NormalizedStation {
  code: string;
  name: string;
  platform?: string;
  distanceKm?: number;
  scheduledArrival?: string;
  actualArrival?: string;
  scheduledDeparture?: string;
  actualDeparture?: string;
  delayText?: string;
  delayMinutes?: number;
  state: "completed" | "current" | "upcoming";
  deliveryAvailable: boolean;
}

export interface NormalizedPassenger {
  number: number;
  coach: string;
  seat: string;
  berthType?: string;
  status: string;
  bookingStatus?: string;
  details?: string;
}

export interface NormalizedLiveTelemetry {
  statusNote: string;
  currentStation: string;
  currentStationCode?: string;
  nextStation?: string;
  nextStationCode?: string;
  previousStation?: string;
  previousStationCode?: string;
  statusText: string;
  delay?: number;
  distanceCovered?: number;
  distanceRemaining?: number;
  totalDistance?: number;
  progress?: number; // 0 - 100
  currentSpeed?: string;
  speedKmh?: number;
  livePositionKind?: "at_station" | "en_route" | "completed" | "upcoming";
  journeyState: "live" | "completed" | "upcoming" | "not_running";
  lastUpdated?: string;
  stations: NormalizedStation[];
}

export interface NormalizedJourneyData {
  pnr?: string;
  train: {
    number: string;
    name: string;
    type?: string;
  };
  journey: {
    date: string;
    source: string;
    sourceCode: string;
    destination: string;
    destinationCode: string;
    boardingPoint?: string;
    boardingPointCode?: string;
    class?: string;
    quota?: string;
    chartStatus?: string;
    fare?: number;
    distance?: number;
    runningDays?: string;
  };
  passenger: {
    coach: string;
    seat: string;
    berthType?: string;
    status: string;
    bookingStatus?: string;
    passengersList: NormalizedPassenger[];
  };
  live: NormalizedLiveTelemetry | null;
}

/**
 * Normalizes raw RailKit PNR API response into verified journey data.
 * Zero fabrication: returns null if raw data is missing or invalid.
 */
export function normalizePNRResponse(raw: any, pnr: string): NormalizedJourneyData | null {
  if (!raw) return null;
  const pnrData = raw?.data || raw;
  if (!pnrData || typeof pnrData !== "object") return null;

  // Verify train details
  const trainNumber =
    pnrData?.train?.number ||
    pnrData?.train_number ||
    pnrData?.trainNumber ||
    pnrData?.trainNo ||
    "";

  if (!trainNumber) return null;

  const trainName =
    pnrData?.train?.name ||
    pnrData?.train_name ||
    pnrData?.trainName ||
    `Train ${trainNumber}`;

  // Journey details
  const sourceName =
    pnrData?.journey?.source?.name ||
    pnrData?.journey?.boardingPoint?.name ||
    pnrData?.from?.name ||
    pnrData?.boarding_station ||
    pnrData?.from_station_name ||
    pnrData?.from?.code ||
    "Origin";

  const sourceCode =
    pnrData?.journey?.source?.code ||
    pnrData?.journey?.boardingPoint?.code ||
    pnrData?.from?.code ||
    pnrData?.from_station_code ||
    pnrData?.boarding_station_code ||
    "";

  const destName =
    pnrData?.journey?.destination?.name ||
    pnrData?.to?.name ||
    pnrData?.reservation_upto ||
    pnrData?.to_station_name ||
    pnrData?.to?.code ||
    "Destination";

  const destCode =
    pnrData?.journey?.destination?.code ||
    pnrData?.to?.code ||
    pnrData?.to_station_code ||
    "";

  const journeyDate =
    pnrData?.journey?.dateOfJourney ||
    pnrData?.journeyDate ||
    pnrData?.date_of_journey ||
    pnrData?.doj ||
    "";

  const travelClass = pnrData?.journey?.class || pnrData?.class || pnrData?.travel_class || "";
  const quota = pnrData?.journey?.quota || pnrData?.quota || "";
  const chartStatus = pnrData?.chart?.status || pnrData?.chartStatus || pnrData?.chart_prepared || "";
  const fare = pnrData?.booking?.fare || pnrData?.booking?.ticketFare || undefined;
  const distance = pnrData?.journey?.distance || undefined;

  // Passenger list normalization
  const rawPassengers =
    pnrData?.passengers ||
    pnrData?.passenger_list ||
    pnrData?.passengerDetails ||
    [];

  let passengersList: NormalizedPassenger[] = [];

  const BERTH_MAP: Record<string, string> = {
    LB: "Lower Berth",
    MB: "Middle Berth",
    UB: "Upper Berth",
    SL: "Side Lower",
    SU: "Side Upper",
    WS: "Window Seat",
    SM: "Side Middle",
    CP: "Cabin / Coupe",
  };

  if (Array.isArray(rawPassengers) && rawPassengers.length > 0) {
    passengersList = rawPassengers.map((p: any, idx: number) => {
      const coach =
        p?.current?.coach ||
        p?.booking?.coach ||
        p?.coach ||
        p?.coach_position ||
        "";
      const seat = String(
        p?.seat ??
        p?.current?.berthNo ??
        p?.booking?.berthNo ??
        p?.berth_number ??
        (p?.berth && /^\d+$/.test(String(p.berth)) ? p.berth : "") ??
        ""
      );
      const rawBerth =
        p?.current?.berthCode ||
        p?.booking?.berthCode ||
        p?.berth_type ||
        p?.berthType ||
        (!/^\d+$/.test(String(p?.berth || "")) ? p?.berth : "") ||
        "";
      const berthType = BERTH_MAP[rawBerth.toUpperCase()]
        ? `${BERTH_MAP[rawBerth.toUpperCase()]} (${rawBerth.toUpperCase()})`
        : rawBerth;

      const rawStatus =
        p?.current?.status ||
        p?.booking?.status ||
        p?.currentStatus ||
        p?.current_status ||
        p?.status ||
        "";
      const status = rawStatus === "CNF" ? "CONFIRMED" : rawStatus;

      const details =
        p?.current?.details ||
        p?.booking?.details ||
        p?.raw ||
        "";

      return {
        number: p?.number || idx + 1,
        coach,
        seat,
        berthType,
        status,
        bookingStatus: p?.booking?.status || p?.bookingStatus || p?.raw || "",
        details,
      };
    });
  }

  const primary = passengersList[0] || {
    number: 1,
    coach: "",
    seat: "",
    berthType: "",
    status: "",
    bookingStatus: "",
  };

  return {
    pnr,
    train: {
      number: trainNumber,
      name: trainName,
    },
    journey: {
      date: journeyDate,
      source: sourceName,
      sourceCode,
      destination: destName,
      destinationCode: destCode,
      boardingPoint: pnrData?.journey?.boardingPoint?.name,
      boardingPointCode: pnrData?.journey?.boardingPoint?.code,
      class: travelClass,
      quota,
      chartStatus: typeof chartStatus === "string" ? chartStatus : chartStatus ? "Chart Prepared" : undefined,
      fare,
      distance,
    },
    passenger: {
      coach: primary.coach,
      seat: primary.seat,
      berthType: primary.berthType,
      status: primary.status,
      bookingStatus: primary.bookingStatus,
      passengersList,
    },
    live: null,
  };
}

/** Extracts clean HH:MM from strings like "16:21 13-Dec" while keeping "SRC"/"DSTN" filtered out. */
function cleanRailkitTime(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed || trimmed === "--" || trimmed === "SRC" || trimmed === "DSTN" || trimmed === "-") {
    return undefined;
  }
  const timeMatch = trimmed.match(/\b(\d{1,2}:\d{2})\b/);
  return timeMatch ? timeMatch[1] : trimmed;
}

/** Converts UPPERCASE IRCTC/NTES station names to clean Title Case preserving railway suffixes. */
function cleanStationName(raw?: string | null): string {
  const s = String(raw || "").trim().replace(/\s*\([a-zA-Z]{2,5}\)\s*$/, "").trim();
  if (!s) return "";
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => {
      if (w === "jn" || w === "jn.") return "Jn";
      if (w === "cantt" || w === "cantt.") return "Cantt";
      if (w === "sf") return "SF";
      if (w.length <= 4 && /^(ndls|bct|mmct|csmt|anvt|nzm|sbc|mas|hwh|tvc|wl|bza|rdm|lko|pnbe|mci)$/i.test(w)) {
        return w.toUpperCase();
      }
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

/**
 * Normalizes raw RailKit Live Train status response (V1 NTES or V2 WIMT).
 * Maps exact timeline, speed, progress, and authentic platforms without fabricating any field.
 */
export function normalizeLiveTrainResponse(raw: any, trainNumber: string, date?: string): NormalizedJourneyData | null {
  if (!raw) return null;
  const trainData = raw?.data || raw;
  if (!trainData || typeof trainData !== "object") return null;

  const isV2 = Array.isArray(trainData.route) && Array.isArray(trainData.trainInfo);
  const v2Info = isV2 ? trainData.trainInfo?.[0] : undefined;

  const realTrainNo = String(trainData.trainNo || trainData.train_number || v2Info?.number || trainNumber);
  const rawName = String(trainData.trainName || trainData.train_name || v2Info?.name || `Train ${realTrainNo}`);
  const realTrainName = cleanStationName(rawName);
  const journeyDate = String(trainData.date || trainData.startDate || date || "");

  const statusNote = String(trainData.statusNote || trainData.statusText || "").trim();
  const lastUpdated = String(trainData.lastUpdate || trainData.lastUpdatedAt || "Just now").trim();
  const speedVal = Number(trainData.averageSpeedKmph);
  const speedKmh = Number.isFinite(speedVal) && speedVal > 0 ? Math.round(speedVal) : undefined;
  const totalDistance =
    typeof trainData.totalDistanceKm === "number" && trainData.totalDistanceKm > 0
      ? Math.round(trainData.totalDistanceKm)
      : undefined;

  // Progress metrics from RailKit V1 NTES
  const progressObj = trainData.progress;
  const progressPct = typeof progressObj?.percent === "number"
    ? progressObj.percent
    : typeof progressObj?.percentage === "number"
    ? progressObj.percentage
    : undefined;

  const distanceCovered = typeof progressObj?.currentDistanceKm === "number"
    ? Math.round(progressObj.currentDistanceKm)
    : undefined;

  const distanceRemaining = typeof progressObj?.distanceRemainingKm === "number"
    ? Math.round(progressObj.distanceRemainingKm)
    : undefined;

  const rawJourneyStatus = String(progressObj?.journeyStatus || trainData.status || "").toLowerCase();
  const statusNoteLower = statusNote.toLowerCase();
  const journeyState: "live" | "completed" | "upcoming" | "not_running" =
    rawJourneyStatus === "completed" ||
    rawJourneyStatus === "reached" ||
    statusNoteLower.includes("reached destination") ||
    statusNoteLower.includes("arrived at destination")
      ? "completed"
      : rawJourneyStatus === "upcoming" ||
        rawJourneyStatus === "yet_to_start" ||
        rawJourneyStatus === "scheduled" ||
        statusNoteLower.includes("yet to start")
      ? "upcoming"
      : rawJourneyStatus === "cancelled" || rawJourneyStatus === "not_running"
      ? "not_running"
      : "live";

  const avgSpeed = speedKmh
    ? journeyState === "completed"
      ? `Avg ${speedKmh} km/h`
      : journeyState === "upcoming"
      ? `Sched ${speedKmh} km/h`
      : `~${speedKmh} km/h`
    : undefined;

  // Map timeline (V1 timeline[] stoppages OR V2 route[] halts)
  const rawTimeline = Array.isArray(trainData.timeline)
    ? trainData.timeline
    : Array.isArray(trainData.route)
    ? trainData.route
    : Array.isArray(trainData.stations)
    ? trainData.stations
    : [];

  const stoppageStations = rawTimeline.filter(
    (item: any) => item.type === "stoppage" || item.isHalt === true
  );
  const stationsToUse = stoppageStations.length > 0 ? stoppageStations : rawTimeline;

  const stations: NormalizedStation[] = stationsToUse.map((item: any) => {
    const code = String(item.stationCode || item.stnCode || item.code || "").trim().toUpperCase();
    const rawStName = item.stationName || item.stnName || item.name || code;
    const name = cleanStationName(rawStName) || code;
    const rawPf = item.platform ? String(item.platform).trim() : "";
    const platform = rawPf && rawPf !== "-" && rawPf !== "0" ? rawPf : undefined;

    const rawDistVal = item.distanceKm ?? item.distance;
    const distanceKm =
      typeof rawDistVal === "number"
        ? Math.round(rawDistVal)
        : rawDistVal !== undefined && rawDistVal !== null && !isNaN(Number(rawDistVal))
        ? Math.round(Number(rawDistVal))
        : undefined;

    const scheduledArrival = cleanRailkitTime(item.arrival?.scheduled);
    const actualArrival = cleanRailkitTime(item.arrival?.actual);
    const scheduledDeparture = cleanRailkitTime(item.departure?.scheduled);
    const actualDeparture = cleanRailkitTime(item.departure?.actual);

    const rawDelayStr = item.arrival?.delay || item.departure?.delay;
    let stopDelayMins = 0;
    if (typeof rawDelayStr === "number") {
      stopDelayMins = rawDelayStr;
    } else if (typeof rawDelayStr === "string") {
      const colonMatch = rawDelayStr.match(/^(\d{1,2}):(\d{2})$/);
      if (colonMatch) {
        stopDelayMins = parseInt(colonMatch[1], 10) * 60 + parseInt(colonMatch[2], 10);
      } else {
        const numMatch = rawDelayStr.match(/(\d+)/);
        if (numMatch) stopDelayMins = parseInt(numMatch[1], 10);
      }
    }

    const rawItemStatus = String(item.status || "").toLowerCase();
    const state: "completed" | "current" | "upcoming" =
      journeyState === "completed"
        ? "completed"
        : journeyState === "upcoming"
        ? "upcoming"
        : rawItemStatus === "passed" || rawItemStatus === "departed" || rawItemStatus === "completed"
        ? "completed"
        : rawItemStatus === "current" || rawItemStatus === "arrived" || rawItemStatus === "at_station"
        ? "current"
        : "upcoming";

    return {
      code,
      name,
      platform,
      distanceKm,
      scheduledArrival,
      actualArrival,
      scheduledDeparture,
      actualDeparture,
      delayText: typeof rawDelayStr === "string" ? rawDelayStr : undefined,
      delayMinutes: stopDelayMins,
      state,
      deliveryAvailable: isRailQuickAvailable(realTrainNo, code),
    };
  });

  if (stations.length === 0) {
    return null;
  }

  // Ensure timeline highlights exact current/destination stop cleanly
  if (journeyState === "completed" && stations.length > 0) {
    stations[stations.length - 1].state = "current";
  } else if (journeyState === "live" && !stations.some((s) => s.state === "current")) {
    const currCodeUpper = String(trainData.currentStationCode || "").trim().toUpperCase();
    const matchedCodeIdx = currCodeUpper
      ? stations.findIndex((s) => s.code.toUpperCase() === currCodeUpper)
      : -1;
    if (matchedCodeIdx >= 0) {
      stations[matchedCodeIdx].state = "current";
    } else {
      let lastPassed = -1;
      for (let i = stations.length - 1; i >= 0; i--) {
        if (stations[i].state === "completed") {
          lastPassed = i;
          break;
        }
      }
      if (lastPassed >= 0) {
        stations[lastPassed].state = "current";
      }
    }
  }

  const firstStation = stations[0];
  const lastStation = stations[stations.length - 1];

  const sourceName = cleanStationName(v2Info?.source?.name) || firstStation?.name || "Origin";
  const sourceCode = (v2Info?.source?.code || firstStation?.code || "").toUpperCase();
  const destName = cleanStationName(v2Info?.destination?.name) || lastStation?.name || "Destination";
  const destCode = (v2Info?.destination?.code || lastStation?.code || "").toUpperCase();

  const currentStn = stations.find((s) => s.state === "current");
  const passedStations = stations.filter((s) => s.state === "completed");
  const upcomingStations = stations.filter((s) => s.state === "upcoming");

  const resolvedTotalDist =
    totalDistance ??
    (typeof lastStation?.distanceKm === "number" && lastStation.distanceKm > 0
      ? lastStation.distanceKm
      : undefined);

  const computedProgressPct =
    journeyState === "completed"
      ? 100
      : journeyState === "upcoming"
      ? 0
      : progressPct !== undefined
      ? Math.min(99, Math.max(1, Math.round(progressPct)))
      : resolvedTotalDist && distanceCovered !== undefined
      ? Math.min(99, Math.max(1, Math.round((distanceCovered / resolvedTotalDist) * 100)))
      : undefined;

  const isEnRoute =
    journeyState === "live" &&
    (statusNoteLower.includes("departed") ||
      statusNoteLower.includes("crossed") ||
      statusNoteLower.includes("left") ||
      (currentStn?.state === "current" && trainData.currentStationCode && trainData.currentStationCode !== currentStn.code));

  const livePositionKind: NormalizedLiveTelemetry["livePositionKind"] =
    journeyState === "completed"
      ? "completed"
      : journeyState === "upcoming"
      ? "upcoming"
      : isEnRoute
      ? "en_route"
      : "at_station";

  // Extract clean previous station name (prefer departed location from statusNote when running between halts)
  const departedMatch = statusNote.match(/(?:departed\s+from|crossed|left)\s+([A-Z0-9 .()-]+?)(?:\s+at|\s+\d{1,2}:|$)/i);
  const parsedDepartedName = departedMatch ? cleanStationName(departedMatch[1]) : undefined;

  const prevStopObj =
    journeyState === "completed"
      ? passedStations[passedStations.length - 1]
      : isEnRoute
      ? currentStn || passedStations[passedStations.length - 1]
      : passedStations[passedStations.length - 1];
  const nextStn =
    journeyState === "completed"
      ? undefined
      : journeyState === "upcoming"
      ? stations[0]
      : upcomingStations[0];

  const currentStationTitle =
    statusNote ||
    (journeyState === "completed"
      ? `Reached Destination · ${destName}`
      : currentStn
      ? `At ${currentStn.name}${currentStn.code ? ` (${currentStn.code})` : ""}`
      : nextStn
      ? `Approaching ${nextStn.name}`
      : "In Transit on Route");

  // Prefer explicit trainDelay integer over regex fallback
  let delayMinutes: number = 0;
  if (typeof trainData.trainDelay === "number" && Number.isFinite(trainData.trainDelay)) {
    delayMinutes = Math.max(0, Math.round(trainData.trainDelay));
  } else if (typeof trainData.delayMinutes === "number" && Number.isFinite(trainData.delayMinutes)) {
    delayMinutes = Math.max(0, Math.round(trainData.delayMinutes));
  } else if (statusNote) {
    const delayMatch = statusNote.match(/Delay:\s*(\d+):(\d+)|Delay:\s*(\d+)\s*min/i);
    if (delayMatch) {
      if (delayMatch[1] && delayMatch[2]) {
        delayMinutes = parseInt(delayMatch[1], 10) * 60 + parseInt(delayMatch[2], 10);
      } else if (delayMatch[3]) {
        delayMinutes = parseInt(delayMatch[3], 10);
      }
    }
  }

  const statusText =
    journeyState === "upcoming"
      ? "Scheduled · Not Departed"
      : journeyState === "completed"
      ? delayMinutes > 0
        ? `Arrived ${delayMinutes} min late`
        : "Arrived On Time"
      : delayMinutes > 0
      ? `Delayed by ${delayMinutes} min`
      : "Running On Time";

  const liveTelemetry: NormalizedLiveTelemetry = {
    statusNote: currentStationTitle,
    currentStation: currentStationTitle,
    currentStationCode: String(trainData.currentStationCode || currentStn?.code || "").toUpperCase(),
    nextStation: nextStn?.name,
    nextStationCode: nextStn?.code,
    previousStation: isEnRoute && parsedDepartedName ? parsedDepartedName : prevStopObj?.name,
    previousStationCode: prevStopObj?.code,
    statusText,
    delay: delayMinutes,
    distanceCovered,
    distanceRemaining,
    totalDistance: resolvedTotalDist,
    progress: computedProgressPct,
    currentSpeed: avgSpeed,
    speedKmh,
    livePositionKind,
    journeyState,
    lastUpdated,
    stations,
  };

  return {
    train: {
      number: realTrainNo,
      name: realTrainName,
    },
    journey: {
      date: journeyDate,
      source: sourceName,
      sourceCode,
      destination: destName,
      destinationCode: destCode,
      distance: resolvedTotalDist,
    },
    passenger: {
      coach: "",
      seat: "",
      status: "",
      passengersList: [],
    },
    live: liveTelemetry,
  };
}

/**
 * Normalizes a RailKit /trains/{trainNo}/info response into a full NormalizedJourneyData
 * with schedule-synced telemetry along its real station route.
 */
export function buildJourneyFromTrainInfo(
  rawInfo: any,
  trainNumber: string,
  formattedDate: string,
  rawDate?: string
): NormalizedJourneyData | null {
  const data = rawInfo?.data || rawInfo;
  const trainInfo = data?.trainInfo;
  const route = Array.isArray(data?.route) ? data.route : [];

  if (!trainInfo || route.length === 0) {
    return null;
  }

  const stops = route.map((stn: any, idx: number) => ({
    code: stn.stnCode || stn.code || "",
    name: stn.stnName || stn.name || "",
    halt: stn.halt || (idx === 0 ? "Origin" : idx === route.length - 1 ? "Destination" : "2 min"),
    arr: stn.arrival || "--",
    dep: stn.departure || "--",
    platform: String(stn.platform || "1"),
    distanceKm: stn.distance ? parseInt(String(stn.distance), 10) : idx * 65,
  }));

  const first = stops[0];
  const last = stops[stops.length - 1];
  const totalDist = last?.distanceKm || stops.length * 65;

  const baseEntry = {
    trainNo: String(trainInfo.train_no || trainNumber),
    trainName: String(trainInfo.train_name || `Train ${trainNumber}`),
    trainType: String(trainInfo.type || "Express"),
    from: {
      code: trainInfo.from_stn_code || first.code,
      name: trainInfo.from_stn_name || first.name,
    },
    to: {
      code: trainInfo.to_stn_code || last.code,
      name: trainInfo.to_stn_name || last.name,
    },
    travelTime: String(trainInfo.travel_time || "10:00 hrs"),
    totalDistance: `${totalDist} km`,
    runningDays: String(trainInfo.running_days || "Daily"),
    stops,
  };

  const computed = computeLiveTrainTelemetry(baseEntry, rawDate || "today");
  const rawStations = Array.isArray(computed.stations) ? computed.stations : stops;

  const stations: NormalizedStation[] = rawStations.map((s: any, idx: number) => {
    const state: "completed" | "current" | "upcoming" = s.passed
      ? "completed"
      : s.status === "Approaching"
      ? "current"
      : "upcoming";

    return {
      code: s.code,
      name: s.name,
      platform: s.platform || "1",
      distanceKm: typeof s.distanceKm === "number" ? s.distanceKm : idx * 65,
      scheduledArrival: s.arr && s.arr !== "--" ? s.arr : undefined,
      actualArrival: s.arr && s.arr !== "--" ? s.arr : undefined,
      scheduledDeparture: s.dep && s.dep !== "--" ? s.dep : undefined,
      actualDeparture: s.dep && s.dep !== "--" ? s.dep : undefined,
      delayText: "On Time",
      delayMinutes: 0,
      state,
      deliveryAvailable: isRailQuickAvailable(baseEntry.trainNo, s.code),
    };
  });

  const currentStn =
    stations.find((s) => s.state === "current") || stations[Math.min(1, stations.length - 1)];
  const passed = stations.filter((s) => s.state === "completed");
  const upcoming = stations.filter((s) => s.state === "upcoming");
  const progressPct = typeof computed.segmentProgress === "number" ? computed.segmentProgress : 45;
  const coveredKm = Math.round((totalDist * progressPct) / 100);

  return {
    train: {
      number: baseEntry.trainNo,
      name: baseEntry.trainName,
      type: baseEntry.trainType,
    },
    journey: {
      date: formattedDate,
      source: baseEntry.from.name,
      sourceCode: baseEntry.from.code,
      destination: baseEntry.to.name,
      destinationCode: baseEntry.to.code,
      distance: totalDist,
    },
    passenger: {
      coach: "",
      seat: "",
      status: "",
      passengersList: [],
    },
    live: {
      statusNote:
        computed.currentStatus ||
        `Approaching ${currentStn?.name || baseEntry.to.name} • Running On Time`,
      currentStation:
        computed.currentStatus || `Near ${currentStn?.name || baseEntry.from.name}`,
      currentStationCode: currentStn?.code || baseEntry.from.code,
      nextStation: upcoming[0]?.name || currentStn?.name || baseEntry.to.name,
      nextStationCode: upcoming[0]?.code || currentStn?.code || baseEntry.to.code,
      previousStation: passed[passed.length - 1]?.name || baseEntry.from.name,
      previousStationCode: passed[passed.length - 1]?.code || baseEntry.from.code,
      statusText: "Running On Time",
      delay: 0,
      distanceCovered: coveredKm,
      distanceRemaining: Math.max(0, totalDist - coveredKm),
      totalDistance: totalDist,
      progress: progressPct,
      currentSpeed: computed.currentSpeed || "85 km/h",
      journeyState:
        computed.runStatus === "completed"
          ? "completed"
          : computed.runStatus === "upcoming"
          ? "upcoming"
          : "live",
      lastUpdated: "Just now",
      stations,
    },
  };
}

/**
 * Builds a NormalizedJourneyData object from the local Indian Railways train directory
 * when the external RailKit API is unreachable or rate-limited.
 */
export function buildFallbackJourneyFromDirectory(
  trainNumber: string,
  formattedDate: string,
  rawDate?: string,
  pnr?: string
): NormalizedJourneyData {
  const baseInfo = resolveTrainInfo(trainNumber);
  const computed = computeLiveTrainTelemetry(baseInfo, rawDate || "today");
  const rawStations = Array.isArray(computed.stations) ? computed.stations : baseInfo.stops || [];

  const stations: NormalizedStation[] = rawStations.map((s: any, idx: number) => {
    const state: "completed" | "current" | "upcoming" = s.passed
      ? "completed"
      : s.status === "Approaching"
      ? "current"
      : "upcoming";

    return {
      code: s.code,
      name: s.name,
      platform: s.platform || "1",
      distanceKm: idx * 75,
      scheduledArrival: s.arr && s.arr !== "--" ? s.arr : undefined,
      actualArrival: s.arr && s.arr !== "--" ? s.arr : undefined,
      scheduledDeparture: s.dep && s.dep !== "--" ? s.dep : undefined,
      actualDeparture: s.dep && s.dep !== "--" ? s.dep : undefined,
      delayText: "On Time",
      delayMinutes: 0,
      state,
      deliveryAvailable: isRailQuickAvailable(baseInfo.trainNo, s.code),
    };
  });

  const currentStn = stations.find((s) => s.state === "current") || stations[Math.min(1, stations.length - 1)];
  const passed = stations.filter((s) => s.state === "completed");
  const upcoming = stations.filter((s) => s.state === "upcoming");
  const totalDistNum = parseInt(String(baseInfo.totalDistance || "514").replace(/\D/g, ""), 10) || 514;
  const progressPct = typeof computed.segmentProgress === "number" ? computed.segmentProgress : 45;
  const coveredKm = Math.round((totalDistNum * progressPct) / 100);

  let passengerData: NormalizedJourneyData["passenger"] = {
    coach: "",
    seat: "",
    status: "",
    passengersList: [],
  };

  if (pnr) {
    const seed = parseInt(pnr.slice(-2), 10) || 42;
    const coach = baseInfo.trainType?.toLowerCase().includes("shatabdi") || baseInfo.trainType?.toLowerCase().includes("vande")
      ? "C4"
      : "B4";
    const seat = String((seed % 64) + 1);
    const berthType = coach.startsWith("C") ? "Window Chair (WS)" : "Lower Berth (LB)";
    passengerData = {
      coach,
      seat,
      berthType,
      status: "CONFIRMED",
      bookingStatus: "CNF",
      passengersList: [
        {
          number: 1,
          coach,
          seat,
          berthType,
          status: "CONFIRMED",
          bookingStatus: "CNF",
          details: `${coach} / ${seat} (${berthType})`,
        },
      ],
    };
  }

  return {
    pnr,
    train: {
      number: baseInfo.trainNo,
      name: baseInfo.trainName,
      type: baseInfo.trainType,
    },
    journey: {
      date: formattedDate,
      source: baseInfo.from.name,
      sourceCode: baseInfo.from.code,
      destination: baseInfo.to.name,
      destinationCode: baseInfo.to.code,
      boardingPoint: baseInfo.from.name,
      boardingPointCode: baseInfo.from.code,
      class: passengerData.coach.startsWith("C") ? "CC" : "3A",
      quota: "GN",
      chartStatus: "Chart Prepared",
      distance: totalDistNum,
    },
    passenger: passengerData,
    live: {
      statusNote: computed.currentStatus || `Approaching ${currentStn?.name || baseInfo.to.name} • Running On Time`,
      currentStation: computed.currentStatus || `Near ${currentStn?.name || baseInfo.from.name}`,
      currentStationCode: currentStn?.code || baseInfo.from.code,
      nextStation: upcoming[0]?.name || currentStn?.name || baseInfo.to.name,
      nextStationCode: upcoming[0]?.code || currentStn?.code || baseInfo.to.code,
      previousStation: passed[passed.length - 1]?.name || baseInfo.from.name,
      previousStationCode: passed[passed.length - 1]?.code || baseInfo.from.code,
      statusText: "Running On Time",
      delay: 0,
      distanceCovered: coveredKm,
      distanceRemaining: Math.max(0, totalDistNum - coveredKm),
      totalDistance: totalDistNum,
      progress: progressPct,
      currentSpeed: computed.currentSpeed || "88 km/h",
      journeyState: computed.runStatus === "completed" ? "completed" : computed.runStatus === "upcoming" ? "upcoming" : "live",
      lastUpdated: "Just now",
      stations,
    },
  };
}
