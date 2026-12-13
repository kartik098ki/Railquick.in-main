"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Train,
  Ticket,
  Search,
  Loader2,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import {
  isValidTrainSearchQuery,
  searchTrainsOptimized,
  getCachedTrainSuggestions,
  type TrainSuggestion,
} from "@/lib/trainSearchCache";
import { getNtesRunningDateOptions } from "@/lib/ntesDates";

interface CheckPnrModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPnr?: string;
  initialTab?: "pnr" | "train";
}

export default function CheckPnrModal({
  isOpen,
  onClose,
  defaultPnr = "",
  initialTab = "pnr",
}: CheckPnrModalProps) {
  const router = useRouter();

  // Active Tab: PNR vs Train
  const [activeTab, setActiveTab] = useState<"pnr" | "train">(initialTab);

  // Tab 1: PNR state
  const [pnr, setPnr] = useState(defaultPnr);
  const [pnrError, setPnrError] = useState<string | null>(null);
  const [isPnrSubmitting, setIsPnrSubmitting] = useState(false);

  // Tab 2: Train state
  const [trainInput, setTrainInput] = useState("");
  const [trainDate, setTrainDate] = useState("today");
  const [selectedModalTrain, setSelectedModalTrain] = useState<TrainSuggestion | null>(null);
  const [modalRunningDays, setModalRunningDays] = useState<string[] | undefined>(undefined);
  const [trainError, setTrainError] = useState<string | null>(null);
  const [trainSuggestions, setTrainSuggestions] = useState<TrainSuggestion[]>([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);

  const pnrInputRef = useRef<HTMLInputElement>(null);
  const trainInputRef = useRef<HTMLInputElement>(null);

  const ntesModalDates = React.useMemo(
    () => getNtesRunningDateOptions(modalRunningDays, 4),
    [modalRunningDays]
  );

  useEffect(() => {
    if (ntesModalDates.length > 0 && !ntesModalDates.some((d) => d.id === trainDate)) {
      const todayOpt = ntesModalDates.find((d) => d.isToday);
      setTrainDate(todayOpt ? todayOpt.id : ntesModalDates[0].id);
    }
  }, [ntesModalDates, trainDate]);

  // Synchronize when opened
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setPnr(defaultPnr);
      setPnrError(null);
      setTrainError(null);
      setTrainSuggestions([]);
      setTimeout(() => {
        if (initialTab === "pnr") {
          pnrInputRef.current?.focus();
        } else {
          trainInputRef.current?.focus();
        }
      }, 100);
    }
  }, [isOpen, defaultPnr, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Only call search API once the user has finished writing the full 5-digit train number
  // or paused after finishing a train name (900ms settle time)
  useEffect(() => {
    const trimmed = trainInput.trim();

    if (activeTab !== "train" || !isValidTrainSearchQuery(trimmed)) {
      setTrainSuggestions([]);
      setIsSearchingSuggestions(false);
      return;
    }

    const cached = getCachedTrainSuggestions(trimmed);
    if (cached !== null) {
      setTrainSuggestions(cached);
      if (/^\d{5}$/.test(trimmed) && cached[0]?.runningDays) {
        setModalRunningDays(cached[0].runningDays);
        setSelectedModalTrain(cached[0]);
      }
      setIsSearchingSuggestions(false);
      return;
    }

    const isNumeric = /^\d+$/.test(trimmed);
    const settleDelayMs = isNumeric ? 180 : 280;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsSearchingSuggestions(true);
      try {
        const results = await searchTrainsOptimized(trimmed, controller.signal);
        if (!controller.signal.aborted) {
          setTrainSuggestions(results);
          if (/^\d{5}$/.test(trimmed) && results[0]?.runningDays) {
            setModalRunningDays(results[0].runningDays);
            setSelectedModalTrain(results[0]);
          }
        }
      } catch {
        if (!controller.signal.aborted) {
          setTrainSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingSuggestions(false);
        }
      }
    }, settleDelayMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
      setIsSearchingSuggestions(false);
    };
  }, [trainInput, activeTab]);

  // PNR input handler (digits only, max 10)
  const handlePnrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPnr(cleaned);
    if (pnrError && cleaned.length === 10) {
      setPnrError(null);
    }
  };

  // Submit PNR -> navigate to /pnr/result
  const handlePnrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pnr.trim();

    if (clean.length !== 10) {
      setPnrError("Please enter a valid 10-digit PNR.");
      return;
    }

    setPnrError(null);
    setIsPnrSubmitting(true);
    onClose();
    router.push(`/pnr/result?pnr=${clean}`);
  };

  // Submit Train -> navigate to /check-train
  const handleTrainSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = (selectedModalTrain?.trainNo || trainInput).trim();

    if (!clean) {
      setTrainError("Please enter a train number (e.g. 12004) or train name.");
      return;
    }

    // Direct numeric train number (4-5 digits)
    if (/^\d{4,5}$/.test(clean)) {
      setTrainError(null);
      setTrainSuggestions([]);
      onClose();
      router.push(
        `/check-train?train=${clean}&date=${encodeURIComponent(trainDate)}`
      );
      return;
    }

    // Top match from suggestion list
    if (trainSuggestions.length > 0) {
      const top = trainSuggestions[0];
      setTrainError(null);
      setTrainSuggestions([]);
      onClose();
      router.push(
        `/check-train?train=${top.trainNo}&date=${encodeURIComponent(trainDate)}`
      );
      return;
    }

    // Lookup via optimized search API on submit
    try {
      setIsSearchingSuggestions(true);
      const trains = await searchTrainsOptimized(clean, undefined, true);
      if (trains.length > 0) {
        const top = trains[0];
        setTrainError(null);
        setTrainSuggestions([]);
        onClose();
        router.push(
          `/check-train?train=${top.trainNo}&date=${encodeURIComponent(trainDate)}`
        );
        return;
      }
    } catch {
      // Fall through to error message
    } finally {
      setIsSearchingSuggestions(false);
    }

    setTrainError(`Could not find train "${clean}". Please enter a 5-digit train number (e.g. 12004).`);
  };

  const handleSelectTrainSuggestion = (item: TrainSuggestion) => {
    setTrainInput(item.trainNo);
    setSelectedModalTrain(item);
    setTrainSuggestions([]);
    if (item.runningDays && item.runningDays.length > 0) {
      setModalRunningDays(item.runningDays);
    } else {
      searchTrainsOptimized(item.trainNo, undefined, true)
        .then((res) => {
          const match = res.find((r) => r.trainNo === item.trainNo) || res[0];
          if (match?.runningDays && match.runningDays.length > 0) {
            setModalRunningDays(match.runningDays);
            setSelectedModalTrain(match);
          }
        })
        .catch(() => {});
    }
  };

  const handleSelectDateAndTrack = (dateVal: string) => {
    setTrainDate(dateVal);
    const clean = (selectedModalTrain?.trainNo || trainInput).trim();
    if (/^\d{4,5}$/.test(clean)) {
      setTrainError(null);
      setTrainSuggestions([]);
      onClose();
      router.push(`/check-train?train=${clean}&date=${encodeURIComponent(dateVal)}`);
      return;
    }
    if (trainSuggestions.length > 0) {
      const top = trainSuggestions[0];
      setTrainError(null);
      setTrainSuggestions([]);
      onClose();
      router.push(`/check-train?train=${top.trainNo}&date=${encodeURIComponent(dateVal)}`);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop with frosted glass effect */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          {/* Modal Container — Native Mobile Bottom Sheet / Desktop Card */}
          <motion.div
            initial={{ y: 40, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 40, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative w-full sm:max-w-[460px] z-10 text-slate-900"
          >
            {/* Modal Card Frame */}
            <div className="relative bg-white rounded-t-[28px] sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 max-h-[90vh] overflow-y-auto">
              {/* Mobile Sheet Drag Handle */}
              <div className="sm:hidden w-11 h-1.5 rounded-full bg-slate-300/90 mx-auto mt-2.5 -mb-1 relative z-40" />
              {/* Close Button */}
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-40 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              {/* Header */}
              <div className="bg-gradient-to-br from-[#f2fbf6] via-white to-emerald-50/40 px-4 pt-4 pb-3 sm:px-5 sm:pt-5 sm:pb-3.5 border-b border-slate-100 text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 text-[10px] font-black uppercase tracking-wider mb-1.5 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  <span>LIVE RAILWAY STATUS</span>
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  {activeTab === "pnr" ? "Check Your PNR" : "Live Train Tracking"}
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-600 font-medium mt-0.5 max-w-sm">
                  {activeTab === "pnr"
                    ? "Enter 10-digit PNR to view your journey and track live coach location."
                    : "Enter train number or name to check live running status."}
                </p>

                {/* Dual Tabs Switcher with Sliding Active Indicator */}
                <div className="mt-3 flex items-center p-1 rounded-xl bg-slate-200/70 border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("pnr");
                      setPnrError(null);
                      setTimeout(() => pnrInputRef.current?.focus(), 80);
                    }}
                    className={`relative flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-1.5 ${
                      activeTab === "pnr"
                        ? "text-slate-900"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {activeTab === "pnr" && (
                      <motion.span
                        layoutId="pnr-modal-active-tab"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs z-0"
                      />
                    )}
                    <Ticket className="relative z-10 w-3.5 h-3.5 text-amber-600" />
                    <span className="relative z-10">Check by PNR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("train");
                      setTrainError(null);
                      setTimeout(() => trainInputRef.current?.focus(), 80);
                    }}
                    className={`relative flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black transition-colors flex items-center justify-center gap-1.5 ${
                      activeTab === "train"
                        ? "text-slate-900"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {activeTab === "train" && (
                      <motion.span
                        layoutId="pnr-modal-active-tab"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs z-0"
                      />
                    )}
                    <Train className="relative z-10 w-3.5 h-3.5 text-emerald-600" />
                    <span className="relative z-10">Train No / Name</span>
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 space-y-3.5">
                {/* ══════════ TAB 1: CHECK BY PNR ══════════ */}
                {activeTab === "pnr" && (
                  <form onSubmit={handlePnrSubmit} className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-500">
                          10-Digit PNR Number
                        </label>
                        <span
                          className={`text-[10px] sm:text-[11px] font-mono font-bold transition-colors ${
                            pnr.length === 10
                              ? "text-emerald-600"
                              : "text-slate-400"
                          }`}
                        >
                          {pnr.length} / 10 digits
                        </span>
                      </div>

                      <div className="relative">
                        <input
                          ref={pnrInputRef}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={10}
                          value={pnr}
                          onChange={handlePnrChange}
                          placeholder="e.g. 6948325823"
                          className="w-full h-11 sm:h-12 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono font-extrabold text-base sm:text-lg text-center tracking-[0.2em] placeholder:text-slate-300 placeholder:font-normal placeholder:tracking-normal focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 outline-none transition-all shadow-inner"
                        />
                        {pnr.length === 10 && (
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      {pnrError && (
                        <div className="flex items-center gap-1.5 mt-1.5 text-rose-600 text-xs font-bold animate-fadeIn">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{pnrError}</span>
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                      Found on the top-left corner of your IRCTC ticket or SMS.
                    </div>

                    {/* Submit CTA — Compact Keycap Style */}
                    <div className="flex justify-center pt-0.5">
                      <OpenAppPillButton
                        type="submit"
                        disabled={isPnrSubmitting}
                        isLoading={isPnrSubmitting}
                        loadingLabel="Checking..."
                        icon="ticket"
                        label="Check PNR"
                        size="sm"
                        className="w-auto min-w-[168px] sm:min-w-[205px]"
                      />
                    </div>
                  </form>
                )}

                {/* ══════════ TAB 2: CHECK BY TRAIN NO / NAME ══════════ */}
                {activeTab === "train" && (
                  <form onSubmit={handleTrainSubmit} className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-500">
                          Train Number or Name
                        </label>
                        <span className="text-[10px] text-slate-400 font-medium">
                          e.g. 12004 or Shatabdi
                        </span>
                      </div>

                      <div className="relative">
                        <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          ref={trainInputRef}
                          type="text"
                          value={trainInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setTrainInput(val);
                            if (selectedModalTrain && val.trim() !== selectedModalTrain.trainNo) {
                              setSelectedModalTrain(null);
                              setModalRunningDays(undefined);
                            }
                            if (trainError) setTrainError(null);
                          }}
                          placeholder="Train No. or Name (e.g. 12626, Kerala)"
                          className="w-full h-11 pl-9 pr-8 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-bold text-xs sm:text-sm placeholder:text-slate-400 placeholder:font-normal focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all"
                        />
                        {isSearchingSuggestions ? (
                          <Loader2 className="w-3.5 h-3.5 text-emerald-600 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                        ) : trainInput ? (
                          <button
                            type="button"
                            onClick={() => {
                              setTrainInput("");
                              setSelectedModalTrain(null);
                              setModalRunningDays(undefined);
                              setTrainSuggestions([]);
                            }}
                            className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        ) : null}
                      </div>

                      {/* In-Flow Autocomplete List (Never Clipped by Modal Viewport) */}
                      {trainSuggestions.length > 0 && (
                        <div className="mt-2 bg-white rounded-xl border border-emerald-200 shadow-lg overflow-hidden max-h-44 overflow-y-auto">
                          {trainSuggestions.map((item) => (
                            <button
                              key={item.trainNo}
                              type="button"
                              onClick={() => handleSelectTrainSuggestion(item)}
                              className="w-full px-3 py-2 text-left hover:bg-[#f3fbf6] border-b border-slate-100 last:border-0 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <span className="font-mono font-black text-white bg-[#16a34a] px-1.5 py-0.5 rounded text-[10px] mr-2">
                                  {item.trainNo}
                                </span>
                                <span className="text-xs font-bold text-slate-800 truncate">
                                  {item.trainName}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 truncate max-w-[110px] shrink-0">
                                {item.route}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {trainError && (
                        <div className="flex items-center gap-1.5 mt-1.5 text-rose-600 text-xs font-bold animate-fadeIn">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{trainError}</span>
                        </div>
                      )}
                    </div>

                    {selectedModalTrain && (
                      <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-extrabold text-slate-900 truncate">
                          #{selectedModalTrain.trainNo} · {selectedModalTrain.trainName}
                        </span>
                        {modalRunningDays && (
                          <span className="text-[9.5px] font-bold text-[#15803d] shrink-0">
                            {modalRunningDays.length === 7 ? "Daily" : modalRunningDays.join(", ")}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Progressive Reveal: NTES Running Dates Appears After Train Input */}
                    {Boolean(selectedModalTrain || trainInput.trim().length >= 2) && (
                      <div className="rounded-xl bg-[#f4fbf6] border border-emerald-200/80 p-3">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#16a34a]" />
                            <span>Journey Start Date</span>
                          </label>
                          <span className="text-[9.5px] font-bold text-[#15803d]">
                            Running Dates
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          {ntesModalDates.map((d) => {
                            const isSelected = trainDate === d.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => handleSelectDateAndTrack(d.id)}
                                className={`py-2 px-1.5 rounded-xl transition-all border flex flex-col items-center justify-center text-center cursor-pointer ${
                                  isSelected
                                    ? "bg-[#16a34a] text-white border-[#15803d] shadow-xs"
                                    : "bg-white text-slate-700 border-emerald-200/75 hover:bg-emerald-50/70"
                                }`}
                              >
                                <span className="text-[11px] font-black tracking-tight flex items-center gap-1 leading-tight">
                                  {d.isToday && (
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        isSelected ? "bg-white" : "bg-[#16a34a]"
                                      }`}
                                    />
                                  )}
                                  {d.label}
                                </span>
                                <span
                                  className={`text-[9px] font-semibold mt-0.5 leading-none ${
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
                    )}

                    {/* Permanent Submit CTA — Visible Immediately Below Train Input & Beneath Date When Revealed */}
                    <div className="flex justify-center pt-0.5">
                      <OpenAppPillButton
                        type="submit"
                        icon="train"
                        label="Track Train"
                        size="sm"
                        className="w-auto min-w-[168px] sm:min-w-[205px]"
                      />
                    </div>
                  </form>
                )}

                {/* Live Trust Micro-Copy: 1,20,000+ Users Checked */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10.5px] sm:text-[11px] font-semibold text-slate-500 text-center whitespace-nowrap">
                  <span className="inline-flex rounded-full h-2 w-2 bg-emerald-500 shrink-0" />
                  <span className="whitespace-nowrap">
                    <strong className="font-extrabold text-slate-800">1,20,000+ users</strong> checked PNR, delivery &amp; live train
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
