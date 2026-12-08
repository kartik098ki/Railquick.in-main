"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Train,
  Zap,
  Pill,
  Sparkles,
  BatteryCharging,
  Clock,
  Star,
} from "lucide-react";

interface AppShowcaseSectionProps {
  onOpenApp: (defaultCity?: string) => void;
}

const APP_FEATURES = [
  {
    icon: Train,
    title: "Live PNR & Berth Sync",
    desc: "Auto-tracks coach & upcoming platform arrival.",
  },
  {
    icon: ShieldCheck,
    title: "100% Printed MRP",
    desc: "Bisleri, Haldiram's & Dettol—zero station markup.",
  },
  {
    icon: Pill,
    title: "OTC Meds & First Aid",
    desc: "Paracetamol, ORS, balm & bandages on train.",
  },
  {
    icon: Sparkles,
    title: "City Special Items",
    desc: "Agra Petha, sweets & local treats packed fresh.",
  },
  {
    icon: BatteryCharging,
    title: "Chargers & Comfort",
    desc: "Fast USB-C cables, power banks & hygiene kits.",
  },
  {
    icon: Zap,
    title: "10-Min Coach Handoff",
    desc: "Verified runners meet your exact coach door.",
  },
];

export default function AppShowcaseSection({ onOpenApp }: AppShowcaseSectionProps) {
  return (
    <section className="py-16 sm:py-22 bg-gradient-to-b from-white via-[#f5fbf8] to-white relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & 6-Card Feature Bento Grid */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-xs font-extrabold uppercase tracking-wider mb-4">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
              <span>Anand Vihar (ANVT) Live • Express Seat Delivery</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-[1.12] mb-4">
              Order Everything Your Seat Needs{" "}
              <span className="text-[#16a34a]">In One Tap</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0 mb-6">
              Sync your PNR number to unlock live platform halt tracking, order sealed drinking water, OTC medicines, electronics, snacks, or local city specials—delivered straight to your berth before departure.
            </p>

            {/* Rich 6-Card Bento Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 text-left">
              {APP_FEATURES.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-emerald-100 shadow-[0_4px_18px_rgba(15,23,42,0.04)] hover:border-emerald-300 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#16a34a] flex items-center justify-center shrink-0">
                    <item.icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
              <button
                type="button"
                onClick={() => onOpenApp("ANVT, New Delhi")}
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-gradient-to-b from-[#22c55e] via-[#16a34a] to-[#15803d] hover:from-[#16a34a] hover:to-[#166534] text-white font-bold text-sm sm:text-base shadow-[0_10px_28px_rgba(22,163,74,0.32)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Open App</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/pnr"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white hover:bg-emerald-50/70 text-slate-900 font-bold text-sm sm:text-base border border-emerald-200 shadow-2xs transition-all text-center"
              >
                Check Live PNR
              </Link>
            </div>
          </div>

          {/* Right Realistic Phone Showcase with Real App Screenshot & Multi-Badge Telemetry */}
          <div className="lg:col-span-5 flex items-center justify-center relative py-4">
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-emerald-400/14 blur-3xl pointer-events-none" />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="relative"
            >
              {/* Floating Top-Left Coach Badge */}
              <div className="hidden sm:flex items-center gap-2 bg-white rounded-2xl px-3.5 py-2.5 shadow-[0_14px_34px_rgba(15,23,42,0.12)] border border-emerald-100 absolute -left-14 top-14 z-20">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a] animate-pulse" />
                <div className="text-left">
                  <p className="text-[11px] font-black text-slate-900">Coach B4 • Seat 32</p>
                  <p className="text-[10px] text-emerald-700 font-bold">On Time • ANVT Active</p>
                </div>
              </div>

              {/* Floating Mid-Left Halt Badge */}
              <div className="hidden sm:flex items-center gap-2 bg-white rounded-2xl px-3 py-2 shadow-[0_14px_34px_rgba(15,23,42,0.12)] border border-emerald-100 absolute -left-12 bottom-36 z-20">
                <Clock className="w-4 h-4 text-[#16a34a] shrink-0" />
                <div className="text-left">
                  <p className="text-[10.5px] font-black text-slate-900">Halt-Timed Sync</p>
                  <p className="text-[9.5px] text-slate-500 font-semibold">Delivers before departure</p>
                </div>
              </div>

              {/* iPhone Frame showing actual app screenshot */}
              <div className="relative w-[248px] sm:w-[274px] rounded-[42px] border-[8px] border-[#111827] bg-white shadow-[0_28px_64px_rgba(15,23,42,0.20)] overflow-hidden">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4.5 bg-[#111827] rounded-full z-30" />
                <img
                  src="/images/app-screenshot.png"
                  alt="RailQuick Mobile App Interface showing PNR sync and train essentials catalog"
                  className="w-full h-auto block select-none"
                />
              </div>

              {/* Floating Top-Right Rating Pill */}
              <div className="hidden sm:flex items-center gap-1.5 bg-white rounded-2xl px-3.5 py-2 shadow-[0_14px_34px_rgba(15,23,42,0.12)] border border-emerald-100 absolute -right-10 top-24 z-20">
                <Star className="w-4 h-4 fill-[#16a34a] text-[#16a34a]" />
                <div className="text-left">
                  <p className="text-[11px] font-black text-slate-900">4.8+ Rating</p>
                  <p className="text-[9.5px] text-slate-500 font-semibold">600+ orders in 5 days</p>
                </div>
              </div>

              {/* Floating Bottom-Right Printed MRP Pill */}
              <div className="hidden sm:flex items-center gap-2 bg-[#16a34a] text-white rounded-2xl px-4 py-2.5 shadow-[0_14px_34px_rgba(22,163,74,0.34)] absolute -right-12 bottom-20 z-20">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <div className="text-left">
                  <p className="text-[11px] font-black leading-tight">Free Coach Delivery</p>
                  <p className="text-[10px] text-emerald-100 font-medium">100% Printed MRP</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
