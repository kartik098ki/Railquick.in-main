"use client";

import React, { useState } from "react";
import { Check, Clock, ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { NormalizedStation } from "@/lib/railkitNormalizer";

interface StationTimelineProps {
  stations: NormalizedStation[];
  journeyState?: "live" | "completed" | "upcoming" | "not_running";
  livePositionKind?: "at_station" | "en_route" | "completed" | "upcoming";
  nextStation?: string;
  className?: string;
}

function formatComingInBadge(station: NormalizedStation): string | null {
  const rawTime = station.actualArrival || station.scheduledArrival;
  if (!rawTime) return null;
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;

  const arrHour = Number(match[1]);
  const arrMin = Number(match[2]);
  if (Number.isNaN(arrHour) || Number.isNaN(arrMin)) return null;

  const hhmm = `${String(arrHour).padStart(2, "0")}:${String(arrMin).padStart(2, "0")}`;

  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date());
    const nowH = Number(parts.find((p) => p.type === "hour")?.value || 0);
    const nowM = Number(parts.find((p) => p.type === "minute")?.value || 0);
    let diff = arrHour * 60 + arrMin - (nowH * 60 + nowM);
    if (diff < -360) diff += 1440;

    if (diff >= 0 && diff <= 1) return "Coming in ~1 min";
    if (diff >= 2 && diff < 60) return `Coming in ${diff} mins`;
    if (diff >= 60 && diff <= 720) {
      const hrs = Math.floor(diff / 60);
      const mins = diff % 60;
      return mins > 0 ? `Coming in ${hrs}h ${mins}m` : `Coming in ${hrs}h`;
    }
  } catch {}

  return `Coming at ${hhmm}`;
}

