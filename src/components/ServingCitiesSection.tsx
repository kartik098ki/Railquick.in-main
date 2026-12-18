"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, X, Train, ArrowRight, BellRing } from "lucide-react";

interface StationCityCard {
  name: string;
  sub: string;
  href?: string;
  active: boolean;
  landmarkImg: string;
  landmarkAlt: string;
}

const CITY_CARDS: StationCityCard[] = [
  {
    name: "Delhi",
    sub: "New Delhi & Delhi Stations",
    href: "/cities",
    active: true,
    landmarkImg: "/images/landmark-delhi.png",
    landmarkAlt: "Delhi India Gate and Qutub Minar architectural line illustration",
  },
  {
    name: "Mumbai",
    sub: "CSMT · Mumbai Central · LTT",
    active: false,
    landmarkImg: "/images/landmark-mumbai.png",
    landmarkAlt: "Mumbai Taj Mahal Palace and Gateway of India line illustration",
  },
  {
    name: "Bengaluru",
    sub: "KSR Bengaluru · Yesvantpur",
    active: false,
    landmarkImg: "/images/landmark-bengaluru.png",
    landmarkAlt: "Bengaluru Vidhana Soudha architectural line illustration",
  },
  {
    name: "Pune",
    sub: "Pune Junction Railway Hub",
    active: false,
    landmarkImg: "/images/landmark-pune.png",
    landmarkAlt: "Pune Shaniwar Wada fortress architectural line illustration",
  },
];

