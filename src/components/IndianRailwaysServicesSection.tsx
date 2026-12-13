"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface IndianRailwaysServicesSectionProps {
  onOpenApp: () => void;
}

interface DeliveryCardItem {
  title: string;
  titleLead: string;
  titleAccent?: string;
  highlight: string;
  rest: string;
  pill: string;
  image: string;
  blendWhite: boolean;
  alt: string;
}

const DELIVERY_CARDS: DeliveryCardItem[] = [
  {
    title: "Travel Essentials",
    titleLead: "Travel",
    titleAccent: "Essentials",
    highlight: "Fast chargers",
    rest: ", Bisleri water & cables",
    pill: "ESSENTIALS",
    image: "/images/cutout-essentials-bisleri.jpg",
    blendWhite: true,
    alt: "USB-C fast charger, braided charging cable, Bisleri 1L mineral water bottle, and biscuit pack",
  },
  {
    title: "MEDICINES",
    titleLead: "Medicines",
    highlight: "First aid",
    rest: ", ORS & cough relief",
    pill: "OTC CARE",
    image: "/images/cutout-medicines-v2.jpg",
    blendWhite: true,
    alt: "Travel first-aid kit, cough syrup bottle, WHO ORS hydration sachet, and paracetamol strip",
  },
  {
    title: "HYGIENE ESSENTIALS",
    titleLead: "Hygiene",
    titleAccent: "Essentials",
    highlight: "Sanitizer, wipes",
    rest: " & seat spray",
    pill: "CLEAN & SAFE",
    image: "/images/cutout-hygiene-essentials.jpg",
    blendWhite: true,
    alt: "Hand sanitizer bottle, antibacterial wet wipes, toilet seat sanitizer mist, and pocket tissues",
  },
  {
    title: "CITY SPECIAL ITEMS",
    titleLead: "City Special",
    titleAccent: "Items",
    highlight: "Sweets, bites",
    rest: " & local favourites",
    pill: "REGIONAL FAVS",
    image: "/images/cutout-city-real.png",
    blendWhite: false,
    alt: "Festive Indian sweet hamper, besan laddoos, Agra petha in brass bowl, and namkeen bhujia",
  },
];