export default function StationTimeline({
  stations,
  journeyState,
  livePositionKind,
  nextStation,
  className = "",
}: StationTimelineProps) {
  const [showAllPassed, setShowAllPassed] = useState(false);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  if (!stations || stations.length === 0) {
    return null;
  }

  const passedStations = stations.filter((s) => s.state === "completed");
  const currentStation =
    journeyState === "upcoming" || livePositionKind === "upcoming"
      ? null
      : stations.find((s) => s.state === "current") || null;
  const upcomingStations = stations.filter((s) => s.state === "upcoming");

  const isEnRoute = livePositionKind === "en_route" && journeyState !== "completed";
  const isCompleted = journeyState === "completed" || livePositionKind === "completed";

  // Keep live window sharp: 1 recent passed stop, active live halt, next 2 upcoming halts (3 if upcoming run)
  const earlierPassed = passedStations.length > 1 ? passedStations.slice(0, passedStations.length - 1) : [];
  const sharpPassed = passedStations.length > 0 ? passedStations.slice(-1) : [];
  const sharpUpcomingCount = currentStation ? 2 : 3;
  const sharpUpcoming = upcomingStations.slice(0, sharpUpcomingCount);
  const laterUpcoming = upcomingStations.slice(sharpUpcomingCount);

  return (
    <div className={`bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 ${className}`}>
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            Live Station Timeline
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Focused on current route halts &amp; platform timings
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl">
          {stations.length} Stops
        </span>
      </div>

      {/* Timeline List */}
      <div className="relative pl-6 sm:pl-8 space-y-4">
        {/* Continuous background vertical line */}
        <div className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-0.5 bg-slate-200" />

        {/* 1A. Earlier Passed Stations — Softly Blurred Preview or Expanded */}
        {earlierPassed.length > 0 && (
          <div className="relative">
            {!showAllPassed ? (
              <div className="relative space-y-2.5">
                <div className="space-y-2.5 blur-[3px] opacity-55 pointer-events-none select-none" aria-hidden="true">
                  {earlierPassed.slice(-2).map((station, idx) => (
                    <div key={`blur-passed-${station.code}-${idx}`} className="relative">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded-xl px-3 py-2 bg-slate-50 border border-slate-200/75">
                        <div className="flex items-center gap-1.5">
                          {station.code && (
                            <span className="font-mono text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                              {station.code}
                            </span>
                          )}
                          <span className="text-sm font-bold text-slate-700">{station.name}</span>
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                          Dep: {station.actualDeparture || station.scheduledDeparture || "--"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowAllPassed(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 hover:bg-slate-50 text-slate-700 text-[11px] font-extrabold border border-slate-200 shadow-xs transition-colors cursor-pointer"
                  >
                    <span>Show {earlierPassed.length} earlier departed stops</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowAllPassed(false)}
                  className="w-full py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-slate-200/60 cursor-pointer"
                >
                  <span>Blur earlier stops</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                {earlierPassed.map((station, idx) => (
                  <div key={`passed-${station.code}-${idx}`} className="relative group">
                    <div className="absolute -left-[23px] sm:-left-[27px] top-2 w-5 h-5 rounded-full bg-slate-900 text-emerald-400 flex items-center justify-center shadow-xs border-2 border-white z-10">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl px-3 py-2 bg-slate-50/70 border border-slate-200/75">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {station.code && (
                          <span className="font-mono text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                            {station.code}
                          </span>
                        )}
                        <span className="text-sm font-bold text-slate-800">{station.name}</span>
                        {station.platform && (
                          <span className="text-[10px] text-[#15803d] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold">
                            Platform {station.platform}
                          </span>
                        )}
                        <span className="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600">
                          Passed
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono font-semibold text-slate-600">
                        <span>Arr: {station.actualArrival || station.scheduledArrival || "--"}</span>
                        <span>Dep: {station.actualDeparture || station.scheduledDeparture || "--"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 1B. Sharp Immediate Last Passed Stop Above Live Station */}
        {sharpPassed.map((station, idx) => (
          <div key={`sharp-passed-${station.code}-${idx}`} className="relative group">
            <div className="absolute -left-[23px] sm:-left-[27px] top-2 w-5 h-5 rounded-full bg-slate-900 text-emerald-400 flex items-center justify-center shadow-xs border-2 border-white z-10">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl px-3 py-2 bg-slate-50/80 border border-slate-200/80">
              <div className="flex flex-wrap items-center gap-1.5">
                {station.code && (
                  <span className="font-mono text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                    {station.code}
                  </span>
                )}
                <span className="text-sm font-bold text-slate-800">
                  {station.name}
                </span>
                {station.platform && (
                  <span className="text-[10px] text-[#15803d] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-mono font-bold">
                    Platform {station.platform}
                  </span>
                )}
                <span className="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-600">
                  Passed
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono font-semibold text-slate-600">
                <span>Arr: {station.actualArrival || station.scheduledArrival || "--"}</span>
                <span>Dep: {station.actualDeparture || station.scheduledDeparture || "--"}</span>
              </div>
            </div>
          </div>
        ))}

        {/* 2. Live Active Station Card */}
        {currentStation && (
          <div className="relative my-3">
            {/* Solid Active Node with Emerald Ring */}
            <div className="absolute -left-[27px] sm:-left-[31px] top-3.5 w-7 h-7 rounded-full bg-[#16a34a] text-white flex items-center justify-center shadow-md ring-4 ring-emerald-200/75 border-2 border-white z-10">
              <MapPin className="w-3.5 h-3.5 text-white stroke-[2.5]" />
            </div>

            <div className="bg-gradient-to-br from-[#ecfdf3] via-[#f5fcf8] to-white rounded-[22px] p-4 sm:p-5 border-2 border-[#16a34a] shadow-[0_12px_28px_rgba(22,163,74,0.14)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16a34a] text-white text-[10.5px] font-black uppercase tracking-wider shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  {isCompleted
                    ? "Destination Reached"
                    : isEnRoute
                    ? "Last Departed · En Route"
                    : "Current Station · Train Here"}
                </span>
                {currentStation.delayMinutes !== undefined && (
                  <span
                    className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                      currentStation.delayMinutes > 0
                        ? "bg-amber-100 text-amber-950 border border-amber-300"
                        : "bg-emerald-100 text-emerald-950 border border-emerald-300"
                    }`}
                  >
                    {currentStation.delayMinutes > 0
                      ? `${currentStation.delayMinutes}m delay`
                      : "On Time"}
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-lg sm:text-xl font-black text-[#09090b] tracking-tight">
                    {currentStation.name}
                  </h4>
                  {(currentStation.platform || currentStation.distanceKm !== undefined) && (
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      {currentStation.platform && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#16a34a] text-white text-[11px] font-mono font-black shadow-2xs">
                          Platform {currentStation.platform}
                        </span>
                      )}
                      {currentStation.distanceKm !== undefined && (
                        <span className="text-xs text-[#15803d] font-mono font-extrabold">
                          {currentStation.distanceKm.toLocaleString("en-IN")} km
                        </span>
                      )}
                    </div>
                  )}
                  {isEnRoute && nextStation && (
                    <p className="text-[11px] text-emerald-900 font-bold mt-1">
                      Train departed here — moving toward <span className="font-black">{nextStation}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs font-mono font-bold text-slate-900 bg-white px-3 py-2 rounded-xl border border-emerald-200 shadow-2xs self-start sm:self-auto">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans font-bold uppercase">Arrival</span>
                    <span>{currentStation.actualArrival || currentStation.scheduledArrival || "--"}</span>
                  </div>
                  <div className="w-px h-6 bg-emerald-100" />
                  <div>
                    <span className="text-[10px] text-slate-400 block font-sans font-bold uppercase">Departure</span>
                    <span>{currentStation.actualDeparture || currentStation.scheduledDeparture || "--"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3A. Sharp Immediate Next Upcoming Stops */}
        {sharpUpcoming.map((station, idx) => {
          const comingBadge =
            idx === 0 && journeyState !== "completed"
              ? formatComingInBadge(station)
              : null;
          return (
            <div key={`upcoming-${station.code}-${idx}`} className="relative group">
              {/* Upcoming Circle Node (○) */}
              <div className="absolute -left-[22px] sm:-left-[26px] top-2 w-4 h-4 rounded-full bg-white border-2 border-emerald-500 group-hover:border-[#16a34a] z-10 transition-colors" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl px-3 py-2.5 bg-white border border-emerald-200/80 hover:border-emerald-400 transition-colors shadow-2xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {station.code && (
                    <span className="font-mono text-[10px] font-bold text-[#15803d] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      {station.code}
                    </span>
                  )}
                  <span className="text-sm font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {station.name}
                  </span>
                  {station.platform && (
                    <span className="text-[10.5px] font-mono font-black px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803d] border border-emerald-200/90">
                      Platform {station.platform}
                    </span>
                  )}
                  {(station as any).deliveryAvailable && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[9.5px] font-extrabold">
                      RailQuick Hub
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center sm:justify-end gap-2 sm:gap-3">
                  {comingBadge && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-[#15803d] text-[10.5px] font-black shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
                      <span>{comingBadge}</span>
                    </span>
                  )}
                  <div className="flex items-center gap-3 text-xs font-mono font-bold text-slate-700">
                    <span>Arr: {station.actualArrival || station.scheduledArrival || "--"}</span>
                    <span>Dep: {station.actualDeparture || station.scheduledDeparture || "--"}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* 3B. Later Upcoming Stations — Softly Blurred Preview or Expanded */}
        {laterUpcoming.length > 0 && (
          <div className="relative pt-1">
            {!showAllUpcoming ? (
              <div className="relative space-y-2.5">
                <div className="space-y-2.5 blur-[3px] opacity-55 pointer-events-none select-none" aria-hidden="true">
                  {laterUpcoming.slice(0, 3).map((station, idx) => (
                    <div key={`blur-upcoming-${station.code}-${idx}`} className="relative">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 rounded-xl px-3 py-2 bg-white border border-slate-200/80">
                        <div className="flex items-center gap-1.5">
                          {station.code && (
                            <span className="font-mono text-[10px] font-bold text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                              {station.code}
                            </span>
                          )}
                          <span className="text-sm font-bold text-slate-700">{station.name}</span>
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                          Arr: {station.scheduledArrival || "--"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-center pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowAllUpcoming(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-emerald-50 text-[#15803d] text-[11px] font-extrabold border border-emerald-200 shadow-xs transition-colors cursor-pointer"
                  >
                    <span>Show all {laterUpcoming.length} upcoming halts</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {laterUpcoming.map((station, idx) => (
                  <div key={`upcoming-full-${station.code}-${idx}`} className="relative group">
                    <div className="absolute -left-[22px] sm:-left-[26px] top-2 w-4 h-4 rounded-full bg-white border-2 border-emerald-500 group-hover:border-[#16a34a] z-10 transition-colors" />
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl px-3 py-2 bg-white border border-slate-200/80 hover:border-emerald-300 transition-colors">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {station.code && (
                          <span className="font-mono text-[10px] font-bold text-[#15803d] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            {station.code}
                          </span>
                        )}
                        <span className="text-sm font-extrabold text-slate-900">{station.name}</span>
                        {station.platform && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                            Platform {station.platform}
                          </span>
                        )}
                        {(station as any).deliveryAvailable && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[9.5px] font-extrabold">
                            RailQuick Hub
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono font-bold text-slate-700">
                        <span>Arr: {station.scheduledArrival || "--"}</span>
                        <span>Dep: {station.scheduledDeparture || "--"}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAllUpcoming(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] font-bold border border-slate-200 transition-colors cursor-pointer"
                  >
                    <span>Blur later halts</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
