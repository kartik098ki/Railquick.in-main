"use client";

import React from "react";
import { motion } from "framer-motion";

const REASONS = [
  {
    sticker: "/images/sticker-no-overpricing.png",
    alt: "Zero overpricing printed MRP sticker",
    shortLine: "Zero coach markup, fair retail rate",
    boldPart: "No Overpricing",
  },
  {
    sticker: "/images/sticker-no-platform-rush.png",
    alt: "Relaxed passenger seated inside train coach sticker",
    shortLine: "Stay seated while we run your order",
    boldPart: "Zero Platform Rush",
  },
  {
    sticker: "/images/sticker-sealed-pack.png",
    alt: "Factory-sealed water, snacks and charger pack sticker",
    shortLine: "Fresh sealed items, printed MRP",
    boldPart: "Genuine Quality",
  },
];

export default function WhyThisMomentSection() {
  return (
    <section className="pt-8 pb-12 sm:pt-12 sm:pb-16 bg-white relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Clean Editorial Header — WHY CHOOSE US first, then 23M+ passengers */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.25 }}
          className="text-center max-w-2xl mx-auto mb-7 sm:mb-10"
        >
          <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.24em] text-[#15803d] leading-none mb-2.5">
            WHY CHOOSE US
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0fdf4] border border-emerald-200/90 text-[11px] sm:text-xs font-black text-[#0f172a] tracking-tight mb-3 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
            23M+ passengers travel every day
          </div>
          <h2 className="text-[25px] sm:text-4xl lg:text-[44px] font-black text-[#09090b] tracking-[-0.035em] leading-[1.08]">
            Solved for{" "}
            <span className="text-[#16a34a] font-serif italic font-bold">
              Real Train Struggles
            </span>
          </h2>
          <p className="mt-2.5 text-[12px] sm:text-[15px] text-slate-600 font-medium leading-relaxed max-w-xl mx-auto">
            Brief station stops leave no safe time to step out for{" "}
            <strong className="font-black text-[#09090b]">water, meds, or a charger</strong>{" "}
            — RailQuick brings them right to your seat at{" "}
            <strong className="font-black text-[#15803d]">100% MRP</strong>.
          </p>
        </motion.div>

        {/* Always 1 Horizontal Row (grid-cols-3) on BOTH Mobile & Desktop */}
        <div className="grid grid-cols-3 gap-2 sm:gap-5 items-stretch">
          {REASONS.map((item, i) => (
            <motion.div
              key={item.boldPart}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.24, delay: i * 0.04 }}
              className="group bg-gradient-to-b from-[#f4fbf6] via-[#fbfefc] to-white rounded-[20px] sm:rounded-[28px] border border-emerald-200/75 px-2 py-3.5 sm:p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_38px_rgba(22,163,74,0.13)] hover:border-emerald-300 transition-all flex flex-col items-center justify-between text-center"
            >
              <div className="h-[60px] sm:h-[112px] flex items-center justify-center mb-2 sm:mb-4">
                <img
                  src={item.sticker}
                  alt={item.alt}
                  className="max-h-full w-auto object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_6px_14px_rgba(15,23,42,0.08)]"
                />
              </div>

              <div className="leading-tight">
                <p className="text-[10.5px] sm:text-[15.5px] font-black text-[#09090b] tracking-tight">
                  {item.boldPart}
                </p>
                <p className="text-[8.8px] sm:text-xs text-slate-500 font-semibold mt-1 leading-snug">
                  {item.shortLine}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
