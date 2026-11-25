import { IrctcApi, type PnrResult, type LiveRunningStatus, type TrainSchedule } from "irctc-api";
import type {
  NormalizedJourneyData,
  NormalizedStation,
} from "@/lib/railkitNormalizer";
import { isRailQuickAvailable } from "@/lib/railquickAvailability";
import { resolveTrainInfo } from "@/lib/trainDatabase";

const API_KEY =
  process.env.IRCTC_DEV_API_KEY ||
  process.env.RAILKIT_API_KEY ||
  "re_live_5ac9de93f841f9062511bfa2eb91266f";

export const irctcClient = new IrctcApi({
  apiKey: API_KEY,
  timeout: 12000,
});

function parseStatusAndCoach(passengers: PnrResult["passengers"] = []): {
  status: string;
  coach: string;
  berth: string;
  quota: string;
} {
  const first = passengers[0];
  if (!first) {
    return { status: "CONFIRMED", coach: "", berth: "", quota: "GN" };
  }
  const rawStatus = (first.currentStatus || first.bookingStatus || "CNF").trim();
  const upper = rawStatus.toUpperCase();
  let status = rawStatus;
  if (upper.startsWith("CNF")) status = "CONFIRMED";
  else if (upper.startsWith("RAC")) status = rawStatus;
  else if (upper.includes("WL")) status = rawStatus;

  let coach = first.coach || "";
  let berth = first.berth || "";
  if (!coach && !berth && rawStatus.includes("/")) {
    const parts = rawStatus.split("/").map((p) => p.trim());
    if (parts.length >= 3 && upper.startsWith("CNF")) {
      coach = parts[1] || "";
      berth = parts[2] || "";
    }
  }

  return {
    status,
    coach,
    berth,
    quota: first.quota || "GN",
  };
}

function mapLiveRunningToLiveData(
  live: LiveRunningStatus,
  trainNo: string
): NonNullable<NormalizedJourneyData["live"]> {
  const stops: any[] = Array.isArray(live.stops) ? live.stops : [];
  let lastPassedIdx = -1;
  let currentIdx = -1;
  for (let i = 0; i < stops.length; i++) {
    const st = stops[i];
    const stStatus = String(st.status || "").toLowerCase();
    if (stStatus === "current") {
      currentIdx = i;
      lastPassedIdx = i;
    } else if (stStatus === "passed" || st.hasDeparted) {
      lastPassedIdx = i;
    }
  }
  const activeIdx = currentIdx >= 0 ? currentIdx : lastPassedIdx;

  const stations: NormalizedStation[] = stops.map((st, idx) => {
    const stStatus = String(st.status || "").toLowerCase();
    const isCurrent = stStatus === "current" || (currentIdx < 0 && idx === lastPassedIdx && idx < stops.length - 1);
    const isPassed = stStatus === "passed" || st.hasDeparted || idx < activeIdx;
    const state: NormalizedStation["state"] = isCurrent
      ? "current"
      : isPassed
      ? "completed"
      : "upcoming";

    const stCode = st.stationCode || st.code || "";
    const stName = st.stationName || st.name || stCode;
    const delayMins = Number(st.delayMin ?? st.delayMinutes ?? 0);

    return {
      code: stCode,
      name: stName,
      platform: st.platform || "1",
      scheduledArrival: st.arrives && st.arrives !== "--" ? st.arrives : undefined,
      actualArrival:
        (st.expectedArrival && st.expectedArrival !== "--" ? st.expectedArrival : st.arrives) ||
        undefined,
      scheduledDeparture: st.departs && st.departs !== "--" ? st.departs : undefined,
      actualDeparture:
        (st.expectedDeparture && st.expectedDeparture !== "--" ? st.expectedDeparture : st.departs) ||
        undefined,
      delayText: st.delayStr || (delayMins > 0 ? `+${delayMins} min` : "Right Time"),
      delayMinutes: delayMins,
      state,
      deliveryAvailable: isRailQuickAvailable(trainNo, stCode || stName),
    };
  });

  const currentStop =
    activeIdx >= 0 && activeIdx < stops.length ? stops[activeIdx] : stops[0];
  const prevStop =
    activeIdx > 0 ? stops[activeIdx - 1] : activeIdx === 0 ? stops[0] : undefined;
  const nextStop =
    activeIdx + 1 >= 0 && activeIdx + 1 < stops.length
      ? stops[activeIdx + 1]
      : undefined;

  const lastStop = stops[stops.length - 1];
  const totalDist =
    typeof lastStop?.distanceKm === "number" && lastStop.distanceKm > 0
      ? Math.round(lastStop.distanceKm)
      : undefined;
  const coveredDist =
    typeof currentStop?.distanceKm === "number"
      ? Math.round(currentStop.distanceKm)
      : undefined;
  const remainingDist =
    totalDist !== undefined && coveredDist !== undefined
      ? Math.max(0, totalDist - coveredDist)
      : undefined;

  const progress =
    totalDist && coveredDist !== undefined
      ? Math.min(100, Math.max(0, Math.round((coveredDist / totalDist) * 100)))
      : stops.length > 1 && activeIdx >= 0
      ? Math.min(100, Math.max(2, Math.round(((activeIdx + 1) / stops.length) * 100)))
      : 0;

  const delayMins = Number((live as any).delayMinutes ?? currentStop?.delayMin ?? 0);
  const statusText =
    live.locationStatus ||
    (delayMins > 0 ? `Delayed by ${delayMins} min` : "Running On Time");

  const formatStopLabel = (s: any) =>
    s ? (s.stationCode ? `${s.stationName} (${s.stationCode})` : s.stationName) : undefined;

  return {
    statusNote: statusText,
    currentStation: live.currentLocation || currentStop?.stationName || "In Transit",
    currentStationCode: currentStop?.stationCode || "",
    previousStation: formatStopLabel(prevStop),
    nextStation: formatStopLabel(nextStop),
    delay: delayMins,
    statusText,
    progress,
    distanceCovered: coveredDist,
    totalDistance: totalDist,
    distanceRemaining: remainingDist,
    stations,
    journeyState:
      String(live.locationStatus || "").toLowerCase().includes("reached") ||
      (activeIdx >= stops.length - 1 && stops.length > 0)
        ? "completed"
        : activeIdx < 0
        ? "upcoming"
        : "live",
    lastUpdated: live.scrapedAt || "Just now",
  };
}

