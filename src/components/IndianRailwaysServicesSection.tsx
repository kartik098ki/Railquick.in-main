"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface IndianRailwaysServicesSectionProps {
  onOpenApp: () => void;
}

const DELIVERY_CARDS = [
  {
    title: "TRAVEL ESSENTIALS",
    highlight: "Fast chargers",
    rest: ", snacks & daily needs",
    pill: "SEALED PACKS",
    image: "/images/cutout-essentials-real.png",
    alt: "USB-C fast charger, braided charging cable, chilled mineral water bottle, and biscuit pack",
  },
  {
    title: "MEDICINES",
    highlight: "First aid",
    rest: ", ORS & wellness care",
    pill: "OTC ESSENTIALS",
    image: "/images/cutout-medicines-real.png",
    alt: "Travel first-aid kit, cough relief syrup bottle, ORS hydration sachet, and tablet blister",
  },
  {
    title: "CITY SPECIAL ITEMS",
    highlight: "Sweets, bites",
    rest: " & local gifts",
    pill: "REGIONAL FAVS",
    image: "/images/cutout-city-real.png",
    alt: "Festive Indian sweet hamper, besan laddoos, Agra petha in brass bowl, and namkeen bhujia",
  },
];

export default function IndianRailwaysServicesSection({
  onOpenApp,
}: IndianRailwaysServicesSectionProps) {
  return (
    <section
      id="services"
      className="pt-6 pb-14 sm:py-20 bg-gradient-to-b from-[#f4faf6] via-[#ffffff] to-[#ffffff] rounded-t-[28px] sm:rounded-t-[44px] -mt-3 sm:-mt-4 relative z-10 overflow-hidden"
    >
      {/* Desktop Left Tilted Brown Kraft Bag Peeking Out of Left Edge (Shows Upper Logo & Items Cleanly) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: -48, y: 8, rotate: 12 }}
        whileInView={{ opacity: 1, x: 0, y: 0, rotate: 20 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ type: "spring", stiffness: 250, damping: 22, mass: 0.7 }}
        className="hidden md:block absolute -left-14 lg:-left-12 xl:-left-10 top-6 lg:top-7 w-[210px] lg:w-[244px] xl:w-[266px] pointer-events-none select-none z-0"
      >
        <img
          src="/images/cutout-kraft-bag-railquick.png"
          alt="RailQuick branded brown kraft delivery bag with water bottle and travel snacks"
          className="w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.16)]"
        />
      </motion.div>

      {/* Desktop Bottom-Right Meds & ORS Sliding In from Right Edge */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: 64, y: 18, rotate: 14 }}
        whileInView={{ opacity: 1, x: 0, y: 0, rotate: 6 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ type: "spring", stiffness: 250, damping: 22, mass: 0.7, delay: 0.05 }}
        className="hidden md:block absolute right-1 lg:right-5 xl:right-10 bottom-6 lg:bottom-8 w-[155px] lg:w-[195px] xl:w-[220px] pointer-events-none select-none z-0"
      >
        <img
          src="/images/real-v12-right-meds.png"
          alt=""
          className="w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.14)]"
        />
      </motion.div>

      {/* Mobile Upper-Left Tilted Brown Kraft Bag Peeking From Left Edge & Bottom-Right Meds */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: -24, rotate: 12 }}
        whileInView={{ opacity: 1, x: 0, rotate: 20 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
        className="md:hidden absolute -left-5 top-1.5 w-[76px] pointer-events-none select-none z-0"
      >
        <img
          src="/images/cutout-kraft-bag-railquick.png"
          alt=""
          className="w-full h-auto object-contain drop-shadow-[0_10px_18px_rgba(15,23,42,0.15)]"
        />
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: 38, rotate: 14 }}
        whileInView={{ opacity: 1, x: 0, rotate: 6 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ type: "spring", stiffness: 280, damping: 22, delay: 0.05 }}
        className="md:hidden absolute -right-2 bottom-2.5 w-[86px] pointer-events-none select-none z-0"
      >
        <img
          src="/images/real-v12-right-meds.png"
          alt=""
          className="w-full h-auto object-contain drop-shadow-[0_8px_16px_rgba(15,23,42,0.12)]"
        />
      </motion.div>

      <div className="max-w-[920px] mx-auto px-4 sm:px-6 relative z-10">
        {/* Bold Editorial Heading with Vivid Yellow Block Highlight Behind "INDIAN RAILWAYS" */}
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-10 pt-0 pl-8 pr-2 sm:px-0">
          <p className="text-[10.5px] sm:text-xs font-black uppercase tracking-[0.22em] text-[#15803d] leading-none mb-2">
            What We Deliver
          </p>
          <h2 className="text-[24px] sm:text-[42px] lg:text-[46px] font-extrabold text-[#0f172a] tracking-[-0.035em] leading-[1.15] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
            <span>Built for</span>
            <span className="inline-block bg-[#fde047] text-[#09090b] font-black uppercase tracking-[-0.025em] px-3 sm:px-4 py-0.5 sm:py-1 -rotate-1 rounded-[8px] shadow-[0_6px_18px_rgba(250,204,21,0.34)]">
              Indian Railways
            </span>
          </h2>
        </div>

        {/* Desktop: 3 Single-Layer Outer Cards */}
        <div className="hidden sm:grid grid-cols-3 gap-4 lg:gap-5">
          {DELIVERY_CARDS.map((card, i) => (
            <motion.button
              key={card.title}
              type="button"
              onClick={onOpenApp}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, delay: i * 0.06, ease: "easeOut" }}
              className="group relative bg-white rounded-[24px] pt-5 px-5 pb-4 min-h-[276px] lg:min-h-[294px] text-left border border-emerald-100/90 shadow-[0_12px_34px_rgba(15,23,42,0.06)] hover:shadow-[0_22px_46px_rgba(22,163,74,0.14)] hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
            >
              <div>
                <h3 className="text-[15.5px] lg:text-[17px] font-black tracking-[-0.02em] text-[#0f172a] leading-tight">
                  {card.title}
                </h3>
                <p className="mt-1 text-[12.5px] lg:text-[13px] text-slate-500 font-medium leading-snug">
                  <strong className="font-bold text-[#0f172a]">{card.highlight}</strong>
                  {card.rest}
                </p>

                <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ecfdf5] group-hover:bg-[#16a34a] border border-emerald-200/80 text-[10px] font-black uppercase tracking-[0.09em] text-[#15803d] group-hover:text-white transition-colors">
                  {card.pill}
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>

              <div className="w-full h-[142px] lg:h-[156px] flex items-end justify-center mt-2">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="max-h-full w-auto object-contain group-hover:scale-[1.06] transition-transform duration-300 drop-shadow-[0_12px_18px_rgba(15,23,42,0.09)]"
                />
              </div>
            </motion.button>
          ))}
        </div>

        {/* Mobile: 2 Compact Cards Row 1 (Side-Slide In) + 1 Wide Featured Card Row 2 */}
        <div className="sm:hidden grid grid-cols-2 gap-2.5">
          {DELIVERY_CARDS.slice(0, 2).map((card, idx) => (
            <motion.button
              key={card.title}
              type="button"
              onClick={onOpenApp}
              initial={{ opacity: 0, x: idx === 0 ? -36 : 36 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="group bg-white rounded-[20px] pt-3.5 px-3 pb-2.5 text-left border border-emerald-100/90 shadow-[0_8px_22px_rgba(15,23,42,0.055)] active:scale-[0.98] flex flex-col justify-between min-h-[196px] overflow-hidden"
            >
              <div>
                <h3 className="text-[12.5px] font-black tracking-[-0.02em] text-[#0f172a] leading-tight">
                  {card.title}
                </h3>
                <p className="mt-0.5 text-[10.5px] text-slate-500 font-medium leading-snug line-clamp-2">
                  <strong className="font-bold text-[#0f172a]">{card.highlight}</strong>
                  {card.rest}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ecfdf5] border border-emerald-200/80 text-[8.5px] font-black uppercase tracking-wider text-[#15803d]">
                  {card.pill}
                  <ArrowRight className="w-2.5 h-2.5" />
                </span>
              </div>

              <div className="w-full h-[94px] flex items-end justify-center mt-2">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="max-h-full w-auto object-contain drop-shadow-[0_8px_14px_rgba(15,23,42,0.09)]"
                />
              </div>
            </motion.button>
          ))}

          {/* Full-Width Horizontal Featured Card Below in Mobile View */}
          {(() => {
            const featured = DELIVERY_CARDS[2];
            return (
              <motion.button
                type="button"
                onClick={onOpenApp}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.08 }}
                className="col-span-2 group bg-white rounded-[20px] p-4 text-left border border-emerald-100/90 shadow-[0_8px_24px_rgba(15,23,42,0.055)] active:scale-[0.99] flex items-center justify-between gap-3 overflow-hidden"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="text-[14px] font-black tracking-[-0.02em] text-[#0f172a] leading-tight">
                    {featured.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-500 font-medium leading-snug">
                    <strong className="font-bold text-[#0f172a]">{featured.highlight}</strong>
                    {featured.rest}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ecfdf5] border border-emerald-200/80 text-[9px] font-black uppercase tracking-wider text-[#15803d]">
                    {featured.pill}
                    <ArrowRight className="w-2.5 h-2.5" />
                  </span>
                </div>

                <div className="w-[44%] h-[96px] flex items-center justify-center shrink-0">
                  <img
                    src={featured.image}
                    alt={featured.alt}
                    className="max-h-full w-auto object-contain drop-shadow-[0_8px_14px_rgba(15,23,42,0.1)]"
                  />
                </div>
              </motion.button>
            );
          })()}
        </div>
      </div>
    </section>
  );
}
