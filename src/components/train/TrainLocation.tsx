"use client";

import React from "react";
import { MapPin, Navigation, Clock, Gauge, ArrowRight } from "lucide-react";
import { NormalizedJourneyData } from "@/lib/railkitNormalizer";

interface TrainLocationProps {
  data: NormalizedJourneyData;
  className?: string;
}

export default function TrainLocation({ data, className = "" }: TrainLocationProps) {
  const { live, train } = data;

  if (!live) {
    return (
      <div className={`bg-amber-50/80 rounded-3xl border border-amber-200/80 p-5 sm:p-6 text-center ${className}`}>
        <p className="text-sm font-bold text-amber-900">
          Live information unavailable for this train right now.
        </p>
      </div>
    );
  }

  const isDelay = typeof live.delay === "number" && live.delay > 0;

  return (
    <div className={`bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 ${className}`}>
      {/* Header & Running Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Current Running Location
          </h3>
        </div>

        {/* Live Status Pill */}
        <div
          className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
            isDelay
              ? "bg-amber-50 text-amber-900 border-amber-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{live.statusText}</span>
        </div>
      </div>

      {/* Primary Current Location */}
      <div className="mb-5">
        <span className="text-xs font-medium text-slate-400 block mb-1">
          Currently near
        </span>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
              {live.currentStation}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {live.journeyState === "completed"
                ? `Train ${train.number} (${train.name}) has arrived at its destination.`
                : live.journeyState === "upcoming"
                ? `Train ${train.number} (${train.name}) is scheduled to depart.`
                : live.journeyState === "not_running"
                ? `Train ${train.number} (${train.name}) is not running on this date.`
                : `Train ${train.number} (${train.name}) is currently running on route.`}
            </p>
          </div>
        </div>
      </div>

      {/* Previous -> Next Station */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {live.previousStation && (
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80">
            <span className="text-[11px] font-semibold text-slate-400 block mb-1">
              Last Departed
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-800 truncate">
                {live.previousStation}
              </span>
              <span className="text-[11px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                Departed
              </span>
            </div>
          </div>
        )}

        {live.nextStation && (
          <div className="bg-blue-50/50 rounded-xl p-3.5 border border-blue-200/70">
            <span className="text-[11px] font-semibold text-blue-700 block mb-1">
              Next Stop
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900 truncate">
                {live.nextStation}
              </span>
              <span className="text-[11px] font-semibold text-blue-700 bg-white px-2 py-0.5 rounded-md border border-blue-200 flex items-center gap-1 shrink-0">
                Upcoming <ArrowRight className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
