"use client";

import React from "react";
import { motion } from "framer-motion";
import { Train, Gauge } from "lucide-react";
import { NormalizedJourneyData } from "@/lib/railkitNormalizer";

interface TrainProgressProps {
  data: NormalizedJourneyData;
  className?: string;
}

export default function TrainProgress({ data, className = "" }: TrainProgressProps) {
  const { live, journey } = data;

  if (!live || live.progress === undefined) {
    return null;
  }

  const progressPct = Math.min(100, Math.max(0, live.progress));
  const totalStops = live.stations?.length || 0;
  const passedStops = live.stations
    ? live.stations.filter((s) => s.state === "completed" || s.state === "current").length
    : 0;
  const remainingStops = Math.max(0, totalStops - passedStops);

  return (
    <div className={`bg-white rounded-[26px] border border-emerald-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.045)] p-4.5 sm:p-6 ${className}`}>
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Running Progress
          </span>
          <div className="flex flex-wrap items-center gap-2.5 mt-1">
            <div className="flex items-baseline gap-1.5">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight tabular-nums">
                {progressPct}%
              </h3>
              <span className="text-xs sm:text-sm font-bold text-[#15803d]">
                completed
              </span>
            </div>

            {live.currentSpeed && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0b1f14] text-[#4ade80] text-[11px] font-mono font-extrabold shadow-xs">
                <Gauge className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>{live.currentSpeed}</span>
              </span>
            )}
          </div>
        </div>

        {/* Distance or Stops Pill */}
        <div className="flex flex-col items-end gap-1">
          {live.distanceCovered !== undefined && live.totalDistance !== undefined ? (
            <>
              <span className="text-xs sm:text-sm font-black text-slate-900 tabular-nums">
                {live.distanceCovered.toLocaleString("en-IN")} / {live.totalDistance.toLocaleString("en-IN")} km
              </span>
              <span className="text-[11px] text-[#15803d] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold tabular-nums">
                {live.distanceRemaining?.toLocaleString("en-IN")} km left
              </span>
            </>
          ) : totalStops > 0 ? (
            <span className="text-xs font-bold text-[#15803d] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/80">
              {passedStops} of {totalStops} stops covered
            </span>
          ) : null}
        </div>
      </div>

      {/* Station Codes Row */}
      <div className="flex items-center justify-between text-xs font-black text-slate-800 mb-2.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
          <span>{journey.sourceCode || "Origin"}</span>
        </div>
        {totalStops > 0 && (
          <span className="text-[10.5px] font-bold text-slate-500 font-mono">
            {passedStops}/{totalStops} halts • {remainingStops} ahead
          </span>
        )}
        <div className="flex items-center gap-1.5">
          <span>{journey.destinationCode || "Dest"}</span>
          <span className="w-2 h-2 rounded-full bg-slate-900" />
        </div>
      </div>

      {/* Sleek Centered Progress Track + Train Marker */}
      <div className="relative py-2.5">
        <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-gradient-to-r from-[#22c55e] via-[#16a34a] to-[#0f766e] rounded-full"
          />
        </div>

        {/* Centered Floating Train Pin */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700"
          style={{ left: `${Math.min(97, Math.max(3, progressPct))}%` }}
        >
          <div className="w-8 h-8 rounded-full bg-[#091a11] text-white flex items-center justify-center shadow-md ring-2 ring-white border border-emerald-400/40">
            <Train className="w-3.5 h-3.5 text-[#4ade80]" />
          </div>
        </div>
      </div>

      {/* Station Full Names Footer */}
      <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold mt-2 pt-2 border-t border-slate-100">
        <span className="truncate max-w-[44%]">{journey.source}</span>
        <span className="truncate max-w-[44%] text-right">{journey.destination}</span>
      </div>
    </div>
  );
}
