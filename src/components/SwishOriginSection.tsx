"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * Custom contoured die-cut ASAP / AS QUICK AS POSSIBLE sticker matching reference style.
 */
export function AsapQuickSticker({ className = "" }: { className?: string }) {
  return (
    <div
      className={`inline-block select-none -rotate-6 hover:-rotate-2 transition-transform duration-300 ${className}`}
      aria-label="ASAP As Quick As Possible RailQuick sticker"
    >
      <svg
        viewBox="0 0 360 226"
        className="w-[180px] sm:w-[225px] lg:w-[248px] h-auto drop-shadow-[0_12px_24px_rgba(15,23,42,0.16)] overflow-visible"
        role="img"
        aria-hidden="true"
      >
        <g transform="rotate(-7 180 113)">
          <path
            d="M114 34 L244 26 Q266 26 268 48 L302 52 Q314 54 314 70 L328 110 Q332 130 318 144 L318 184 Q314 202 290 202 L58 198 Q36 196 34 176 L32 104 Q32 82 54 80 L96 76 Q96 42 114 34 Z"
            fill="#d9f2df"
            stroke="#d9f2df"
            strokeWidth="26"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M114 34 L244 26 Q266 26 268 48 L302 52 Q314 54 314 70 L328 110 Q332 130 318 144 L318 184 Q314 202 290 202 L58 198 Q36 196 34 176 L32 104 Q32 82 54 80 L96 76 Q96 42 114 34 Z"
            fill="#ffffff"
            stroke="#ffffff"
            strokeWidth="15"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <rect x="118" y="24" width="104" height="36" rx="18" fill="#fceb33" stroke="#111827" strokeWidth="2.4" />
          <text x="170" y="48.5" textAnchor="middle" fill="#111827" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="800" fontSize="20" letterSpacing="0.8">
            ASAP
          </text>
          <text x="55" y="108" textAnchor="middle" fill="#09090b" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="19" transform="rotate(-4 55 108)">
            AS
          </text>
          <text x="178" y="118" textAnchor="middle" fill="#2aa84a" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontStyle="italic" fontSize="60" letterSpacing="-2">
            QUICK
          </text>
          <text x="298" y="95" textAnchor="middle" fill="#09090b" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="19" transform="rotate(3 298 95)">
            AS
          </text>
          <text x="178" y="174" textAnchor="middle" fill="#2aa84a" fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontStyle="italic" fontSize="58" letterSpacing="-2.2">
            POSSIBLE
          </text>
          <line x1="46" y1="190" x2="294" y2="188" stroke="#2aa84a" strokeWidth="5" strokeLinecap="round" />
          <line x1="158" y1="200" x2="292" y2="196" stroke="#2aa84a" strokeWidth="4.2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

const STORY_STICKERS = [
  {
    src: "/images/story-sticker-stall.png",
    alt: "RailQuick team sourcing station travel supplies at platform stall",
    desktopClass: "lg:left-6 xl:left-14 top-8 -rotate-6 w-[142px] xl:w-[168px]",
    delay: 0.04,
  },
  {
    src: "/images/story-sticker-coach.png",
    alt: "RailQuick delivery runner walking through train coach carrying kraft bag",
    desktopClass: "lg:left-10 xl:left-20 bottom-8 rotate-6 w-[112px] xl:w-[132px]",
    delay: 0.1,
  },
  {
    src: "/images/story-sticker-minister.png",
    alt: "RailQuick founder showcasing rail delivery initiative with railway leadership",
    desktopClass: "lg:right-8 xl:right-16 top-8 rotate-6 w-[118px] xl:w-[136px]",
    delay: 0.07,
  },
  {
    src: "/images/story-sticker-berth.png",
    alt: "RailQuick runner handing parcel directly to seated passenger on sleeper berth",
    desktopClass: "lg:right-6 xl:right-14 bottom-8 -rotate-6 w-[146px] xl:w-[168px]",
    delay: 0.13,
  },
];

export default function SwishOriginSection() {
  return (
    <section className="pt-11 pb-10 sm:pt-14 sm:pb-14 bg-white relative overflow-hidden">
      {/* Subtle Horizontal Hairline Separating Reviews from Brand Story */}
      <div className="max-w-xl mx-auto px-8 mb-8 sm:mb-10">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-emerald-200/80 to-transparent" />
      </div>

      <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center relative z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ecfdf5] border border-emerald-200/90 text-[10.5px] font-black uppercase tracking-[0.18em] text-[#15803d] mb-4">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
          <span>Our Purpose</span>
        </div>

        {/* Clean Unboxed Editorial Manifesto */}
        <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.25 }}
            className="text-[20px] sm:text-[26px] lg:text-[30px] font-black text-[#09090b] tracking-[-0.03em] leading-[1.32] mb-5 max-w-2xl mx-auto"
          >
            RailQuick was built to make{" "}
            <span className="font-serif italic font-bold text-[#15803d] underline decoration-emerald-300/80 decoration-[3px] underline-offset-[6px]">
              train journeys more convenient
            </span>{" "}
            by bringing everyday essentials right to passengers&rsquo; coaches.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.25, delay: 0.04 }}
            className="text-[14.5px] sm:text-[16.5px] lg:text-[17.5px] text-slate-600 font-medium leading-[1.85] max-w-[650px] mx-auto"
          >
            From drinking water, snacks and chargers to urgent medicines, personal
            hygiene and other travel necessities, passengers can get what they need
            without rushing through crowded platforms or stepping off their train
            &mdash; where there is always the{" "}
            <strong className="font-extrabold text-slate-900">
              fear the train might leave without you
            </strong>{" "}
            or not even knowing where to find urgent items on unfamiliar stations.
            Every order is carefully packed in{" "}
            <span className="font-extrabold text-[#09090b] bg-amber-100/75 px-1.5 py-0.5 rounded-md">
              Carry bags
            </span>{" "}
            and personally delivered to the{" "}
            <span className="font-extrabold text-[#15803d] underline decoration-emerald-200 decoration-2 underline-offset-4">
              passenger&rsquo;s train seat
            </span>{" "}
            at designated railway stations during the train&rsquo;s scheduled halt.{" "}
            <strong className="font-black text-[#09090b]">
              No unnecessary markups, no middlemen
            </strong>{" "}
            &mdash; just a simpler, more convenient way to access essentials while
            travelling.
          </motion.p>

          {/* Editorial Ornament Divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0.5 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.22, delay: 0.06 }}
            className="flex items-center justify-center gap-3 mt-7 mb-5"
          >
            <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-r from-transparent to-emerald-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
            <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-l from-transparent to-emerald-300" />
          </motion.div>

          {/* Showcase Serif-Italic Signature Quote */}
          <motion.blockquote
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.25, delay: 0.08 }}
            className="relative inline-block max-w-2xl mx-auto px-2 sm:px-4"
          >
            <p className="font-serif italic text-[20px] sm:text-[28px] lg:text-[31px] font-bold text-[#09090b] leading-[1.3] tracking-[-0.015em]">
              <span className="text-[#16a34a] text-[26px] sm:text-[34px] leading-none mr-1">&ldquo;</span>
              Your essentials,{" "}
              <span className="text-[#15803d]">
                delivered right to your train seat.
              </span>
              <span className="text-[#16a34a] text-[26px] sm:text-[34px] leading-none ml-1">&rdquo;</span>
            </p>
          </motion.blockquote>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.22, delay: 0.1 }}
            className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-7"
          >
            {[
              "100% Printed MRP",
              "In Running Train",
              "Direct Coach Handoff",
            ].map((pill) => (
              <span
                key={pill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f6fbf8] border border-emerald-200/80 text-[11px] sm:text-xs font-extrabold text-slate-700 shadow-2xs"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
                <span>{pill}</span>
              </span>
            ))}
          </motion.div>
      </div>
    </section>
  );
}
