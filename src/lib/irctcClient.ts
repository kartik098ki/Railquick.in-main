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

    return {
      code: stCode,
      name: stName || stCode,
      platform: st.platform || "1",
      distanceKm:
        typeof st.distanceKm === "number"
          ? Math.round(st.distanceKm)
          : typeof matchedSched?.distanceKm === "number"
          ? Math.round(matchedSched.distanceKm)
          : undefined,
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

  const currentStop =
    activeIdx >= 0 && activeIdx < stops.length ? stops[activeIdx] : stops[0];
  const prevStop =
    activeIdx > 0 ? stops[activeIdx - 1] : activeIdx === 0 ? stops[0] : undefined;
  const nextStop =
    activeIdx + 1 >= 0 && activeIdx + 1 < stops.length
      ? stops[activeIdx + 1]
      : undefined;

  const currentNorm = stations[activeIdx >= 0 ? activeIdx : 0];
  const prevNorm = activeIdx > 0 ? stations[activeIdx - 1] : stations[0];
  const nextNorm =
    activeIdx + 1 >= 0 && activeIdx + 1 < stations.length
      ? stations[activeIdx + 1]
      : undefined;

  const lastStop = stops[stops.length - 1];
  const totalDist =
    typeof (live as any).totalDistanceKm === "number" && (live as any).totalDistanceKm > 0
      ? Math.round((live as any).totalDistanceKm)
      : typeof schedule?.totalDistance === "number" && schedule.totalDistance > 0
      ? Math.round(schedule.totalDistance)
      : typeof lastStop?.distanceKm === "number" && lastStop.distanceKm > 0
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

  const delayMins = Number(
    (live as any).currentDelayMin ??
      (live as any).delayMinutes ??
      currentStop?.delayMin ??
      0
  );
  const rawLocStatus = String(live.locationStatus || "").trim();
  const rawCurrLoc = String(live.currentLocation || "").trim();
  const statusText =
    rawLocStatus && rawCurrLoc
      ? `${rawLocStatus.charAt(0).toUpperCase() + rawLocStatus.slice(1)} ${rawCurrLoc}`
      : rawLocStatus ||
        (live as any).currentDelayStr ||
        (delayMins > 0 ? `Delayed by ${delayMins} min` : "Running On Time");

  const formatStopLabel = (s: NormalizedStation | undefined) =>
    s ? (s.code ? `${s.name} (${s.code})` : s.name) : undefined;

  return {
    statusNote: statusText,
    currentStation: rawCurrLoc || currentNorm?.name || "In Transit",
    currentStationCode: currentNorm?.code || currentStop?.stationCode || "",
    previousStation: prevStop ? formatStopLabel(prevNorm) : undefined,
    previousStationCode: prevNorm?.code,
    nextStation: nextStop ? formatStopLabel(nextNorm) : undefined,
    nextStationCode: nextNorm?.code,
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
    const pnrRes = await irctcClient.pnr.check(cleanPnr);
    if (!pnrRes || !pnrRes.trainNumber) {
      return { data: null, notFound: true, errorMessage: "PNR not found." };
    }

    const trainNo = String(pnrRes.trainNumber).trim();
    const { status, coach, berth, quota } = parseStatusAndCoach(pnrRes.passengers);
    const localInfo = resolveTrainInfo(trainNo);

    // Fetch schedule & live status in parallel using the same API key
    const [liveTrainData, scheduleRes] = await Promise.all([
      fetchLiveTrainWithIrctcApi(trainNo).catch(() => null),
      irctcClient.trains.getSchedule(trainNo).catch(() => null),
    ]);

    const fromCode =
      pnrRes.from?.code ||
      (scheduleRes as any)?.originCode ||
      scheduleRes?.originStation ||
      localInfo?.from.code ||
      "";
    const toCode =
      pnrRes.to?.code ||
      (scheduleRes as any)?.destinationCode ||
      scheduleRes?.destStation ||
      localInfo?.to.code ||
      "";

    const firstSched = scheduleRes?.stations?.[0];
    const lastSched = scheduleRes?.stations?.[scheduleRes.stations.length - 1];

    const passengersList = Array.isArray(pnrRes.passengers)
      ? pnrRes.passengers.map((p, idx) => ({
          number: idx + 1,
          coach: p.coach || coach || "-",
          seat: p.berth || berth || "-",
          berthType: p.berth ? `Berth ${p.berth}` : undefined,
          status: p.currentStatus || p.bookingStatus || status,
          bookingStatus: p.bookingStatus,
        }))
      : [];

    const runningDaysStr = Array.isArray(scheduleRes?.runningDays)
      ? scheduleRes.runningDays.join(", ")
      : localInfo?.runningDays;

    return {
      data: {
        pnr: cleanPnr,
        train: {
          number: trainNo,
          name:
            pnrRes.trainName ||
            scheduleRes?.trainName ||
            localInfo?.trainName ||
            `Train ${trainNo}`,
          type: scheduleRes?.trainType || localInfo?.trainType || "Express",
        },
        journey: {
          date: pnrRes.journeyDate || "",
          source: (pnrRes.from as any)?.name || firstSched?.name || localInfo?.from.name || fromCode,
          sourceCode: fromCode,
          destination: (pnrRes.to as any)?.name || lastSched?.name || localInfo?.to.name || toCode,
          destinationCode: toCode,
          boardingPoint: (pnrRes.from as any)?.name || firstSched?.name || localInfo?.from.name || fromCode,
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
    const options =
      dateParam && dateParam !== "today" && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
        ? { date: dateParam }
        : undefined;

    const [liveOutcome, scheduleOutcome] = await Promise.allSettled([
      irctcClient.live.getStatus(trainNumber, options),
      irctcClient.trains.getSchedule(trainNumber),
    ]);

    const liveRes: LiveRunningStatus | null =
      liveOutcome.status === "fulfilled" ? liveOutcome.value : null;
    const schedule: TrainSchedule | null =
      scheduleOutcome.status === "fulfilled" ? scheduleOutcome.value : null;

    const runningDaysStr = Array.isArray(schedule?.runningDays)
      ? schedule.runningDays.join(", ")
      : undefined;

    if (liveRes && Array.isArray(liveRes.stops) && liveRes.stops.length > 0) {
      const firstStop: any = liveRes.stops[0];
      const lastStop: any = liveRes.stops[liveRes.stops.length - 1];
      const firstSched = schedule?.stations?.[0];
      const lastSched = schedule?.stations?.[schedule.stations.length - 1];
      const mappedLive = mapLiveRunningToLiveData(liveRes, trainNumber, schedule);

      return {
        train: {
          number: String(liveRes.trainNumber || schedule?.trainNo || trainNumber),
          name: schedule?.trainName || liveRes.trainName || `Train ${trainNumber}`,
          type: schedule?.trainType || "Express",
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
        platform: st.platform || "1",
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
        live: {
          statusNote: "Scheduled Route",
          currentStation: firstSt?.name || schedule.originStation,
          currentStationCode: firstSt?.code || (schedule as any).originCode || "",
          delay: 0,
          statusText: "Scheduled Route",
          progress: 0,
          totalDistance: schedule.totalDistance,
          stations,
          journeyState: "upcoming",
          lastUpdated: "Live Schedule",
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
        return list.slice(0, 12).map((t: any) => {
          const from = String(t.from || t.fromStation || t.originStation || "").trim();
          const to = String(t.to || t.toStation || t.destStation || "").trim();
          return {
            trainNo: String(t.trainNo || t.trainNumber || t.number || "").trim(),
            trainName: String(t.trainName || t.name || "").trim(),
            route: from && to ? `${from} ⇄ ${to}` : "Indian Railways Express",
          };
        }).filter((t) => t.trainNo && t.trainName);
      }
    }
    return [];
  } catch {
    return [];
  }
}
