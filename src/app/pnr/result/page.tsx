"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PNRJourneyCard from "@/components/pnr/PNRJourneyCard";
import TrainLocation from "@/components/train/TrainLocation";
import TrainProgress from "@/components/train/TrainProgress";
import StationTimeline from "@/components/train/StationTimeline";
import DeliveryAvailability from "@/components/railquick/DeliveryAvailability";
import TrainAlertModal from "@/components/railquick/TrainAlertModal";
import { isRailQuickAvailable } from "@/lib/railquickAvailability";
import { NormalizedJourneyData } from "@/lib/railkitNormalizer";
import {
  ArrowLeft,
  RotateCw,
  Share2,
  AlertCircle,
  Clock,
  Check,
  X,
  Copy,
  MessageCircle,
  MessageSquare,
  Send,
  Mail,
} from "lucide-react";

function PnrResultContent() {
  const searchParams = useSearchParams();
  const pnr = searchParams.get("pnr")?.trim() || "";

  const [data, setData] = useState<NormalizedJourneyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [secondsSinceUpdate, setSecondsSinceUpdate] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showShareSheetModal, setShowShareSheetModal] = useState(false);
  const [editableShareText, setEditableShareText] = useState("");

  // Fetch PNR and connected live train data (with sessionStorage handoff & smart refresh cooldown)
  const fetchData = async (forceRefresh = false) => {
    if (!pnr || pnr.length !== 10) {
      setError("Please provide a valid 10-digit PNR.");
      setIsLoading(false);
      return;
    }

    // 1. Check client-side sessionStorage handoff unless manual refresh was requested after >=25s
    if (typeof window !== "undefined") {
      try {
        const cachedRaw = window.sessionStorage.getItem(`rq_pnr_result_v1:${pnr}`);
        if (cachedRaw) {
          const parsed = JSON.parse(cachedRaw);
          const ageMs = Date.now() - (parsed?.timestamp || 0);
          if (parsed?.data && ((!forceRefresh && ageMs < 90_000) || (forceRefresh && ageMs < 25_000))) {
            setData(parsed.data);
            setSecondsSinceUpdate(Math.floor(ageMs / 1000));
            setError(null);
            setIsLoading(false);
            return;
          }
        }
      } catch {}
    }

    try {
      const url = `/api/railkit/pnr?pnr=${pnr}${forceRefresh ? "&refresh=true" : ""}`;
      const res = await fetch(url);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.error || "We couldn't find a valid journey for this PNR. Check the number and try again.");
        setIsLoading(false);
        return;
      }

      setData(json.data);
      setSecondsSinceUpdate(typeof json.ageSeconds === "number" ? json.ageSeconds : 0);
      setError(null);

      if (typeof window !== "undefined" && json.data) {
        try {
          window.sessionStorage.setItem(
            `rq_pnr_result_v1:${pnr}`,
            JSON.stringify({
              data: json.data,
              timestamp: Date.now() - (typeof json.ageSeconds === "number" ? json.ageSeconds * 1000 : 0),
            })
          );
        } catch {}
      }
    } catch {
      setError("We're having trouble checking your journey right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(false);
  }, [pnr]);

  // Section 29: Auto-refresh live train API every 60 seconds ONLY while browser tab is visible
  useEffect(() => {
    if (!data) return;

    // Second tick counter for "Last updated X sec ago"
    const tickInterval = setInterval(() => {
      setSecondsSinceUpdate((prev) => prev + 1);
    }, 1000);

    // Refresh live train telemetry every 60s when tab is active
    const refreshInterval = setInterval(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      if (data?.train?.number) {
        try {
          const res = await fetch(
            `/api/railkit/train?trainNumber=${data.train.number}&date=${data.journey.date}`
          );
          const liveJson = await res.json();
          if (liveJson.success && liveJson.data?.live) {
            setData((prev) =>
              prev ? { ...prev, live: liveJson.data.live } : liveJson.data
            );
            setSecondsSinceUpdate(typeof liveJson.ageSeconds === "number" ? liveJson.ageSeconds : 0);
          }
        } catch {
          // Keep existing telemetry if background tick fails
        }
      }
    }, 60000);

    return () => {
      clearInterval(tickInterval);
      clearInterval(refreshInterval);
    };
  }, [data?.train?.number, data?.journey?.date]);

  const buildPnrShareDetails = React.useCallback((journeyData: NormalizedJourneyData) => {
    const boardingName = (journeyData.journey.boardingPoint || journeyData.journey.source || "Origin").trim();
    const boardingCode = (journeyData.journey.boardingPointCode || journeyData.journey.sourceCode || "").trim();
    const destName = (journeyData.journey.destination || "Destination").trim();
    const destCode = (journeyData.journey.destinationCode || "").trim();

    const stations = journeyData.live?.stations || [];
    const findStation = (code?: string, name?: string) => {
      const upper = code?.trim().toUpperCase();
      const lower = name?.trim().toLowerCase();
      return stations.find(
        (s) =>
          (upper && s.code?.trim().toUpperCase() === upper) ||
          (lower && s.name?.trim().toLowerCase() === lower)
      );
    };

    const currentStop =
      stations.find(
        (s) =>
          s.state === "current" ||
          (journeyData.live?.currentStationCode &&
            s.code?.trim().toUpperCase() === journeyData.live.currentStationCode.trim().toUpperCase())
      ) || findStation(journeyData.live?.currentStationCode, journeyData.live?.currentStation);

    const nextStop = findStation(journeyData.live?.nextStationCode, journeyData.live?.nextStation);
    const destStop =
      findStation(destCode, destName) ||
      (stations.length > 0 ? stations[stations.length - 1] : undefined);
    const boardingStop = findStation(boardingCode, boardingName);

    const seatDetails = [
      journeyData.passenger.coach ? `Coach ${journeyData.passenger.coach}` : "",
      journeyData.passenger.seat ? `Seat ${journeyData.passenger.seat}` : "",
      journeyData.passenger.berthType || journeyData.passenger.status || "",
    ]
      .filter(Boolean)
      .join(" · ");

    const lines = [
      `🚆 *Train #${journeyData.train.number} · ${journeyData.train.name}*`,
      `📍 *Route:* ${boardingName}${boardingCode ? ` (${boardingCode})` : ""} → ${destName}${destCode ? ` (${destCode})` : ""}`,
    ];

    if (seatDetails) {
      lines.push(`💺 *Seat:* ${seatDetails}`);
    }

    if (journeyData.live) {
      const currentPf = currentStop?.platform;
      if (journeyData.live.journeyState === "completed") {
        lines.push(
          `📡 *Current Location:* Reached ${destName}${destCode ? ` (${destCode})` : ""}${currentPf ? ` · Platform ${currentPf}` : ""}`
        );
      } else {
        const currentDesc =
          journeyData.live.currentStation ||
          (journeyData.live.previousStation ? `Crossed ${journeyData.live.previousStation}` : "");
        if (currentDesc) {
          lines.push(
            `📡 *Current Location:* ${currentDesc}${currentPf ? ` · Platform ${currentPf}` : ""}${
              journeyData.live.statusText ? ` (${journeyData.live.statusText})` : ""
            }`
          );
        } else if (journeyData.live.journeyState === "upcoming") {
          const depTime = boardingStop?.actualDeparture || boardingStop?.scheduledDeparture;
          lines.push(
            `📡 *Status:* Departs ${boardingName} on ${journeyData.journey.date}${depTime ? ` at ${depTime}` : ""}`
          );
        }

        if (journeyData.live.nextStation) {
          const nextEta = nextStop?.actualArrival || nextStop?.scheduledArrival;
          const nextPf = nextStop?.platform;
          lines.push(
            `🚉 *Next Halt:* ${journeyData.live.nextStation}${nextEta ? ` · ${nextEta}` : ""}${
              nextPf ? ` · Platform ${nextPf}` : ""
            }`
          );
        }
      }
    } else {
      lines.push(`📅 *Journey Date:* ${journeyData.journey.date}`);
    }

    const destEta = destStop?.actualArrival || destStop?.scheduledArrival;
    if (journeyData.live?.journeyState !== "completed") {
      lines.push(
        destEta
          ? `🏁 *Destination ETA:* ${destName}${destCode ? ` (${destCode})` : ""} at ${destEta}`
          : `🏁 *Destination:* ${destName}${destCode ? ` (${destCode})` : ""}`
      );
    }

    lines.push("", `Check PNR or order train essentials:`, `https://www.railquick.in`);

    const text = lines.join("\n");
    return {
      title: `Train #${journeyData.train.number} (${journeyData.train.name}) Journey Status`,
      text,
    };
  }, []);

  const handleShare = async () => {
    if (!data) return;
    const { title, text } = buildPnrShareDetails(data);
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") {
          return;
        }
      }
    }
    setEditableShareText(text);
    setCopiedShare(false);
    setShowShareSheetModal(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-6 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-40" />
        <div className="h-44 bg-white rounded-3xl border border-slate-200" />
        <div className="h-32 bg-white rounded-3xl border border-slate-200" />
        <div className="h-64 bg-white rounded-3xl border border-slate-200" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">Journey Lookup Issue</h2>
        <p className="text-sm text-slate-600 mb-6 font-medium">
          {error || "We couldn't retrieve journey details for this PNR."}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link
            href="/check-train"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
          >
            Track Train by Number
          </Link>
          <Link
            href="/pnr"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs"
          >
            Back to PNR
          </Link>
          <button
            onClick={() => {
              setIsLoading(true);
              fetchData();
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const deliveryAvailable = isRailQuickAvailable(
    data.train.number,
    data.live?.currentStationCode || data.journey.destinationCode
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ─── TOP ACTION BAR ─── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/70">
        <Link
          href="/pnr"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-slate-200/80 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Check Another PNR
        </Link>

        {/* Refresh & Share */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3 text-blue-600" />
            Updated {secondsSinceUpdate}s ago
          </span>
          <button
            onClick={() => {
              if (secondsSinceUpdate < 15 && data) {
                return;
              }
              setIsLoading(true);
              fetchData(true);
            }}
            title="Refresh Live Telemetry"
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200 transition-all active:scale-95 shadow-2xs"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleShare}
            title="Share current train location & arrival details"
            aria-label="Share current train location and arrival details"
            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-extrabold transition-all active:scale-95 shadow-2xs cursor-pointer"
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            <span>{copiedShare ? "Copied" : "Share"}</span>
          </button>
        </div>
      </div>

      {/* ─── TOP SECTION: YOUR TRAIN & YOUR SEAT ─── */}
      <PNRJourneyCard data={data} />

      {/* ─── LIVE TELEMETRY FIRST -> DELIVERY ALERT -> TIMELINE ─── */}
      {data.live ? (
        <>
          <TrainLocation data={data} />

          {data.live?.progress !== undefined && <TrainProgress data={data} />}

          <DeliveryAvailability
            isAvailable={deliveryAvailable}
            trainNumber={data.train.number}
            trainName={data.train.name}
            onOpenAlertModal={() => setIsAlertModalOpen(true)}
          />

          {data.live?.stations && data.live.stations.length > 0 && (
            <StationTimeline
              stations={data.live.stations}
              journeyState={data.live.journeyState}
              livePositionKind={data.live.livePositionKind}
              nextStation={data.live.nextStation}
            />
          )}

          {/* Bottom Trip Share Card */}
          <div
            id="share-pnr-details"
            className="bg-white rounded-3xl border border-emerald-200/80 shadow-xs p-5 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-left">
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-[#15803d] mb-1">
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Journey Update</span>
                </div>
                <h4 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  Share current location, platform &amp; arrival time
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  Send your train status, next station platform, and expected arrival time at {data.journey.destination} via WhatsApp, SMS, or Email.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-black border border-emerald-700/60 border-b-[3px] border-b-[#0f5b2c] shadow-sm transition-all active:translate-y-0.5 cursor-pointer"
                >
                  {copiedShare ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  <span>{copiedShare ? "Copied!" : "Share Status"}</span>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <DeliveryAvailability
            isAvailable={deliveryAvailable}
            trainNumber={data.train.number}
            trainName={data.train.name}
            onOpenAlertModal={() => setIsAlertModalOpen(true)}
          />
          <div className="bg-amber-50/80 rounded-3xl border border-amber-200/90 p-5 sm:p-6 text-center shadow-xs">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="text-sm sm:text-base font-bold text-amber-950">
              Live running status is currently unavailable for this train.
            </h4>
            <p className="text-xs text-amber-800/80 mt-1 max-w-md mx-auto">
              Live train location will appear automatically once Indian Railways updates running status for this trip.
            </p>
          </div>
        </>
      )}

      {/* ─── SECTION 16: GET ALERT MODAL ─── */}
      <TrainAlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        trainNumber={data.train.number}
        trainName={data.train.name}
        journeyDate={data.journey.date}
        pnr={data.pnr}
        source="pnr_tracking"
      />

      {/* Floating Share Sheet Modal */}
      <AnimatePresence>
        {showShareSheetModal && (
          <div
            id="railquick-pnr-share-sheet"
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
                    <span>Share Journey Update</span>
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
                  Message Preview (Editable)
                </label>
                <textarea
                  rows={6}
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
                  href={`https://t.me/share/url?url=${encodeURIComponent("https://railquick.in")}&text=${encodeURIComponent(editableShareText)}`}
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
                  href={`mailto:?subject=${encodeURIComponent(`Train #${data.train.number} ${data.train.name} Update`)}&body=${encodeURIComponent(editableShareText)}`}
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
    </div>
  );
}

export default function PnrResultPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar />

      <main className="flex-1 pt-28 sm:pt-28 pb-20 px-4 sm:px-6">
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto py-12 text-center text-slate-400 font-bold">
              Loading journey status...
            </div>
          }
        >
          <PnrResultContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
