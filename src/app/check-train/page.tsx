"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TrainLocation from "@/components/train/TrainLocation";
import TrainProgress from "@/components/train/TrainProgress";
import StationTimeline from "@/components/train/StationTimeline";
import TrainAlertModal from "@/components/railquick/TrainAlertModal";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import { isRailQuickAvailable } from "@/lib/railquickAvailability";
import { NormalizedJourneyData, NormalizedStation } from "@/lib/railkitNormalizer";
import { resolveTrainInfo } from "@/lib/trainDatabase";
import {
  isValidTrainSearchQuery,
  searchTrainsOptimized,
  getCachedTrainSuggestions,
  type TrainSuggestion,
} from "@/lib/trainSearchCache";
import { getNtesRunningDateOptions } from "@/lib/ntesDates";
import {
  Train,
  Clock,
  MapPin,
  Calendar,
  CalendarX,
  Search,
  ArrowRight,
  ArrowLeft,
  RotateCw,
  Share2,
  Check,
  Copy,
  MessageCircle,
  MessageSquare,
  Mail,
  Send,
  AlertCircle,
  Loader2,
  ChevronRight,
  X,
  Bell,
  CheckCircle2,
  Zap,
} from "lucide-react";

function parseJourneyDate(dateParam: string): Date {
  const now = new Date();
  if (!dateParam || dateParam === "today") return now;
  if (dateParam === "yesterday") return new Date(now.getTime() - 86400000);
  if (dateParam === "tomorrow") return new Date(now.getTime() + 86400000);

  if (dateParam.includes("-")) {
    const parts = dateParam.split("-");
    if (parts[0].length === 4) {
      return new Date(`${dateParam}T00:00:00`);
    } else if (parts.length === 3) {
      const [d, m, y] = parts;
      return new Date(Number(y), Number(m) - 1, Number(d));
    }
  }
  return now;
}

function checkTrainOperationOnDate(
  trainNo: string,
  dateParam: string,
  liveRunningDays?: string
) {
  const trainInfo = resolveTrainInfo(trainNo);
  const runningDays = liveRunningDays || trainInfo?.runningDays || "All 7 Days";
  const dateObj = parseJourneyDate(dateParam);

  const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const weekdayShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayIdx = dateObj.getDay();
  const currentWeekday = weekdayNames[dayIdx];
  const currentShort = weekdayShort[dayIdx];

  const lowerDays = runningDays.toLowerCase();
  let operates = true;

  if (lowerDays.includes("all 7 days") || lowerDays.includes("daily")) {
    operates = true;
  } else if (lowerDays.startsWith("except ")) {
    const exceptDay = lowerDays.replace("except ", "").trim();
    operates = !currentWeekday.toLowerCase().startsWith(exceptDay);
  } else {
    const allowed = runningDays.split(",").map((s) => s.trim().slice(0, 3).toLowerCase());
    operates = allowed.some((d) => currentShort.toLowerCase().startsWith(d));
  }

  // Find next 3 running dates from now
  const upcomingRuns: Array<{ label: string; dateParam: string; formatted: string }> = [];
  const baseNow = new Date();
  for (let offset = 0; offset <= 7; offset++) {
    const candidate = new Date(baseNow.getTime() + offset * 86400000);
    const candDayIdx = candidate.getDay();
    const candWeekday = weekdayNames[candDayIdx];
    const candShort = weekdayShort[candDayIdx];

    let candRuns = true;
    if (lowerDays.includes("all 7 days") || lowerDays.includes("daily")) {
      candRuns = true;
    } else if (lowerDays.startsWith("except ")) {
      const exceptDay = lowerDays.replace("except ", "").trim();
      candRuns = !candWeekday.toLowerCase().startsWith(exceptDay);
    } else {
      const allowed = runningDays.split(",").map((s) => s.trim().slice(0, 3).toLowerCase());
      candRuns = allowed.some((d) => candShort.toLowerCase().startsWith(d));
    }

    if (candRuns) {
      const dd = String(candidate.getDate()).padStart(2, "0");
      const mm = String(candidate.getMonth() + 1).padStart(2, "0");
      const yyyy = candidate.getFullYear();
      const dateParamVal = offset === 0 ? "today" : offset === 1 ? "tomorrow" : `${dd}-${mm}-${yyyy}`;
      const label = offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : candShort;
      const formatted = candidate.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      upcomingRuns.push({ label, dateParam: dateParamVal, formatted });
      if (upcomingRuns.length >= 3) break;
    }
  }

  const allDaysList = [
    { short: "Mon", full: "Monday" },
    { short: "Tue", full: "Tuesday" },
    { short: "Wed", full: "Wednesday" },
    { short: "Thu", full: "Thursday" },
    { short: "Fri", full: "Friday" },
    { short: "Sat", full: "Saturday" },
    { short: "Sun", full: "Sunday" },
  ].map((d) => {
    let dayRuns = true;
    if (lowerDays.includes("all 7 days") || lowerDays.includes("daily")) {
      dayRuns = true;
    } else if (lowerDays.startsWith("except ")) {
      const exceptDay = lowerDays.replace("except ", "").trim();
      dayRuns = !d.full.toLowerCase().startsWith(exceptDay);
    } else {
      const allowed = runningDays.split(",").map((s) => s.trim().slice(0, 3).toLowerCase());
      dayRuns = allowed.some((item) => d.short.toLowerCase().startsWith(item));
    }
    return { ...d, runs: dayRuns };
  });

  return {
    operates,
    runningDays,
    weekdayName: currentWeekday,
    weekdayShort: currentShort,
    formattedDate: dateObj.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      weekday: "short",
    }),
    trainInfo,
    upcomingRuns,
    allDaysList,
  };
}

function CheckTrainContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const hasExplicitTrain = Boolean(searchParams.get("train") || searchParams.get("trainNumber"));
  const trainParam = searchParams.get("train") || searchParams.get("trainNumber") || "";
  const dateParam = searchParams.get("date") || "today";
  const [showSearchPanel, setShowSearchPanel] = useState(!hasExplicitTrain);

  // Unified single input for both Train Number and Train Name
  const [searchInput, setSearchInput] = useState(trainParam);
  const [hasUserTyped, setHasUserTyped] = useState(false);
  const [selectedDate, setSelectedDate] = useState(dateParam);
  const [selectedTrainMeta, setSelectedTrainMeta] = useState<TrainSuggestion | null>(null);
  const [selectedRunningDays, setSelectedRunningDays] = useState<string[] | undefined>(undefined);
  const [suggestions, setSuggestions] = useState<TrainSuggestion[]>([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);

  const [data, setData] = useState<NormalizedJourneyData | null>(null);
  const [loading, setLoading] = useState(hasExplicitTrain);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [showRunningPreview, setShowRunningPreview] = useState(false);
  const [secondsSinceUpdate, setSecondsSinceUpdate] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showShareSheetModal, setShowShareSheetModal] = useState(false);
  const [editableShareText, setEditableShareText] = useState("");
  const liveResultRef = useRef<HTMLDivElement>(null);

  const buildShareDetails = React.useCallback((journeyData: NormalizedJourneyData) => {
    const shareUrl = `https://www.railquick.in/check-train?train=${encodeURIComponent(journeyData.train.number)}`;
    const stations = journeyData.live?.stations || [];
    const nextStop = stations.find(
      (s) =>
        (journeyData.live?.nextStationCode && s.code?.toUpperCase() === journeyData.live.nextStationCode.toUpperCase()) ||
        (journeyData.live?.nextStation && s.name?.toLowerCase() === journeyData.live.nextStation.toLowerCase())
    );
    const currentStop = stations.find(
      (s) =>
        s.state === "current" ||
        (journeyData.live?.currentStationCode && s.code?.toUpperCase() === journeyData.live.currentStationCode.toUpperCase())
    );
    const destStop =
      stations.find(
        (s) => journeyData.journey.destinationCode && s.code?.toUpperCase() === journeyData.journey.destinationCode.toUpperCase()
      ) || (stations.length > 0 ? stations[stations.length - 1] : undefined);

    const currentPf = currentStop?.platform;
    const nextPlatform = nextStop?.platform;
    const nextEta = nextStop?.actualArrival || nextStop?.scheduledArrival;
    const destEta = destStop?.actualArrival || destStop?.scheduledArrival;

    const lines = [
      `🚆 *Train #${journeyData.train.number} · ${journeyData.train.name}*`,
      `📍 *Route:* ${journeyData.journey.source} (${journeyData.journey.sourceCode}) → ${journeyData.journey.destination} (${journeyData.journey.destinationCode})`,
    ];

    if (journeyData.live) {
      const currentDesc =
        journeyData.live.currentStation ||
        (journeyData.live.previousStation ? `Departed ${journeyData.live.previousStation}` : "");
      if (currentDesc) {
        lines.push(
          `📡 *Current Location:* ${currentDesc}${currentPf ? ` · Platform ${currentPf}` : ""}${
            journeyData.live.statusText ? ` (${journeyData.live.statusText})` : ""
          }`
        );
      }
      if (journeyData.live.nextStation) {
        lines.push(
          `🚉 *Next Halt:* ${journeyData.live.nextStation}${nextEta ? ` · ${nextEta}` : ""}${
            nextPlatform ? ` · Platform ${nextPlatform}` : ""
          }`
        );
      }
    }

    lines.push(
      destEta
        ? `🏁 *Destination ETA:* ${journeyData.journey.destination} (${journeyData.journey.destinationCode}) at ${destEta}`
        : `🏁 *Destination:* ${journeyData.journey.destination} (${journeyData.journey.destinationCode})`
    );
    lines.push("", `Check live train or order essentials:`, `https://www.railquick.in`);

    const text = lines.join("\n");
    return { text, url: shareUrl, fullText: text };
  }, []);

  const handleOneClickShare = async () => {
    if (!data) return;
    const { text, url, fullText } = buildShareDetails(data);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `Train #${data.train.number} ${data.train.name} Status`,
          text,
          url,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") {
          return;
        }
        try {
          await navigator.share({
            title: `Train #${data.train.number} ${data.train.name} Status`,
            text: fullText,
          });
          return;
        } catch (fallbackErr: any) {
          if (fallbackErr?.name === "AbortError") {
            return;
          }
        }
      }
    }

    // Fallback when browser (e.g. desktop Chrome) lacks native Web Share Sheet:
    // open sleek editable Share Sheet popup with direct WhatsApp, SMS, Telegram, Email & Copy actions.
    setEditableShareText(fullText);
    setCopiedShare(false);
    setShowShareSheetModal(true);
  };

  const ntesDates = React.useMemo(
    () => getNtesRunningDateOptions(selectedRunningDays, 4),
    [selectedRunningDays]
  );

  // Keep selectedDate aligned with real NTES running dates whenever train schedule updates
  useEffect(() => {
    if (ntesDates.length > 0 && !ntesDates.some((d) => d.id === selectedDate)) {
      const todayMatch = ntesDates.find((d) => d.isToday);
      setSelectedDate(todayMatch ? todayMatch.id : ntesDates[0].id);
    }
  }, [ntesDates, selectedDate]);

  // Fetch train telemetry (with client sessionStorage cache to avoid duplicate API calls on re-renders)
  const fetchTelemetry = async (trainNo: string, date: string, forceRefresh = false) => {
    setLoading(true);
    setErrorMessage(null);

    const sessionKey = `rq_train_live_v2:${trainNo.toLowerCase()}:${(date || "today").toLowerCase()}`;
    if (typeof window !== "undefined") {
      try {
        const cachedRaw = window.sessionStorage.getItem(sessionKey);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          const ageMs = Date.now() - (parsed?.timestamp || 0);
          if (parsed?.data && ((!forceRefresh && ageMs < 45_000) || (forceRefresh && ageMs < 20_000))) {
            setData(parsed.data);
            setSecondsSinceUpdate(Math.floor(ageMs / 1000));
            setErrorMessage(null);
            setLoading(false);
            return;
          }
        }
      } catch {}
    }

    try {
      const endpoint = `/api/railkit/train?trainNumber=${encodeURIComponent(trainNo)}&date=${encodeURIComponent(date)}${forceRefresh ? "&refresh=true" : ""}`;
      const res = await fetch(endpoint);
      const json = await res.json();

      if (json.success && json.data) {
        setData(json.data);
        const ageSecs = typeof json.ageSeconds === "number" ? json.ageSeconds : 0;
        setSecondsSinceUpdate(ageSecs);
        setErrorMessage(null);

        if (typeof window !== "undefined") {
          try {
            window.sessionStorage.setItem(
              sessionKey,
              JSON.stringify({
                data: json.data,
                timestamp: Date.now() - ageSecs * 1000,
              })
            );
          } catch {}
        }
      } else {
        setErrorMessage(
          json.error || `Live location isn't available for Train ${trainNo} right now. Please check the train number.`
        );
        setData(null);
      }
    } catch {
      setErrorMessage("Live location isn't available for this journey right now.");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearchInput(trainParam);
    setSelectedDate(dateParam);
    setHasUserTyped(false);
    setSuggestions([]);
    if (trainParam) {
      setShowSearchPanel(false);
      fetchTelemetry(trainParam, dateParam, false);
    } else {
      setShowSearchPanel(true);
      setLoading(false);
      setData(null);
      setErrorMessage(null);
    }
  }, [trainParam, dateParam]);

  // Auto-scroll smoothly to live tracking card whenever train telemetry arrives
  useEffect(() => {
    if (!loading && data && liveResultRef.current) {
      setTimeout(() => {
        liveResultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  }, [loading, data?.train?.number]);

  // Section 29: Auto-refresh live train API every 60 seconds ONLY while browser tab is visible
  useEffect(() => {
    if (!trainParam) return;

    const tick = setInterval(() => {
      setSecondsSinceUpdate((prev) => prev + 1);
    }, 1000);

    const refresh = setInterval(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      try {
        const endpoint = `/api/railkit/train?trainNumber=${encodeURIComponent(trainParam)}&date=${encodeURIComponent(selectedDate)}`;
        const res = await fetch(endpoint);
        const json = await res.json();
        if (json.success && json.data?.live) {
          setData((prev) => (prev ? { ...prev, live: json.data.live } : json.data));
          setSecondsSinceUpdate(typeof json.ageSeconds === "number" ? json.ageSeconds : 0);
        }
      } catch {
        // Silently preserve current telemetry
      }
    }, 60000);

    return () => {
      clearInterval(tick);
      clearInterval(refresh);
    };
  }, [trainParam, selectedDate]);

  // Live autocomplete for both Train Numbers (3+ digits) and Train Names (3+ chars)
  useEffect(() => {
    if (!hasUserTyped) {
      setIsSearchingSuggestions(false);
      return;
    }

    const trimmed = searchInput.trim();

    if (!isValidTrainSearchQuery(trimmed)) {
      setSuggestions([]);
      setIsSearchingSuggestions(false);
      return;
    }

    const cached = getCachedTrainSuggestions(trimmed);
    if (cached !== null) {
      setSuggestions(cached);
      if (/^\d{5}$/.test(trimmed) && cached[0]?.runningDays) {
        setSelectedRunningDays(cached[0].runningDays);
        setSelectedTrainMeta(cached[0]);
      }
      setIsSearchingSuggestions(false);
      return;
    }

    const isNumeric = /^\d+$/.test(trimmed);
    const settleDelayMs = isNumeric ? 180 : 280;
    const controller = new AbortController();

    const t = setTimeout(async () => {
      setIsSearchingSuggestions(true);
      try {
        const results = await searchTrainsOptimized(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestions(results);
          if (/^\d{5}$/.test(trimmed) && results[0]?.runningDays) {
            setSelectedRunningDays(results[0].runningDays);
            setSelectedTrainMeta(results[0]);
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingSuggestions(false);
        }
      }
    }, settleDelayMs);

    return () => {
      clearTimeout(t);
      controller.abort();
      setIsSearchingSuggestions(false);
    };
  }, [searchInput, hasUserTyped]);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = (selectedTrainMeta?.trainNo || searchInput).trim();
    if (!clean) {
      setErrorMessage("Please enter a 5-digit train number or choose a train name to track.");
      return;
    }

    setHasUserTyped(false);
    setIsSearchingSuggestions(false);

    // If numeric (4 or 5 digits)
    if (/^\d{4,5}$/.test(clean)) {
      setSuggestions([]);
      if (clean === trainParam && selectedDate === dateParam) {
        fetchTelemetry(clean, selectedDate);
      } else {
        router.push(`/check-train?train=${clean}&date=${encodeURIComponent(selectedDate)}`);
      }
      return;
    }

    // If suggestions currently loaded, take top match
    if (suggestions.length > 0) {
      const selected = suggestions[0];
      setSuggestions([]);
      setSearchInput(selected.trainNo);
      setSelectedTrainMeta(selected);
      if (selected.runningDays) setSelectedRunningDays(selected.runningDays);
      if (selected.trainNo === trainParam && selectedDate === dateParam) {
        fetchTelemetry(selected.trainNo, selectedDate);
      } else {
        router.push(`/check-train?train=${selected.trainNo}&date=${encodeURIComponent(selectedDate)}`);
      }
      return;
    }

    // Live search resolution before fallback error
    try {
      setIsSearchingSuggestions(true);
      const trains = await searchTrainsOptimized(clean, undefined, true);
      if (trains.length > 0) {
        const top = trains[0];
        setSuggestions([]);
        setSearchInput(top.trainNo);
        setSelectedTrainMeta(top);
        if (top.runningDays) setSelectedRunningDays(top.runningDays);
        if (top.trainNo === trainParam && selectedDate === dateParam) {
          fetchTelemetry(top.trainNo, selectedDate);
        } else {
          router.push(`/check-train?train=${top.trainNo}&date=${encodeURIComponent(selectedDate)}`);
        }
        return;
      }
    } catch {
      // Fall through to error message
    } finally {
      setIsSearchingSuggestions(false);
    }

    setErrorMessage(`Could not find train "${clean}". Try entering the 5-digit train number or a fuller name (e.g. Kerala Express).`);
  };

  const handleSelectTrainSuggestion = async (item: TrainSuggestion) => {
    setHasUserTyped(false);
    setSearchInput(item.trainNo);
    setSelectedTrainMeta(item);
    setSuggestions([]);
    if (item.runningDays && item.runningDays.length > 0) {
      setSelectedRunningDays(item.runningDays);
    } else {
      // Hydrate exact runningDays silently via cached schedule lookup for NTES valid dates
      searchTrainsOptimized(item.trainNo, undefined, true)
        .then((res) => {
          const match = res.find((r) => r.trainNo === item.trainNo) || res[0];
          if (match?.runningDays && match.runningDays.length > 0) {
            setSelectedRunningDays(match.runningDays);
            setSelectedTrainMeta(match);
          }
        })
        .catch(() => {});
    }
  };

  const handleSelectDate = (dateVal: string) => {
    setSelectedDate(dateVal);
    const targetTrainNo =
      selectedTrainMeta?.trainNo ||
      (/^\d{4,5}$/.test(searchInput.trim()) ? searchInput.trim() : "") ||
      (suggestions.length > 0 ? suggestions[0].trainNo : "") ||
      trainParam;

    if (targetTrainNo && /^\d{4,5}$/.test(targetTrainNo)) {
      setHasUserTyped(false);
      setSuggestions([]);
      if (targetTrainNo === trainParam && dateVal === dateParam) {
        fetchTelemetry(targetTrainNo, dateVal);
      } else {
        router.push(`/check-train?train=${targetTrainNo}&date=${encodeURIComponent(dateVal)}`);
      }
    }
  };

  const scheduleStatus = trainParam
    ? checkTrainOperationOnDate(trainParam, selectedDate, data?.journey?.runningDays)
    : null;
  const isNotRunningOnDate = Boolean(
    scheduleStatus &&
      (!scheduleStatus.operates ||
        data?.live?.journeyState === "not_running" ||
        (errorMessage !== null &&
          (errorMessage.toLowerCase().includes("not running") ||
            errorMessage.toLowerCase().includes("not scheduled") ||
            errorMessage.toLowerCase().includes("does not run"))))
  );

  const trainNumber = data?.train?.number || scheduleStatus?.trainInfo.trainNo || trainParam;
  const trainName = data?.train?.name || scheduleStatus?.trainInfo.trainName || "";
  const trainType = data?.train?.type || scheduleStatus?.trainInfo.trainType || "Superfast Express";
  const sourceName = data?.journey?.source || scheduleStatus?.trainInfo.from.name || "";
  const sourceCode = data?.journey?.sourceCode || scheduleStatus?.trainInfo.from.code || "";
  const destinationName = data?.journey?.destination || scheduleStatus?.trainInfo.to.name || "";
  const destinationCode = data?.journey?.destinationCode || scheduleStatus?.trainInfo.to.code || "";

  const scheduledStations: NormalizedStation[] =
    data?.live?.stations && data.live.stations.length > 0
      ? data.live.stations.map((s) => ({
          ...s,
          state: "upcoming" as const,
          delayText: "Scheduled",
          delayMinutes: 0,
        }))
      : ((scheduleStatus?.trainInfo.stops as any[]) || []).map((st: any) => ({
          code: st.code,
          name: st.name,
          platform: st.platform || "1",
          scheduledArrival: st.arr && st.arr !== "--" ? st.arr : undefined,
          actualArrival: st.arr && st.arr !== "--" ? st.arr : undefined,
          scheduledDeparture: st.dep && st.dep !== "--" ? st.dep : undefined,
          actualDeparture: st.dep && st.dep !== "--" ? st.dep : undefined,
          delayText: "Scheduled",
          delayMinutes: 0,
          state: "upcoming" as const,
          deliveryAvailable: isRailQuickAvailable(trainNumber, st.code),
        }));

  const deliveryAvailable = data
    ? isRailQuickAvailable(
        data.train.number,
        data.live?.currentStationCode || data.journey.destinationCode
      )
    : false;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* ─── SEARCH FORM (Shown Only on Empty /Search Toggle) ─── */}
      {(!hasExplicitTrain || showSearchPanel) && (
      <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-emerald-200/80 shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
          <div>
            <div className="flex flex-col items-start gap-2 mb-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-[#15803d] border border-emerald-200 text-[11px] font-black">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                Live Running Status
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/90 text-[10.5px] sm:text-xs font-semibold text-slate-600 whitespace-nowrap max-w-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] shrink-0" />
                <span className="whitespace-nowrap">
                  <strong className="font-black text-slate-900">1,20,000+ users</strong> checked PNR, availability &amp; live train
                </span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Check Live Train Status
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              See current station location, delay updates, and upcoming platform halts.
            </p>
          </div>

          <Link
            href="/pnr"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl border border-blue-200 transition-colors shrink-0"
          >
            <span>Check PNR Status</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Single Unified Search Box -> Progressive Reveal of NTES Running Dates -> Track Train Button Below Date */}
        <form onSubmit={handleSearchSubmit} className="relative space-y-4">
          <div className="relative">
            <Search className="w-5 h-5 text-emerald-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                const nextVal = e.target.value;
                setHasUserTyped(true);
                setSearchInput(nextVal);
                if (selectedTrainMeta && nextVal.trim() !== selectedTrainMeta.trainNo) {
                  setSelectedTrainMeta(null);
                  setSelectedRunningDays(undefined);
                }
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Train No. or Name (e.g. 12626, Kerala)"
              aria-label="Enter Train Number or Name"
              className="w-full h-13 sm:h-14 pl-12 pr-11 rounded-2xl bg-slate-50 border border-slate-200/90 text-slate-900 font-bold text-sm sm:text-base placeholder:text-slate-400 placeholder:font-medium focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-2xs"
            />
            {isSearchingSuggestions ? (
              <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-4 top-1/2 -translate-y-1/2" />
            ) : searchInput ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchInput("");
                  setSelectedTrainMeta(null);
                  setSelectedRunningDays(undefined);
                  setSuggestions([]);
                  setHasUserTyped(false);
                }}
                className="w-6 h-6 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}

            {/* Live Autocomplete Dropdown Suggestions */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-emerald-200/90 shadow-2xl overflow-hidden z-30 max-h-64 overflow-y-auto">
                {suggestions.map((item) => (
                  <button
                    key={item.trainNo}
                    type="button"
                    onClick={() => handleSelectTrainSuggestion(item)}
                    className="w-full px-4 py-3 text-left hover:bg-[#f3fbf6] border-b border-slate-100 last:border-0 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-white bg-[#16a34a] px-2 py-0.5 rounded-md text-[11px] shrink-0">
                          {item.trainNo}
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                          {item.trainName}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                        {item.route}
                      </p>
                    </div>
                    {item.runningDays && item.runningDays.length > 0 && (
                      <span className="shrink-0 text-[10px] font-bold text-[#15803d] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {item.runningDays.length === 7 ? "Daily" : item.runningDays.join(", ")}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Train Summary Chip */}
          {selectedTrainMeta && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-emerald-50/90 border border-emerald-200 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                <span className="font-black text-slate-900 truncate">
                  #{selectedTrainMeta.trainNo} · {selectedTrainMeta.trainName}
                </span>
                <span className="hidden sm:inline text-slate-500 font-medium truncate">
                  ({selectedTrainMeta.route})
                </span>
              </div>
              {selectedRunningDays && (
                <span className="text-[10px] font-extrabold text-[#15803d] bg-white px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                  {selectedRunningDays.length === 7 ? "Runs Daily" : `Runs ${selectedRunningDays.join(", ")}`}
                </span>
              )}
            </div>
          )}

          {/* Progressive Reveal: Journey Start Date Appears ONLY After Train Entry Completes / Selects */}
          <AnimatePresence>
            {Boolean(selectedTrainMeta || /^\d{5}$/.test(searchInput.trim())) && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -6 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden pt-1"
              >
                {/* NTES-Style Genuine Running Dates Selector */}
                <div className="rounded-2xl bg-[#f4fbf6] border border-emerald-200/80 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#16a34a]" />
                      <span>Journey Start Date</span>
                    </span>
                    <span className="text-[10.5px] font-bold text-[#15803d] bg-white px-2.5 py-0.5 rounded-full border border-emerald-200">
                      {selectedRunningDays
                        ? "Scheduled Running Dates Only"
                        : "Select Train Departure Date"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {ntesDates.map((d) => {
                      const isSelected = selectedDate === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleSelectDate(d.id)}
                          className={`py-2.5 px-3 rounded-xl transition-all border flex flex-col items-start sm:items-center justify-center text-left sm:text-center cursor-pointer ${
                            isSelected
                              ? "bg-[#16a34a] text-white border-[#15803d] shadow-[0_6px_16px_rgba(22,163,74,0.25)]"
                              : "bg-white text-slate-800 hover:bg-emerald-50/70 border-emerald-200/75"
                          }`}
                        >
                          <span className="text-xs font-black tracking-tight flex items-center gap-1.5">
                            {d.isToday && (
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isSelected ? "bg-white" : "bg-[#16a34a]"
                                }`}
                              />
                            )}
                            {d.label}
                          </span>
                          <span
                            className={`text-[10.5px] font-semibold mt-0.5 ${
                              isSelected ? "text-emerald-100" : "text-slate-500"
                            }`}
                          >
                            {d.sub}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Permanent Track Train CTA Button — Visible Immediately Below Input & Beneath Journey Date When Revealed */}
          <div className="flex justify-center pt-1">
            <OpenAppPillButton
              type="submit"
              icon="train"
              label="Track Train"
              size="sm"
              className="w-auto min-w-[168px] sm:min-w-[196px]"
            />
          </div>
        </form>
      </div>
      )}

      {/* ─── LIVE TRACKING DASHBOARD RESULTS (SECTIONS 13, 14, 15) ─── */}
      {!hasExplicitTrain && !loading && !data ? (
        <div className="space-y-5">
          {/* Running Trains Card matching Homepage Serving Train Passengers card design */}
          <motion.button
            type="button"
            onClick={() => setShowRunningPreview(true)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.985 }}
            className="w-full group text-left cursor-pointer block"
          >
            <div className="relative bg-gradient-to-r from-[#effaf3] via-white to-white rounded-[18px] border border-emerald-100/90 shadow-[0_6px_22px_rgba(15,23,42,0.045)] group-hover:shadow-[0_16px_36px_rgba(22,163,74,0.14)] group-hover:border-emerald-300 transition-all duration-200 overflow-hidden flex flex-row items-center justify-between h-[112px] sm:h-[138px] lg:h-[146px] pl-6 sm:pl-8">
              <div className="relative z-10 text-left pr-3 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[19px] sm:text-[22px] lg:text-[24px] font-semibold text-[#111827] tracking-tight truncate">
                    Inside Running Trains
                  </span>
                  <ChevronRight className="w-5 h-5 text-slate-800 stroke-[2.2] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500 mt-1">
                  Delivering directly inside moving express coaches · Coming Soon
                </p>
              </div>

              <div className="relative z-0 h-full w-[42%] sm:w-[40%] shrink-0 overflow-hidden">
                <img
                  src="/images/running-train-delivery.jpg"
                  alt="RailQuick runner delivering inside a moving passenger train"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-300"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-white via-white/70 to-transparent pointer-events-none"
                />
              </div>
            </div>
          </motion.button>

          <AnimatePresence>
            {showRunningPreview && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
                onClick={() => setShowRunningPreview(false)}
              >
                <motion.div
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.96 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-white rounded-[28px] max-w-lg w-full overflow-hidden shadow-2xl border border-emerald-100 relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setShowRunningPreview(false)}
                    aria-label="Close modal"
                    className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="relative aspect-[16/10] bg-slate-900">
                    <img
                      src="/images/running-train-delivery.jpg"
                      alt="RailQuick runner handing parcel directly to passenger inside moving train coach"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="p-6 text-left">
                    <h3 className="text-xl font-black text-slate-900 mb-2">
                      Onboard Running Train Delivery
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                      Sealed water, urgent OTC relief, fast chargers &amp; travel bites handed directly down coach aisles even while your express train is in motion.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowRunningPreview(false)}
                      className="w-full h-11 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-44 bg-white rounded-3xl border border-slate-200" />
          <div className="h-32 bg-white rounded-3xl border border-slate-200" />
          <div className="h-64 bg-white rounded-3xl border border-slate-200" />
        </div>
      ) : isNotRunningOnDate && scheduleStatus ? (
        <>
          {/* Header Card: Train & Route Information */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="font-mono text-xs font-black bg-slate-900 text-white px-2.5 py-0.5 rounded-lg">
                  {trainNumber}
                </span>
                <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                  Not Operating on {scheduleStatus.weekdayShort}
                </span>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {trainType}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {trainName}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {sourceName} ({sourceCode}) ⇄ {destinationName} ({destinationCode})
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAlertModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5 text-amber-400" />
                <span>Get Departure Alert</span>
              </button>
              <button
                type="button"
                onClick={() => fetchTelemetry(trainParam, selectedDate)}
                title="Refresh Status"
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Dedicated High-Trust "Train Does Not Run on This Date" Card */}
          <div className="bg-white rounded-3xl border border-rose-200/90 shadow-sm overflow-hidden p-5 sm:p-7">
            <div className="flex items-start gap-3.5 pb-5 border-b border-rose-100">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
                <CalendarX className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[10.5px] font-black uppercase tracking-wider mb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                  Train Does Not Run on This Date
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                  Train {trainNumber} does not run on {scheduleStatus.weekdayName} ({scheduleStatus.formattedDate})
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                  According to official Indian Railways timetables, this train has no scheduled service on {scheduleStatus.weekdayName}s.
                </p>
              </div>
            </div>

            {/* 7-Day Weekly Running Calendar Breakdown */}
            <div className="mt-5">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-2.5">
                Weekly Operating Schedule:
              </span>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {scheduleStatus.allDaysList.map((day) => {
                  const isSelectedDay =
                    day.full.toLowerCase() === scheduleStatus.weekdayName.toLowerCase();
                  return (
                    <div
                      key={day.short}
                      className={`p-2 rounded-2xl text-center border transition-all ${
                        isSelectedDay
                          ? "ring-2 ring-rose-500 ring-offset-1 font-black shadow-xs"
                          : ""
                      } ${
                        day.runs
                          ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                          : "bg-rose-50/80 border-rose-200 text-rose-900"
                      }`}
                    >
                      <span className="text-[11px] sm:text-xs font-bold block">{day.short}</span>
                      <span className="text-[10.5px] sm:text-[11px] font-black mt-0.5 block">
                        {day.runs ? "Runs ✓" : "Off ✕"}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11.5px] text-slate-500 font-medium mt-2.5">
                Official Schedule:{" "}
                <span className="font-bold text-slate-800">{scheduleStatus.runningDays}</span>
              </p>
            </div>

            {/* Nearest Running Dates Quick-Select Buttons */}
            {scheduleStatus.upcomingRuns.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100">
                <span className="text-xs font-black text-slate-800 block mb-2.5">
                  Nearest Dates When Train {trainNumber} Runs (Click to View):
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {scheduleStatus.upcomingRuns.map((run) => (
                    <button
                      key={run.dateParam}
                      type="button"
                      onClick={() => handleSelectDate(run.dateParam)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer active:scale-95"
                    >
                      <Calendar className="w-3.5 h-3.5 text-emerald-200" />
                      <span>
                        Switch to {run.label} ({run.formatted})
                      </span>
                      <ArrowRight className="w-3 h-3 text-emerald-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Delivery Note for Non-Running Dates */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900">
                On-Seat Delivery Inactive for Selected Date
              </h4>
              <p className="text-xs text-slate-500 font-medium mt-0.5 leading-relaxed">
                Because Train {trainNumber} is not operating on {scheduleStatus.formattedDate}, seat delivery and live GPS telemetry are paused. Select one of the running dates above to place essentials orders.
              </p>
            </div>
          </div>

          {/* Scheduled Station Halts (Official Reference Timetable) */}
          {scheduledStations.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <div>
                  <h4 className="text-sm font-black text-slate-800">
                    Official Route Timetable (For Reference)
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Scheduled halts and arrival timings for Train {trainNumber}.
                  </p>
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl">
                  {scheduledStations.length} Stops
                </span>
              </div>
              <StationTimeline stations={scheduledStations} />
            </div>
          )}

          {/* Section 16: Get Alert Modal */}
          <TrainAlertModal
            isOpen={isAlertModalOpen}
            onClose={() => setIsAlertModalOpen(false)}
            trainNumber={trainNumber}
            trainName={trainName}
            journeyDate={scheduleStatus?.formattedDate || "Today"}
            source="train_tracking"
          />
        </>
      ) : errorMessage || !data ? (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">Live Location Unavailable</h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mb-4 font-medium">
            {errorMessage || "Live location isn't available for this journey right now."}
          </p>
          <button
            type="button"
            onClick={() => fetchTelemetry(trainParam, selectedDate)}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
          >
            Retry Telemetry
          </button>
        </div>
      ) : (
        <>
          {/* Clean Top Green Train Banner (Train Name & Number -> Route Source ⇄ Destination) */}
          <div
            id="live-train-result"
            ref={liveResultRef}
            className="scroll-mt-[144px] sm:scroll-mt-[120px] bg-gradient-to-r from-[#091a11] via-[#0f291b] to-[#133824] text-white rounded-[26px] border border-emerald-900/40 shadow-lg p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-mono font-black bg-[#16a34a] text-white px-2.5 py-0.5 rounded-lg shadow-2xs">
                  #{data.train.number}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {data.train.name}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/85 font-medium mt-0.5">
                {data.journey.source}
                {data.journey.sourceCode && data.journey.sourceCode !== data.journey.source
                  ? ` (${data.journey.sourceCode})`
                  : ""}{" "}
                ⇄ {data.journey.destination}
                {data.journey.destinationCode && data.journey.destinationCode !== data.journey.destination
                  ? ` (${data.journey.destinationCode})`
                  : ""}
              </p>
            </div>

            <div className="flex items-center gap-2.5 text-left sm:text-right">
              <div>
                <span className="text-[11px] text-emerald-200/70 font-semibold block">Live Telemetry</span>
                <span className="text-xs font-bold text-[#4ade80] flex items-center sm:justify-end gap-1">
                  <Clock className="w-3 h-3" /> Updated {secondsSinceUpdate}s ago
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (secondsSinceUpdate < 15 && data) return;
                  fetchTelemetry(trainParam, selectedDate, true);
                }}
                title="Refresh Status"
                aria-label="Refresh status"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer shrink-0"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleOneClickShare}
                title="Share live train status"
                aria-label="Share live train status"
                className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors border border-white/15 cursor-pointer shrink-0"
              >
                {copiedShare ? (
                  <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                ) : (
                  <Share2 className="w-3.5 h-3.5" />
                )}
                <span>{copiedShare ? "Copied" : "Share"}</span>
              </button>
            </div>
          </div>

          {/* Live Tracking Flow: 1. Running Progress -> 2. Departed/Next Halt Strip -> 3. Action Buttons -> 4. Timeline */}
          {data.live ? (
            <>
              {data.live?.progress !== undefined && <TrainProgress data={data} />}

              <TrainLocation data={data} />

              {/* Paired App-Style Primary Buttons Side-by-Side + Order Essentials Below */}
              <div className="space-y-2.5 pt-0.5">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2.5">
                  <Link
                    href="/pnr"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white border border-emerald-700/60 border-b-[3px] border-b-[#0f5b2c] shadow-xs text-xs sm:text-sm font-black transition-all active:translate-y-0.5"
                  >
                    <span>Check PNR</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowSearchPanel((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-900 border border-emerald-200/90 border-b-[3px] border-b-[#16a34a] shadow-xs text-xs sm:text-sm font-black transition-all active:translate-y-0.5 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5 text-[#16a34a]" />
                    <span>{showSearchPanel ? "Hide Search" : "Search Other Train"}</span>
                  </button>
                </div>
                <div className="flex justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setIsAlertModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#091a11] hover:bg-[#0f291b] text-[#4ade80] border border-emerald-700/70 border-b-[3px] border-b-[#16a34a] shadow-xs text-xs sm:text-sm font-black transition-all active:translate-y-0.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 fill-[#4ade80]" />
                    <span>Order Essentials</span>
                  </button>
                </div>
              </div>

              {data.live?.stations && data.live.stations.length > 0 && (
                <StationTimeline
                  stations={data.live.stations}
                  journeyState={data.live.journeyState}
                  livePositionKind={data.live.livePositionKind}
                  nextStation={data.live.nextStation}
                />
              )}

              {/* Bottom Trip Share Card (Directly invokes native OS Share Sheet) */}
              <div
                id="share-train-details"
                className="bg-white rounded-3xl border border-emerald-200/80 shadow-xs p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-left">
                    <div className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-[#15803d] mb-1">
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share the Details</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                      Share live train, platform &amp; next station
                    </h4>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      Opens your device&apos;s share menu so you can edit and send Train #{data.train.number} status via WhatsApp, SMS, or any app.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleOneClickShare}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-black border border-emerald-700/60 border-b-[3px] border-b-[#0f5b2c] shadow-sm transition-all active:translate-y-0.5 cursor-pointer"
                    >
                      {copiedShare ? (
                        <Check className="w-4 h-4 text-white" />
                      ) : (
                        <Share2 className="w-4 h-4" />
                      )}
                      <span>{copiedShare ? "Copied!" : "Share Details"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2.5 pt-0.5">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2.5">
                  <Link
                    href="/pnr"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white border border-emerald-700/60 border-b-[3px] border-b-[#0f5b2c] shadow-xs text-xs sm:text-sm font-black transition-all active:translate-y-0.5"
                  >
                    <span>Check PNR</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowSearchPanel((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-900 border border-emerald-200/90 border-b-[3px] border-b-[#16a34a] shadow-xs text-xs sm:text-sm font-black transition-all active:translate-y-0.5 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5 text-[#16a34a]" />
                    <span>{showSearchPanel ? "Hide Search" : "Search Other Train"}</span>
                  </button>
                </div>
                <div className="flex justify-center sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setIsAlertModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#091a11] hover:bg-[#0f291b] text-[#4ade80] border border-emerald-700/70 border-b-[3px] border-b-[#16a34a] shadow-xs text-xs sm:text-sm font-black transition-all active:translate-y-0.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 fill-[#4ade80]" />
                    <span>Order Essentials</span>
                  </button>
                </div>
              </div>
              <div className="bg-amber-50/80 rounded-3xl border border-amber-200/90 p-5 sm:p-6 text-center shadow-xs">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
                  <Clock className="w-5 h-5" />
                </div>
                <h4 className="text-sm sm:text-base font-black text-amber-950">
                  Live information unavailable for this train right now.
                </h4>
                <p className="text-xs text-amber-800/80 mt-1 max-w-md mx-auto">
                  Real-time tracking is updated once Indian Railways broadcasts live train telemetry for this date.
                </p>
              </div>
            </>
          )}

          {/* Section 16: Get Alert Modal */}
          <TrainAlertModal
            isOpen={isAlertModalOpen}
            onClose={() => setIsAlertModalOpen(false)}
            trainNumber={data.train.number}
            trainName={data.train.name}
            journeyDate={data.journey.date}
            source="train_tracking"
          />

          {/* Floating Share Sheet Modal (Opens on browsers without OS Web Share Sheet) */}
          <AnimatePresence>
            {showShareSheetModal && (
              <div
                id="railquick-share-sheet"
                className="fixed inset-0 z-[210] flex items-end sm:items-center justify-center p-0 sm:p-4"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowShareSheetModal(false)}
                  className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
                />

                <motion.div
                  initial={{ y: 40, opacity: 0, scale: 0.97 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 40, opacity: 0, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="relative z-10 w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] border border-emerald-200/80 shadow-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-[#15803d]">
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share Live Status</span>
                      </span>
                      <h3 className="text-lg font-black text-slate-900 mt-0.5">
                        Train #{data.train.number} · {data.train.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowShareSheetModal(false)}
                      aria-label="Close share sheet"
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                      Add your note or edit message
                    </label>
                    <textarea
                      rows={5}
                      value={editableShareText}
                      onChange={(e) => setEditableShareText(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#16a34a] focus:ring-4 focus:ring-emerald-500/10 p-3 text-xs sm:text-sm font-medium text-slate-800 outline-none resize-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(editableShareText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-[#15803d] transition-colors"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#16a34a] text-white flex items-center justify-center shadow-xs">
                        <MessageCircle className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-extrabold">WhatsApp</span>
                    </a>

                    <a
                      href={`sms:?&body=${encodeURIComponent(editableShareText)}`}
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-800 transition-colors"
                    >
                      <span className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-xs">
                        <MessageSquare className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-extrabold">SMS</span>
                    </a>

                    <a
                      href={`https://t.me/share/url?url=${encodeURIComponent(`https://railquick.in/check-train?train=${data.train.number}`)}&text=${encodeURIComponent(editableShareText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200/80 text-sky-800 transition-colors"
                    >
                      <span className="w-9 h-9 rounded-full bg-sky-600 text-white flex items-center justify-center shadow-xs">
                        <Send className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-extrabold">Telegram</span>
                    </a>

                    <a
                      href={`mailto:?subject=${encodeURIComponent(`Train #${data.train.number} ${data.train.name} Status`)}&body=${encodeURIComponent(editableShareText)}`}
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 text-indigo-800 transition-colors"
                    >
                      <span className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                        <Mail className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-extrabold">Email</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      if (navigator.clipboard?.writeText) {
                        try {
                          await navigator.clipboard.writeText(editableShareText);
                          setCopiedShare(true);
                          setTimeout(() => setCopiedShare(false), 2000);
                        } catch {}
                      }
                    }}
                    className="w-full h-11 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 text-[#16a34a]" />
                        <span>Copied to Clipboard!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Message</span>
                      </>
                    )}
                  </button>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

export default function CheckTrainPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar />

      <main className="flex-1 pt-[144px] sm:pt-[124px] pb-20 px-4 sm:px-6">
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto py-12 text-center text-slate-400 font-bold">
              Loading live train status...
            </div>
          }
        >
          <CheckTrainContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
