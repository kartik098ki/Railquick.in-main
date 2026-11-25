"use client";

import React from "react";
import { motion } from "framer-motion";
import { Train } from "lucide-react";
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

  return (
    <div className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 ${className}`}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Journey Progress
          </span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {progressPct}%
            </h3>
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              completed
            </span>
          </div>
        </div>

        {/* Distance or Stops Pill */}
        <div className="flex flex-col items-end gap-1">
          {live.distanceCovered !== undefined && live.totalDistance !== undefined ? (
            <>
              <span className="text-xs font-bold text-slate-700">
                {live.distanceCovered.toLocaleString("en-IN")} / {live.totalDistance.toLocaleString("en-IN")} km
              </span>
              <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-semibold">
                {live.distanceRemaining?.toLocaleString("en-IN")} km left
              </span>
            </>
          ) : totalStops > 0 ? (
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/80">
              {passedStops} of {totalStops} stops covered
            </span>
          ) : null}
        </div>
      </div>

      {/* Station Codes Row */}
      <div className="flex items-center justify-between text-xs font-extrabold text-slate-800 mb-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-600" />
          <span>{journey.sourceCode || "Origin"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>{journey.destinationCode || "Dest"}</span>
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
        </div>
      </div>

      {/* Sleek Centered Progress Track + Train Marker */}
      <div className="relative py-2">
        <div className="relative h-2.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 rounded-full"
          />
        </div>

        {/* Centered Floating Train Pin */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700"
          style={{ left: `${progressPct}%` }}
        >
          <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-md ring-2 ring-white">
            <Train className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Station Full Names Footer */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium mt-2.5">
        <span className="truncate max-w-[46%]">{journey.source}</span>
        <span className="truncate max-w-[46%] text-right">{journey.destination}</span>
      </div>
    </div>
  );
}
