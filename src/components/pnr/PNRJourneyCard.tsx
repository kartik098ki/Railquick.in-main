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
  const { train, journey, passenger, pnr } = data;
  const statusStr = (passenger.status || "CONFIRMED").toUpperCase();
  const isWaitlist = statusStr.includes("WL") || statusStr.includes("WAIT");
  const isRac = statusStr.includes("RAC");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className={`space-y-4 ${className}`}
    >
      {/* ─── DIGITAL BOARDING PASS CARD WITH PERFORATION NOTCHES ─── */}
      <div className="bg-white rounded-[28px] border border-emerald-200/80 shadow-[0_14px_40px_rgba(15,23,42,0.06)] overflow-hidden relative">
        {/* Top Brand Emerald Header Strip */}
        <div className="bg-gradient-to-r from-[#091a11] via-[#0f291b] to-[#133824] text-white px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#16a34a] text-white flex items-center justify-center shadow-sm">
              <Train className="w-5 h-5" />
            </div>
            <div>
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
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight mt-0.5 leading-tight">
                {train.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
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

        {/* Route & Journey Visualization */}
        <div className="relative p-5 sm:p-6 bg-white">
          {/* Boarding Pass Side Semi-Circle Perforation Notches */}
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -left-2.5 top-0 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-50 border border-slate-200/80"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -right-2.5 top-0 -translate-y-1/2 w-5 h-5 rounded-full bg-slate-50 border border-slate-200/80"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Origin */}
            <div className="text-left">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <MapPin className="w-3.5 h-3.5 text-[#16a34a]" /> Boarding From
              </div>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none tracking-tight">
                {journey.sourceCode}
              </p>
              <p className="text-xs text-slate-600 font-semibold mt-1 truncate">
                {journey.source}
              </p>
            </div>

            {/* Travel Route Connector */}
            <div className="flex flex-col items-center justify-center px-2 py-2 bg-[#f8fcfa] rounded-2xl border border-emerald-100 text-center">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#16a34a]" />
                <span>{journey.date}</span>
              </div>
              <div className="w-full max-w-[180px] flex items-center gap-1.5 px-2">
                <div className="w-2 h-2 rounded-full bg-[#16a34a] shrink-0" />
                <div className="h-[2px] flex-1 border-t-2 border-dashed border-emerald-300 relative">
                  <Train className="w-3.5 h-3.5 text-[#15803d] bg-[#f8fcfa] px-0.5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <div className="w-2 h-2 rounded-full bg-slate-900 shrink-0" />
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-600 mt-1.5">
                {[journey.quota ? `${journey.quota} Quota` : "Reserved Coach", journey.chartStatus]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </div>

            {/* Destination */}
            <div className="text-left md:text-right">
              <div className="flex items-center md:justify-end gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                <MapPin className="w-3.5 h-3.5 text-slate-700" /> Destination
              </div>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none tracking-tight">
                {journey.destinationCode}
              </p>
              <p className="text-xs text-slate-600 font-semibold mt-1 truncate">
                {journey.destination}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── COACH & SEAT ALLOCATION CARD ─── */}
      <div className="bg-gradient-to-br from-[#0b1912] via-[#11241a] to-[#0f172a] text-white rounded-[28px] p-5 sm:p-6 shadow-xl border border-emerald-900/50 relative overflow-hidden">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Armchair className="w-5 h-5 text-[#4ade80]" />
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

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 text-center">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Coach
            </span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-[#4ade80] mt-0.5 block">
              {passenger.coach || "--"}
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Berth / Seat
            </span>
            <span className="text-2xl sm:text-3xl font-black font-mono text-white mt-0.5 block">
              {passenger.seat || "--"}
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-white/10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Berth Type
            </span>
            <span className="text-sm sm:text-lg font-black text-amber-300 mt-1 block truncate">
              {passenger.berthType || "--"}
            </span>
          </div>
        </div>

        {passenger.passengersList && passenger.passengersList.length > 1 && (
          <div className="mt-4 pt-3 border-t border-white/10">
            <span className="text-[11px] font-bold text-slate-400 block mb-2">
              All Passengers on this PNR:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {passenger.passengersList.map((p) => (
                <div key={p.number} className="bg-white/8 rounded-xl p-2 text-xs flex items-center justify-between">
                  <span className="text-slate-300 font-medium">Passenger {p.number}</span>
                  <span className="font-mono font-bold text-[#4ade80]">
                    {p.coach}-{p.seat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
