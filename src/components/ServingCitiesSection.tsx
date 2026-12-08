"use client";

import React, { useState } from "react";
import Link from "next/link";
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

  return (
    <section className="py-14 sm:py-20 bg-[#f3fbf6] rounded-t-[28px] sm:rounded-t-[44px] relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-11">
          <h2 className="text-[28px] sm:text-4xl lg:text-[46px] font-black text-[#18181b] tracking-[-0.03em] leading-[1.12]">
            Serving Train Stations{" "}
            <span className="text-[#16a34a]">Across India</span>
          </h2>
        </div>

        {/* 2x2 Clean Architectural Cards Matching Exact Wide Illustration Proportions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 max-w-4xl mx-auto">
          {CITY_CARDS.map((city) => {
            const cardInner = (
              <div className="relative bg-gradient-to-r from-[#effaf3] via-white to-white rounded-[18px] border border-emerald-100/90 shadow-[0_6px_22px_rgba(15,23,42,0.045)] group-hover:shadow-[0_16px_36px_rgba(22,163,74,0.14)] group-hover:border-emerald-300 transition-all duration-200 overflow-hidden flex flex-row items-center justify-between h-[112px] sm:h-[138px] lg:h-[146px] pl-6 sm:pl-8 active:scale-[0.985]">
                <div className="relative z-10 text-left pr-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[20px] sm:text-[22px] lg:text-[24px] font-semibold text-[#111827] tracking-tight whitespace-nowrap">
                      {city.name}
                    </span>
                    <ChevronRight className="w-5 h-5 text-slate-800 stroke-[2.2] transition-transform group-hover:translate-x-0.5 shrink-0" />
                  </div>
                  <p className="text-[11px] font-bold mt-1 whitespace-nowrap">
                    {city.active ? (
                      <span className="inline-flex items-center gap-1.5 text-[#15803d]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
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
                    className="h-[92%] w-auto object-contain object-right-bottom"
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
      </div>

      {/* Coming Soon Modal */}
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
