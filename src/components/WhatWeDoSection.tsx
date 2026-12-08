"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Train, PackageCheck } from "lucide-react";

interface WhatWeDoSectionProps {
  onOpenApp: (defaultCity?: string) => void;
}

const HIGHLIGHTS = [
  {
    icon: Train,
    title: "Synced with Your PNR & Coach",
    desc: "We match your live running train, expected platform, and exact berth number automatically.",
  },
  {
    icon: PackageCheck,
    title: "Sealed Daily Essentials, Meds & Snacks",
    desc: "Sealed drinking water, Paracetamol, ORS, phone chargers, and city special bites at genuine MRP.",
  },
  {
    icon: ShieldCheck,
    title: "Handed Over Right at Your Berth",
    desc: "Station runners meet you directly at your coach door during scheduled halts with OTP confirmation.",
  },
];

export default function WhatWeDoSection({ onOpenApp }: WhatWeDoSectionProps) {
  return (
    <section className="py-16 sm:py-22 bg-white relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Clear Explanation of What RailQuick Does */}
          <div className="lg:col-span-6 text-left">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-[#16a34a] mb-2.5">
              What We Do
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 tracking-tight leading-[1.12] mb-4">
              Coach-Side Delivery Built for{" "}
              <span className="text-[#16a34a]">Indian Train Journeys</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed mb-7">
              Never step off a brief station halt searching for medicines, phone cables, or drinking water—and never leave your luggage unattended. RailQuick brings essentials right to your train seat.
            </p>

            <div className="space-y-4 mb-8">
              {HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#f6fcf8] border border-emerald-100/90"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200/70 text-[#16a34a] flex items-center justify-center shrink-0 shadow-2xs">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-[15px] font-black text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-600 font-medium mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenApp("ANVT, New Delhi")}
                className="inline-flex items-center justify-center gap-2 h-12 sm:h-[52px] px-7 rounded-full bg-[#16a34a] hover:bg-[#15803d] active:scale-[0.98] text-white font-semibold text-sm sm:text-[15px] shadow-[0_8px_24px_rgba(22,163,74,0.28)] transition-all cursor-pointer"
              >
                <span>Open App</span>
                <ArrowRight className="w-4 h-4 stroke-[2.2]" />
              </button>

              <Link
                href="/pnr"
                className="inline-flex items-center justify-center h-12 sm:h-[52px] px-7 rounded-full bg-white hover:bg-emerald-50/70 text-slate-900 font-semibold text-sm sm:text-[15px] border border-slate-300 transition-all text-center"
              >
                Check Live PNR
              </Link>
            </div>
          </div>

          {/* Right: Real Photography Visual Composition Clearly Showing What We Do */}
          <div className="lg:col-span-6 relative">
            <div className="relative grid grid-cols-12 gap-3.5 items-stretch">
              {/* Primary crisp photo: courier handing package at real Indian Railways coach door */}
              <div className="col-span-12 relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_22px_54px_rgba(15,23,42,0.12)] aspect-[16/10] bg-slate-900">
                <img
                  src="/images/hero-railquick-action-desktop.jpg"
                  alt="Uniformed RailQuick delivery partner handing a sealed package to a passenger at an Indian train coach door"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-white">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Coach-Door Handoff
                    </span>
                    <p className="text-sm sm:text-base font-black leading-tight mt-0.5">
                      Direct from station platform to your coach
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> OTP Verified
                  </span>
                </div>
              </div>

              {/* Lower-left crisp photo: Real Sleeper coach inside delivery */}
              <div className="col-span-6 relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-md aspect-[4/3] bg-slate-900">
                <img
                  src="/images/blog/blog-2.jpg"
                  alt="Delivery partner handing a travel essentials box directly to a passenger inside an Indian train coach"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                <p className="absolute bottom-2.5 left-3 right-3 text-[11px] font-bold text-white leading-snug">
                  Berth-side kit handoff
                </p>
              </div>

              {/* Lower-right crisp photo: Sealed items on actual train seat tray */}
              <div className="col-span-6 relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-md aspect-[4/3] bg-slate-900">
                <img
                  src="/images/blog/blog-4.jpg"
                  alt="Water bottle, fast charger, power bank, wipes and relief items arranged on a real train seat tray"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                <p className="absolute bottom-2.5 left-3 right-3 text-[11px] font-bold text-white leading-snug">
                  Water, chargers &amp; relief
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