export default function ServingCitiesSection() {
  const [comingSoonCity, setComingSoonCity] = useState<StationCityCard | null>(null);
  const [showRunningTrainModal, setShowRunningTrainModal] = useState(false);

  return (
    <section className="py-9 sm:py-20 bg-[#f3fbf6] rounded-t-[28px] sm:rounded-t-[44px] relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto mb-5 sm:mb-11">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-200/90 text-[11px] font-black uppercase tracking-[0.16em] text-[#091a11] shadow-2xs mb-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 16"
              className="w-4 h-3 rounded-[2px] border border-slate-200/80 shrink-0"
            >
              <rect width="24" height="5.33" y="0" fill="#FF9933" />
              <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
              <rect width="24" height="5.33" y="10.67" fill="#138808" />
              <circle cx="12" cy="8" r="1.85" fill="none" stroke="#000080" strokeWidth="0.7" />
              <circle cx="12" cy="8" r="0.45" fill="#000080" />
            </svg>
            <span>India</span>
          </div>
          <h2 className="text-[24px] sm:text-4xl lg:text-[46px] font-black text-[#09090b] tracking-[-0.035em] leading-[1.1]">
            Serving Train Passengers{" "}
            <span className="text-[#16a34a] font-serif italic font-bold">
              Across India
            </span>
          </h2>
          <p className="mt-1.5 sm:mt-2.5 text-[11.5px] sm:text-[15px] text-slate-600 font-medium max-w-xl mx-auto">
            Verified station runners delivering at platform halts with direct coach-door handoffs.
          </p>
        </div>

        {/* 2x2 Clean Architectural Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 lg:gap-5 max-w-4xl mx-auto">
          {CITY_CARDS.map((city) => {
            const cardInner = (
              <div
                className="relative bg-gradient-to-r from-[#effaf3] via-white to-white rounded-[16px] sm:rounded-[18px] border border-emerald-100/90 shadow-[0_6px_22px_rgba(15,23,42,0.045)] group-hover:shadow-[0_16px_36px_rgba(22,163,74,0.14)] group-hover:border-emerald-300 transition-all duration-200 overflow-hidden flex flex-row items-center justify-between h-[88px] sm:h-[138px] lg:h-[146px] pl-4 sm:pl-8 active:scale-[0.985]"
              >
                <div className="relative z-10 text-left pr-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[17.5px] sm:text-[22px] lg:text-[24px] font-semibold text-[#111827] tracking-tight whitespace-nowrap">
                      {city.name}
                    </span>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-slate-800 stroke-[2.2] transition-transform group-hover:translate-x-0.5 shrink-0" />
                  </div>
                  <p className="text-[11px] font-bold mt-1 whitespace-nowrap">
                    {city.active ? (
                      <span className="inline-flex items-center gap-1.5 text-[#15803d]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                        Live Service
                      </span>
                    ) : (
                      <span className="text-slate-400 font-semibold">Coming Soon</span>
                    )}
                  </p>
                </div>

                {/* Intricate Emerald Architectural Skyline Illustration */}
                <div className="relative z-0 h-full w-[58%] sm:w-[60%] flex items-end justify-end shrink-0 pointer-events-none pr-1">
                  <img
                    src={city.landmarkImg}
                    alt={city.landmarkAlt}
                    className="h-[92%] w-auto object-contain object-right-bottom group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
              </div>
            );

            const wrapperClass = "block group";

            if (city.href) {
              return (
                <Link key={city.name} href={city.href} className={wrapperClass}>
                  {cardInner}
                </Link>
              );
            }

            return (
              <button
                key={city.name}
                type="button"
                onClick={() => setComingSoonCity(city)}
                className={`${wrapperClass} w-full text-left cursor-pointer`}
              >
                {cardInner}
              </button>
            );
          })}
        </div>

        {/* Running Trains Card matching Delhi / City Card style — click shows inside-train photo */}
        <div className="mt-2.5 sm:mt-4 lg:mt-5 max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => setShowRunningTrainModal(true)}
            className="w-full group text-left cursor-pointer block"
          >
            <div
              className="relative bg-gradient-to-r from-[#effaf3] via-white to-white rounded-[16px] sm:rounded-[18px] border border-emerald-100/90 shadow-[0_6px_22px_rgba(15,23,42,0.045)] group-hover:shadow-[0_16px_36px_rgba(22,163,74,0.14)] group-hover:border-emerald-300 transition-all duration-200 overflow-hidden flex flex-row items-center justify-between h-[94px] sm:h-[138px] lg:h-[146px] pl-4 sm:pl-8 active:scale-[0.985]"
            >
              <div className="relative z-10 text-left pr-2 flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-[16px] sm:text-[22px] lg:text-[24px] font-semibold text-[#111827] tracking-tight leading-tight whitespace-nowrap">
                    Inside Running Trains
                  </span>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-slate-800 stroke-[2.2] transition-transform group-hover:translate-x-0.5 shrink-0" />
                </div>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 mt-0.5 sm:mt-1 leading-snug">
                  Delivering directly inside moving express coaches · Coming Soon
                </p>
              </div>

              <div className="relative z-0 h-full w-[34%] sm:w-[40%] shrink-0 overflow-hidden">
                <img
                  src="/images/running-train-delivery.jpg"
                  alt="RailQuick runner handing sealed kraft bag to seated passenger inside train"
                  className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-300"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-white via-white/70 to-transparent pointer-events-none"
                />
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Running Train Photo Modal (Clean Photo + Details matching City Cards) */}
      {showRunningTrainModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md"
          onClick={() => setShowRunningTrainModal(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white rounded-[28px] max-w-lg w-full overflow-hidden shadow-2xl border border-emerald-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowRunningTrainModal(false)}
              aria-label="Close modal"
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
              <img
                src="/images/running-train-delivery.jpg"
                alt="RailQuick runner delivering sealed kraft bag to passenger inside a moving train coach"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-white">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16a34a] text-white text-[10.5px] font-black uppercase tracking-wider shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse" />
                  Inside Running Trains · Pilot Next
                </span>
              </div>
            </div>

            <div className="p-6 text-left">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-2">
                Delivering Right Inside Running Trains
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed mb-4">
                Beyond station halts, RailQuick&rsquo;s upcoming onboard model brings compact supply dispatches directly down moving coach aisles &mdash; straight to your berth while your express train is in motion.
              </p>

              <div className="grid grid-cols-3 gap-2 mb-5">
                <div className="rounded-xl bg-[#f4fbf7] border border-emerald-100 p-2.5 text-center">
                  <p className="text-[11px] font-black text-[#15803d]">Chilled Water</p>
                  <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Bisleri &amp; ORS</p>
                </div>
                <div className="rounded-xl bg-[#f4fbf7] border border-emerald-100 p-2.5 text-center">
                  <p className="text-[11px] font-black text-[#15803d]">OTC Care</p>
                  <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Wipes &amp; Meds</p>
                </div>
                <div className="rounded-xl bg-[#f4fbf7] border border-emerald-100 p-2.5 text-center">
                  <p className="text-[11px] font-black text-[#15803d]">Coach Berth</p>
                  <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Zero Stop Rush</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href="/cities"
                  onClick={() => setShowRunningTrainModal(false)}
                  className="flex-1 h-11 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Train className="w-4 h-4" />
                  <span>Explore ANVT Delhi Service</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setShowRunningTrainModal(false)}
                  className="h-11 px-6 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Coming Soon City Modal */}
      {comingSoonCity && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          onClick={() => setComingSoonCity(null)}
        >
          <div
            className="bg-white rounded-[28px] max-w-md w-full overflow-hidden shadow-2xl border border-emerald-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setComingSoonCity(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/90 border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-gradient-to-b from-[#f2fbf6] to-white pt-8 pb-4 px-6 text-center border-b border-emerald-100/70">
              <div className="w-56 h-28 mx-auto mb-2 flex items-center justify-center">
                <img
                  src={comingSoonCity.landmarkImg}
                  alt={comingSoonCity.landmarkAlt}
                  className="max-h-full w-auto object-contain"
                />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[11px] font-black uppercase tracking-wider">
                <BellRing className="w-3 h-3" /> {comingSoonCity.name}
              </span>
            </div>

            <div className="p-6 sm:p-7 text-center">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
                We Are Coming Soon
              </h3>
              <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
                RailQuick seat-side essentials delivery is launching soon across major railway stations in{" "}
                <strong className="text-slate-900">{comingSoonCity.name}</strong> ({comingSoonCity.sub}). Right now, our live service is operating in New Delhi.
              </p>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href="/cities"
                  onClick={() => setComingSoonCity(null)}
                  className="flex-1 h-11 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Train className="w-4 h-4" />
                  <span>Explore Delhi Service</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setComingSoonCity(null)}
                  className="h-11 px-6 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