export default function IndianRailwaysServicesSection({
  onOpenApp,
}: IndianRailwaysServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  const bagY = useTransform(smoothProgress, [0, 1], [-8, 10]);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="pt-8 pb-9 sm:pt-16 sm:pb-16 bg-gradient-to-b from-[#f4faf6] via-[#ffffff] to-[#ffffff] -mt-2 sm:-mt-3 relative z-10 overflow-hidden"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 relative z-20">
        {/* Bold Editorial Heading Lockup With Integrated Carry Bag on Desktop & Mobile */}
        <div className="relative max-w-4xl mx-auto">
          {/* Desktop Grounded Carry Bag Positioned Cleanly Beside Heading Without Touching Letters */}
          <motion.div
            aria-hidden="true"
            style={{ y: bagY }}
            className="hidden md:flex flex-col items-center absolute left-4 lg:left-7 xl:left-9 -top-1 w-[94px] lg:w-[106px] -rotate-[5deg] pointer-events-none select-none z-10 will-change-transform"
          >
            <div className="absolute inset-2 rounded-full bg-emerald-200/40 blur-2xl" />
            <img
              src="/images/cutout-kraft-bag-railquick.png"
              alt="RailQuick delivery carry bag with water bottle and snacks"
              className="relative w-full h-auto object-contain drop-shadow-[0_14px_18px_rgba(15,23,42,0.16)]"
            />
            <div className="w-16 h-2.5 -mt-1.5 rounded-full bg-slate-900/15 blur-[5px]" />
          </motion.div>

          {/* Mobile Upper-Left Carry Bag */}
          <motion.div
            aria-hidden="true"
            style={{ y: bagY }}
            className="md:hidden absolute left-2 top-3.5 w-[56px] -rotate-[5deg] pointer-events-none select-none z-10 will-change-transform"
          >
            <img
              src="/images/cutout-kraft-bag-railquick.png"
              alt=""
              className="w-full h-auto object-contain drop-shadow-[0_8px_12px_rgba(15,23,42,0.16)]"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.25 }}
            className="text-center max-w-2xl mx-auto mb-6 sm:mb-14 pt-2 sm:pt-4 pl-10 pr-2 sm:px-0"
          >
          <p className="text-[10.5px] sm:text-xs font-black uppercase tracking-[0.24em] text-[#15803d] leading-none mb-2.5">
            What We Deliver
          </p>
          <h2 className="text-[25px] sm:text-[42px] lg:text-[46px] font-black text-[#0f172a] tracking-[-0.035em] leading-[1.15] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5">
            <span>Built for</span>
            <span className="inline-block bg-[#fde047] text-[#09090b] font-black uppercase tracking-[-0.025em] px-3 sm:px-4 py-0.5 sm:py-1 -rotate-1 rounded-[8px] shadow-[0_6px_18px_rgba(250,204,21,0.34)]">
              Indian Railways
            </span>
            </h2>
          </motion.div>
        </div>

        {/* Desktop: Balanced 4-Column Cards (Essentials, Medicines, Hygiene Essentials, City Special Items) */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 relative z-20">
          {DELIVERY_CARDS.map((card, i) => (
            <motion.button
              key={card.title}
              type="button"
              onClick={onOpenApp}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.24, delay: i * 0.04, ease: "easeOut" }}
              className="group relative bg-white rounded-[24px] pt-5 px-5 pb-4 min-h-[276px] lg:min-h-[296px] text-left border border-emerald-100/90 shadow-[0_12px_34px_rgba(15,23,42,0.06)] hover:shadow-[0_22px_46px_rgba(22,163,74,0.14)] hover:border-emerald-300 transition-colors duration-300 cursor-pointer flex flex-col justify-between overflow-hidden"
            >
              <div>
                <h3 className="text-[17px] lg:text-[19px] font-black tracking-[-0.03em] text-[#09090b] leading-[1.12]">
                  {card.titleLead}
                  {card.titleAccent ? (
                    <>
                      {" "}
                      <span className="font-serif italic font-bold text-[#15803d]">
                        {card.titleAccent}
                      </span>
                    </>
                  ) : (
                    <span className="text-[#16a34a]">.</span>
                  )}
                </h3>
                <p className="mt-1.5 text-[12.5px] lg:text-[13px] text-slate-600 font-medium leading-snug">
                  <strong className="font-extrabold text-[#0f172a]">{card.highlight}</strong>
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
                  className={`max-h-full w-auto object-contain group-hover:scale-[1.06] transition-transform duration-300 ${
                    card.blendWhite ? "mix-blend-multiply" : "drop-shadow-[0_12px_18px_rgba(15,23,42,0.09)]"
                  }`}
                />
              </div>
            </motion.button>
          ))}
        </div>

        {/* Mobile: Symmetrical 2x2 Grid (Essentials, Medicines, Hygiene Essentials, City Special Items) */}
        <div className="sm:hidden grid grid-cols-2 gap-2.5 relative z-20">
          {DELIVERY_CARDS.map((card, idx) => (
            <motion.button
              key={card.title}
              type="button"
              onClick={onOpenApp}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.22, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
              className="group bg-white rounded-[20px] pt-3.5 px-3 pb-2.5 text-left border border-emerald-100/90 shadow-[0_8px_22px_rgba(15,23,42,0.055)] flex flex-col justify-between min-h-[196px] overflow-hidden"
            >
              <div>
                <h3 className="text-[13.5px] font-black tracking-[-0.03em] text-[#09090b] leading-[1.12]">
                  {card.titleLead}
                  {card.titleAccent ? (
                    <>
                      {" "}
                      <span className="font-serif italic font-bold text-[#15803d]">
                        {card.titleAccent}
                      </span>
                    </>
                  ) : (
                    <span className="text-[#16a34a]">.</span>
                  )}
                </h3>
                <p className="mt-1 text-[10.5px] text-slate-600 font-medium leading-snug">
                  <strong className="font-extrabold text-[#0f172a]">{card.highlight}</strong>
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
                  className={`max-h-full w-auto object-contain ${
                    card.blendWhite ? "mix-blend-multiply" : "drop-shadow-[0_8px_14px_rgba(15,23,42,0.09)]"
                  }`}
                />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
