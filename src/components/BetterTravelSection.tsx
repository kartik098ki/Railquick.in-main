"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { MapPin, ShieldCheck, Train } from "lucide-react";

const PILL_STATS = [
  {
    value: "100% MRP",
    label: "normal retail rate",
    icon: ShieldCheck,
    mobileClass: "-rotate-1 -ml-1 z-10",
  },
  {
    value: "Delhi",
    label: "station berth service",
    icon: MapPin,
    mobileClass: "rotate-1 ml-1 -mt-1.5 z-20",
  },
  {
    value: "Coach Berth",
    label: "straight to your seat",
    icon: Train,
    mobileClass: "-rotate-1 -mt-1.5 z-30",
  },
];

export default function BetterTravelSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  const leftY = useTransform(smoothScroll, [0, 1], [-12, 14]);
  const rightTopY = useTransform(smoothScroll, [0, 1], [12, -12]);
  const rightBotY = useTransform(smoothScroll, [0, 1], [-10, 12]);

  return (
    <section
      ref={sectionRef}
      className="py-10 sm:py-22 bg-gradient-to-b from-[#effaf3] via-[#f6fcf8] to-[#ffffff] rounded-t-[28px] sm:rounded-t-[44px] relative overflow-hidden"
    >
      {/* Subtle Ambient Architectural Curves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 460"
        className="absolute inset-0 w-full h-full pointer-events-none select-none opacity-80"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M-40 90 C130 40, 220 220, 40 310 C-60 360, 80 450, 230 410"
          stroke="#bbf7d0"
          strokeWidth="1.2"
        />
        <path
          d="M1240 80 C1050 20, 990 190, 1140 280 C1230 335, 1110 430, 940 390"
          stroke="#bbf7d0"
          strokeWidth="1.2"
        />
      </svg>

      {/* Left: Chargers & Wireless Earbuds Bundle */}
      <motion.div
        aria-hidden="true"
        style={{ y: leftY }}
        className="flex items-center justify-center absolute -left-2 sm:left-6 lg:left-16 top-2 sm:top-1/2 sm:-translate-y-1/2 -rotate-[7deg] w-[84px] sm:w-44 lg:w-54 pointer-events-none select-none z-0 will-change-transform"
      >
        <div className="absolute inset-3 rounded-full bg-emerald-200/35 blur-2xl" />
        <img
          src="/images/cutout-tech-earbuds.png"
          alt="Fast wall charger, braided USB-C cable and wireless earbuds"
          className="relative w-full h-auto mix-blend-multiply opacity-90"
        />
      </motion.div>

      {/* Top-Right: Chilled Snacks, Water & Wafers */}
      <motion.div
        aria-hidden="true"
        style={{ y: rightTopY }}
        className="flex items-center justify-center absolute -right-2 sm:right-6 lg:right-16 top-2 sm:top-10 rotate-[7deg] w-[84px] sm:w-44 lg:w-52 pointer-events-none select-none z-0 will-change-transform"
      >
        <div className="absolute inset-3 rounded-full bg-amber-100/50 blur-2xl" />
        <img
          src="/images/cutout-snacks-hd.png"
          alt="Chilled water, chips and wafers"
          className="relative w-full h-auto mix-blend-multiply opacity-90"
        />
      </motion.div>

      {/* Bottom-Right: Paracetamol & ORS Electrolytes */}
      <motion.div
        aria-hidden="true"
        style={{ y: rightBotY }}
        className="hidden sm:flex items-center justify-center absolute right-8 lg:right-20 bottom-8 w-36 lg:w-44 pointer-events-none select-none z-0 will-change-transform"
      >
        <div className="absolute inset-3 rounded-full bg-emerald-100/50 blur-2xl" />
        <img
          src="/images/real-v12-right-meds.png"
          alt="Paracetamol and ORS packs"
          className="relative w-full h-auto mix-blend-multiply opacity-85"
        />
      </motion.div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-11 sm:pt-0 text-center relative z-10">
        <div>
          <h2 className="text-[26px] sm:text-5xl lg:text-[56px] font-black text-[#16a34a] tracking-[-0.035em] leading-[1.06] mb-3 sm:mb-4 px-1 sm:px-0">
            Better essentials for
            <br />
            more passengers
          </h2>

          <p className="text-[12.5px] sm:text-base lg:text-[17.5px] text-slate-600 font-medium max-w-lg mx-auto leading-relaxed mb-6 sm:mb-12 px-1 sm:px-0">
            For every overnight train or express ride, get{" "}
            <strong className="font-black text-slate-900">sealed water</strong>,{" "}
            <strong className="font-black text-slate-900">OTC medicines</strong>,{" "}
            <strong className="font-black text-slate-900">fast chargers &amp; earbuds</strong> right at your berth.
          </p>
        </div>

        {/* Desktop: Elevated Horizontal White Metrics Pill Bar */}
        <div className="hidden sm:grid max-w-3xl mx-auto bg-white rounded-full border border-emerald-100/90 shadow-[0_14px_40px_rgba(15,23,42,0.07)] px-8 py-5 grid-cols-3 divide-x divide-slate-100">
          {PILL_STATS.map((item) => (
            <div key={item.value} className="flex items-center justify-center gap-4 px-5">
              <div className="text-left">
                <p className="text-2xl font-black text-slate-900 leading-none tracking-tight">
                  {item.value}
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">{item.label}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-[#16a34a] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
            </div>
          ))}
        </div>

        {/* Mobile: Sleek Stacked Proof Cards */}
        <div className="sm:hidden max-w-[285px] mx-auto pt-1 pb-2 flex flex-col items-center">
          {PILL_STATS.map((item) => (
            <div
              key={item.value}
              className={`w-[244px] bg-white rounded-2xl border border-emerald-100 shadow-[0_10px_26px_rgba(15,23,42,0.07)] px-4 py-3 flex items-center justify-between ${item.mobileClass}`}
            >
              <div className="text-left">
                <p className="text-[19px] font-black text-slate-900 leading-none tracking-tight">
                  {item.value}
                </p>
                <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{item.label}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 text-[#16a34a] flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
