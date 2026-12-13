"use client";

import React from "react";
import { Clock, ArrowRight } from "lucide-react";
import { NormalizedJourneyData } from "@/lib/railkitNormalizer";

interface TrainLocationProps {
  data: NormalizedJourneyData;
  className?: string;
}

export default function TrainLocation({ data, className = "" }: TrainLocationProps) {
  const { live } = data;

  if (!live) {
    return (
      <div className={`bg-amber-50/80 rounded-2xl border border-amber-200/80 p-4 text-center ${className}`}>
        <p className="text-sm font-bold text-amber-900">
          Live information unavailable for this train right now.
        </p>
      </div>
    );
  }

  const isDelay = typeof live.delay === "number" && live.delay > 0;
  const departedLabel =
    live.journeyState === "upcoming"
      ? "Scheduled Origin"
      : live.journeyState === "completed"
      ? "Previous Stop"
      : "Departed From";
  const nextLabel =
    live.journeyState === "completed"
      ? "Final Destination"
      : live.journeyState === "upcoming"
      ? "Starting Station"
      : "Next Halt";

  const departedStationName =
    live.previousStation || (live.journeyState !== "upcoming" ? live.currentStation : undefined);
  const nextStationName =
    live.nextStation ||
    (live.journeyState === "completed" ? live.currentStation.replace(/^Reached Destination\s*·\s*/i, "") : undefined);

  const nextStationObj = live.nextStation
    ? live.stations?.find((s) =>
        (live.nextStationCode && s.code?.toUpperCase() === live.nextStationCode.toUpperCase()) ||
        live.nextStation?.toLowerCase().includes(s.name.toLowerCase())
      )
    : undefined;

  return (
    <div className={`bg-white rounded-[22px] border border-emerald-200/80 shadow-[0_8px_24px_rgba(15,23,42,0.04)] p-4 sm:p-5 ${className}`}>
      {/* Slim Live Headline + Timing Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#16a34a] shrink-0" />
          <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
            {live.currentStation}
          </p>
        </div>

        <div
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black flex items-center gap-1 border shrink-0 ${
            isDelay
              ? "bg-amber-50 text-amber-900 border-amber-200"
              : "bg-emerald-50 text-[#15803d] border-emerald-200"
          }`}
        >
          <Clock className="w-3 h-3" />
          <span>{live.statusText}</span>
        </div>
      </div>

      {/* Compact Single-Box Strip: Departed From -> Next Halt */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2.5 bg-[#f6fbf8] rounded-2xl border border-emerald-100 px-3.5 py-3">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            {departedLabel}
          </span>
          <p className="text-sm sm:text-base font-black text-slate-900 truncate mt-0.5">
            {departedStationName || "Trip Starting"}
          </p>
        </div>

        <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-white border border-emerald-200 text-[#16a34a] shadow-2xs">
          <ArrowRight className="w-4 h-4" />
        </div>

        <div className="min-w-0 sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-emerald-100">
          <div className="flex items-center sm:justify-end gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#15803d]">
              {nextLabel}
            </span>
            {nextStationObj?.platform && (
              <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-[#16a34a] text-white">
                Platform {nextStationObj.platform}
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base font-black text-[#09090b] truncate mt-0.5">
            {nextStationName || "Journey Completed"}
          </p>
        </div>
      </div>
    </div>
  );
}