export async function fetchPnrWithIrctcApi(
  cleanPnr: string
): Promise<NormalizedJourneyData | null> {
  try {
    const pnrRes = await irctcClient.pnr.check(cleanPnr);
    if (!pnrRes || !pnrRes.trainNumber) return null;

    const trainNo = String(pnrRes.trainNumber).trim();
    const { status, coach, berth, quota } = parseStatusAndCoach(pnrRes.passengers);
    const localInfo = resolveTrainInfo(trainNo);

    const fromCode = pnrRes.from?.code || localInfo?.from.code || "";
    const toCode = pnrRes.to?.code || localInfo?.to.code || "";

    // Optionally enrich with live train status
    let liveData: NormalizedJourneyData["live"] = null;
    try {
      const liveRes = await irctcClient.live.getStatus(trainNo);
      if (liveRes && Array.isArray(liveRes.stops) && liveRes.stops.length > 0) {
        liveData = mapLiveRunningToLiveData(liveRes, trainNo);
      }
    } catch {
      // Live status optional for PNR
    }

    const parsedDistance = localInfo?.totalDistance
      ? parseInt(String(localInfo.totalDistance).replace(/\D/g, ""), 10) || undefined
      : undefined;

    return {
      pnr: cleanPnr,
      train: {
        number: trainNo,
        name: pnrRes.trainName || localInfo?.trainName || `Train ${trainNo}`,
        type: localInfo?.trainType || "Express",
      },
      journey: {
        date: pnrRes.journeyDate || "",
        source: localInfo?.from.name || fromCode,
        sourceCode: fromCode,
        destination: localInfo?.to.name || toCode,
        destinationCode: toCode,
        boardingPoint: localInfo?.from.name || fromCode,
        boardingPointCode: fromCode,
        class: pnrRes.class || "3A",
        quota,
        chartStatus: pnrRes.chartStatus || "Chart Status Available",
        distance: parsedDistance,
      },
      passenger: {
        coach,
        seat: berth,
        berthType: berth ? `Berth ${berth}` : "",
        status,
        bookingStatus: pnrRes.passengers?.[0]?.bookingStatus,
        passengersList: [],
      },
      live: liveData,
    };
  } catch {
    return null;
  }
}

