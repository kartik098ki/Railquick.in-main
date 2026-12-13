"use client";

import React from "react";
import { motion } from "framer-motion";
import { Train, Calendar, MapPin, Armchair, CheckCircle2 } from "lucide-react";
import { NormalizedJourneyData } from "@/lib/railkitNormalizer";

interface PNRJourneyCardProps {
  data: NormalizedJourneyData;
  className?: string;
}

export default function PNRJourneyCard({ data, className = "" }: PNRJourneyCardProps) {
  const { train, journey, passenger, pnr, live } = data;
  const statusStr = (passenger.status || "CONFIRMED").toUpperCase();
  const isWaitlist = statusStr.includes("WL") || statusStr.includes("WAIT");
  const isRac = statusStr.includes("RAC");

  const boardingCode = (journey.boardingPointCode || journey.sourceCode || "").trim();
  const boardingName = (journey.boardingPoint || journey.source || "Origin").trim();
  const showSeparateOrigin =
    Boolean(journey.boardingPointCode && journey.sourceCode) &&
    journey.boardingPointCode?.toUpperCase() !== journey.sourceCode?.toUpperCase();

  const matchStation = (code?: string, name?: string) => {
    const stations = live?.stations;
    if (!stations || stations.length === 0) return undefined;
    const upperCode = code?.trim().toUpperCase();
    const lowerName = name?.trim().toLowerCase();
    return stations.find(
      (s) =>
        (upperCode && s.code?.trim().toUpperCase() === upperCode) ||
        (lowerName && s.name?.trim().toLowerCase() === lowerName)
    );
  };

  const boardingStop = matchStation(boardingCode, boardingName);
  const destStop =
    matchStation(journey.destinationCode, journey.destination) ||
    (live?.stations && live.stations.length > 0 ? live.stations[live.stations.length - 1] : undefined);

  const boardingDepTime = boardingStop?.actualDeparture || boardingStop?.scheduledDeparture || "";
  const destArrTime = destStop?.actualArrival || destStop?.scheduledArrival || "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={`space-y-4 ${className}`}
    >
      {/* ─── DIGITAL BOARDING PASS CARD WITH PERFORATION NOTCHES ─── */}
      <div className="bg-white rounded-[28px] border border-emerald-200/80 shadow-[0_14px_40px_rgba(15,23,42,0.06)] overflow-hidden relative">
        {/* Top Brand Emerald Header Strip */}
        <div className="bg-gradient-to-r from-[#091a11] via-[#0f291b] to-[#133824] text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#16a34a] text-white flex items-center justify-center shadow-sm shrink-0">
              <Train className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[10px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    isWaitlist
                      ? "bg-amber-400 text-slate-950"
                      : isRac
                      ? "bg-sky-400 text-slate-950"
                      : "bg-[#22c55e] text-slate-950"
                  }`}
                >
                  {statusStr}
                </span>
                {journey.class && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/90">
                    Class {journey.class}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight mt-0.5 leading-tight break-words">
                {train.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-white/12 border border-white/15 text-white font-mono font-black text-xs sm:text-sm">
              #{train.number}
            </span>
            {pnr && (
              <span className="px-2.5 py-1.5 rounded-xl bg-white text-slate-900 font-mono font-bold text-xs shadow-2xs">
                PNR {pnr}
              </span>
            )}
          </div>
        </div>

        {/* Boarding From -> Destination Boarding Pass Header */}
        <div className="relative p-4 sm:p-6 bg-white">
          {/* Boarding Pass Side Semi-Circle Perforation Notches */}
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -left-2.5 top-0 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-50 border border-slate-200/80"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -right-2.5 top-0 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-50 border border-slate-200/80"
          />

          <div className="grid grid-cols-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start md:items-center gap-x-3 gap-y-3 md:gap-5">
            {/* Boarding From */}
            <div className="text-left min-w-0">
              <div className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-extrabold text-[#15803d] uppercase tracking-wider mb-1">
                <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#16a34a] shrink-0" />
                <span>Boarding From</span>
              </div>
              <p className="text-[22px] sm:text-3xl font-black text-slate-900 leading-none tracking-tight">
                {boardingCode || "--"}
              </p>
              <p className="text-xs sm:text-[13px] text-slate-700 font-bold mt-1.5 leading-snug">
                {boardingName}
              </p>
              {boardingDepTime && (
                <p className="text-[11px] sm:text-xs font-mono font-bold text-[#15803d] mt-1">
                  Dep {boardingDepTime}
                </p>
              )}
            </div>

            {/* Destination */}
            <div className="text-right min-w-0 md:order-3">
              <div className="inline-flex items-center justify-end gap-1 text-[10px] sm:text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">
                <span>Destination</span>
                <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-700 shrink-0" />
              </div>
              <p className="text-[22px] sm:text-3xl font-black text-slate-900 leading-none tracking-tight">
                {journey.destinationCode || "--"}
              </p>
              <p className="text-xs sm:text-[13px] text-slate-700 font-bold mt-1.5 leading-snug">
                {journey.destination}
              </p>
              {destArrTime && (
                <p className="text-[11px] sm:text-xs font-mono font-bold text-slate-800 mt-1">
                  ETA {destArrTime}
                </p>
              )}
            </div>

            {/* Travel Route Connector */}
            <div className="col-span-2 md:col-span-1 md:order-2 flex flex-col items-center justify-center px-3.5 sm:px-4 py-2 sm:py-2.5 bg-[#f8fcfa] rounded-2xl border border-emerald-100 text-center md:min-w-[180px] shrink-0">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-700 mb-1.5 whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
                <span>{journey.date}</span>
              </div>
              <div className="w-full max-w-[180px] flex items-center gap-1.5 px-1">
                <div className="w-2 h-2 rounded-full bg-[#16a34a] shrink-0" />
                <div className="h-[2px] flex-1 border-t-2 border-dashed border-emerald-300 relative">
                  <Train className="w-3.5 h-3.5 text-[#15803d] bg-[#f8fcfa] px-0.5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="w-2 h-2 rounded-full bg-slate-900 shrink-0" />
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-600 mt-1.5 leading-tight">
                {[journey.quota ? `${journey.quota} Quota` : "Reserved Coach", journey.chartStatus]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </div>
          </div>

          {showSeparateOrigin && (
            <div className="mt-3 pt-2.5 border-t border-slate-100 text-center text-[11px] font-semibold text-slate-500">
              Train Origin: <span className="font-bold text-slate-700">{journey.source} ({journey.sourceCode})</span>
            </div>
          )}
        </div>
      </div>

      {/* ─── COACH & SEAT ALLOCATION CARD ─── */}
      <div className="bg-gradient-to-br from-[#0b1912] via-[#11241a] to-[#0f172a] text-white rounded-[28px] p-4 sm:p-6 shadow-xl border border-emerald-900/50 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Armchair className="w-5 h-5 text-[#4ade80] shrink-0" />
            <h3 className="text-sm sm:text-base font-black tracking-tight uppercase">
              Your Coach &amp; Seat Details
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-bold font-mono ${
              isWaitlist
                ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                : isRac
                ? "bg-sky-500/20 text-sky-300 border-sky-500/30"
                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {passenger.status || "CONFIRMED"}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 text-center">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Coach
            </span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-[#4ade80] mt-1 block">
              {passenger.coach || "--"}
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Berth / Seat
            </span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-white mt-1 block">
              {passenger.seat || "--"}
            </span>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/10 flex flex-col justify-center">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Berth Type
            </span>
            <span className="text-base sm:text-lg font-black text-amber-300 mt-1 block leading-snug whitespace-normal break-words">
              {passenger.berthType || (isWaitlist || isRac ? passenger.bookingStatus || passenger.status : "--")}
            </span>
          </div>
        </div>

        {passenger.passengersList && passenger.passengersList.length > 1 && (
          <div className="mt-4 pt-3.5 border-t border-white/10">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block mb-2.5">
              All Passengers on this PNR ({passenger.passengersList.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {passenger.passengersList.map((p) => (
                <div
                  key={p.number}
                  className="bg-white/8 rounded-xl px-3 py-2.5 text-xs border border-white/10 flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col text-left min-w-0">
                    <span className="text-white font-bold">Passenger {p.number}</span>
                    {p.berthType && (
                      <span className="text-[11px] text-amber-300 font-semibold whitespace-normal break-words leading-snug">
                        {p.berthType}
                      </span>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-black text-[#4ade80] text-sm block">
                      {[p.coach || "--", p.seat || p.status].filter(Boolean).join("-")}
                    </span>
                    <span className="text-[10px] font-mono text-slate-300 uppercase">
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