export async function fetchLiveTrainWithIrctcApi(
  trainNumber: string,
  dateParam?: string
): Promise<NormalizedJourneyData | null> {
  try {
    const options =
      dateParam && dateParam !== "today" && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
        ? { date: dateParam }
        : undefined;

    let liveRes: LiveRunningStatus | null = null;
    try {
      liveRes = await irctcClient.live.getStatus(trainNumber, options);
    } catch {
      liveRes = null;
    }

    if (liveRes && Array.isArray(liveRes.stops) && liveRes.stops.length > 0) {
      const firstStop: any = liveRes.stops[0];
      const lastStop: any = liveRes.stops[liveRes.stops.length - 1];
      const mappedLive = mapLiveRunningToLiveData(liveRes, trainNumber);
      return {
        train: {
          number: String(liveRes.trainNumber || trainNumber),
          name: liveRes.trainName || `Train ${trainNumber}`,
          type: "Express",
        },
        journey: {
          date: liveRes.startDate || dateParam || "today",
          source: firstStop?.stationName || "",
          sourceCode: firstStop?.stationCode || firstStop?.stationName || "",
          destination: lastStop?.stationName || "",
          destinationCode: lastStop?.stationCode || lastStop?.stationName || "",
          boardingPoint: firstStop?.stationName || "",
          boardingPointCode: firstStop?.stationCode || firstStop?.stationName || "",
          class: "3A",
          quota: "GN",
          chartStatus: "Live Status",
          distance: mappedLive.totalDistance,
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

    // Fallback to full train schedule via IrctcApi if live running is unavailable
    let schedule: TrainSchedule | null = null;
    try {
      schedule = await irctcClient.trains.getSchedule(trainNumber);
    } catch {
      schedule = null;
    }

    if (schedule && Array.isArray(schedule.stations) && schedule.stations.length > 0) {
      const firstSt = schedule.stations[0];
      const lastSt = schedule.stations[schedule.stations.length - 1];
      const stations: NormalizedStation[] = schedule.stations.map((st) => ({
        code: st.code,
        name: st.name,
        platform: st.platform || "1",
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
          source: firstSt?.name || schedule.originStation,
          sourceCode: firstSt?.code || schedule.originStation,
          destination: lastSt?.name || schedule.destStation,
          destinationCode: lastSt?.code || schedule.destStation,
          boardingPoint: firstSt?.name || schedule.originStation,
          boardingPointCode: firstSt?.code || schedule.originStation,
          class: schedule.classes?.[0] || "3A",
          quota: "GN",
          chartStatus: "Schedule Loaded",
          distance: schedule.totalDistance,
        },
        passenger: {
          coach: "",
          seat: "",
          berthType: "",
          status: "SCHEDULED",
          passengersList: [],
        },
        live: {
          statusNote: "Scheduled Route",
          currentStation: firstSt?.name || schedule.originStation,
          currentStationCode: firstSt?.code || schedule.originStation,
          delay: 0,
          statusText: "Scheduled Route",
          progress: 0,
          stations,
          journeyState: "upcoming",
          lastUpdated: "Just now",
        },
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function searchTrainsWithIrctcApi(
  query: string
): Promise<Array<{ trainNo: string; trainName: string; route: string }>> {
  try {
    if (/^\d{4,5}$/.test(query)) {
      const sched = await irctcClient.trains.getSchedule(query);
      if (sched && sched.trainNo) {
        const first = sched.stations?.[0];
        const last = sched.stations?.[sched.stations.length - 1];
        const fromStr = first ? `${first.name} (${first.code})` : sched.originStation;
        const toStr = last ? `${last.name} (${last.code})` : sched.destStation;
        return [
          {
            trainNo: String(sched.trainNo),
            trainName: sched.trainName,
            route: `${fromStr} ⇄ ${toStr}`,
          },
        ];
      }
    } else {
      const list = await irctcClient.trains.searchByName(query);
      if (Array.isArray(list) && list.length > 0) {
        return list.slice(0, 10).map((t: any) => ({
          trainNo: String(t.trainNo || t.trainNumber || t.number || ""),
          trainName: String(t.trainName || t.name || ""),
          route: `${t.fromStation || t.originStation || ""} ⇄ ${t.toStation || t.destStation || ""}`.trim(),
        })).filter((t) => t.trainNo && t.trainName);
      }
    }
    return [];
  } catch {
    return [];
  }
}
