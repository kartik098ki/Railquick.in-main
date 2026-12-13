"use client";

import React, { useRef, useEffect, useCallback } from "react";
import { Star, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

const ROW_ONE = [
  {
    name: "Aman K.",
    initials: "AK",
    location: "Late Night Train · Coach B3",
    rating: "5.0",
    text: "I couldn't find my charger anywhere in my bag at 11 PM and my phone was at 3%. Ordered from my seat and got a fast cable at the next station stop.",
  },
  {
    name: "Shubhanshu S.",
    initials: "SS",
    location: "ANVT · 12004 Shatabdi",
    rating: "4.9",
    text: "I couldn't find a water bottle in our coach after departure, and station stops are too short to run out. Got two cold bottles right at my berth.",
  },
  {
    name: "Ritika M.",
    initials: "RM",
    location: "Delhi Corridor · Coach A1",
    rating: "5.0",
    text: "Usually they serve Anand Vihar, and our train wasn't stopping at their usual main terminal — still the team arranged and got it straight to my seat!",
  },
  {
    name: "Rohit V.",
    initials: "RV",
    location: "ANVT · Coach S6",
    rating: "4.9",
    text: "Travelling with parents and heavy bags, didn't want to leave luggage unattended just for water and snacks. Paid normal MRP straight at my seat.",
  },
  {
    name: "Neha K.",
    initials: "NK",
    location: "New Delhi Halt · Coach B2",
    rating: "5.0",
    text: "Forgot kids' biscuits and fever medicine before boarding. Ordered in seconds from the app and got everything cleanly at my seat before departure.",
  },
];

const ROW_TWO = [
  {
    name: "Ravi K.",
    initials: "RK",
    location: "Night Express · Coach B5",
    rating: "5.0",
    text: "Couldn't find drinking water or ORS inside the train late evening. Paid normal printed MRP with zero extra station markup.",
  },
  {
    name: "Ranjan M.",
    initials: "RM",
    location: "22436 Vande Bharat",
    rating: "4.9",
    text: "My water bottle finished mid-route and we barely had a 2-minute stop ahead. Ordered on my phone and they handed sealed cold bottles straight at my seat.",
  },
  {
    name: "Priya G.",
    initials: "PG",
    location: "Delhi Corridor · Coach B4",
    rating: "5.0",
    text: "My mom started getting a headache onboard and nothing was available at the coach stall. RailQuick brought pain relief balm straight to our berth.",
  },
  {
    name: "Ayush T.",
    initials: "AT",
    location: "ANVT Terminal",
    rating: "4.8",
    text: "I couldn't find my charger adapter before an early morning interview trip. Ordered a new adapter and got a genuine sealed one at normal MRP.",
  },
  {
    name: "Vikas S.",
    initials: "VS",
    location: "Lucknow Shatabdi",
    rating: "5.0",
    text: "Clean cold water bottles, exact printed MRP billing, and delivered right to my train seat without stepping onto a crowded platform.",
  },
];

function ReviewCard({ item }: { item: (typeof ROW_ONE)[number] }) {
  return (
    <div className="flex-shrink-0 w-[224px] sm:w-[274px] bg-white rounded-[16px] sm:rounded-[18px] p-3.5 sm:p-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)] border border-emerald-100/90 flex flex-col justify-between hover:border-emerald-300 transition-colors">
      <div>
        <div className="flex items-center justify-between gap-1.5 mb-2">
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-0.5 text-[#16a34a]">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-[#16a34a] text-[#16a34a]" />
              ))}
            </div>
            <span className="text-[10px] font-black text-slate-900 tabular-nums">
              {item.rating}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-[#15803d] text-[9px] font-bold">
            <ShieldCheck className="w-2.5 h-2.5" /> Verified
          </span>
        </div>

        <p className="text-slate-800 text-[11.5px] sm:text-[12.5px] leading-[1.45] font-semibold mb-3">
          &ldquo;{item.text}&rdquo;
        </p>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
        <div className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-full bg-[#e8faef] border border-emerald-200 text-[#15803d] text-[10px] font-black flex items-center justify-center shrink-0">
          {item.initials}
        </div>
        <div className="min-w-0">
          <p className="font-black text-slate-900 text-[11px] sm:text-xs truncate">{item.name}</p>
          <p className="text-[9.5px] sm:text-[10px] text-slate-500 font-semibold truncate">{item.location}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Native scrollable & pointer-draggable infinite marquee row.
 * Automatically drifts smoothly, pauses while user hovers, touches, or drags left/right,
 * and allows effortless left/right manual exploration on both laptop & phone.
 */
function InteractiveReviewRow({
  items,
  direction,
  speedPxPerFrame,
}: {
  items: typeof ROW_ONE;
  direction: "left" | "right";
  speedPxPerFrame: number;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });

  const scheduleResume = useCallback((delayMs = 1400) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, delayMs);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    // Initialize starting scroll offset in the middle segment for seamless bidirectional wrap
    const initOffset = () => {
      const seg = el.scrollWidth / 3;
      if (seg > 0) {
        if (el.scrollLeft < 10) {
          el.scrollLeft = seg;
        }
        posRef.current = el.scrollLeft;
      }
    };
    initOffset();

    let rafId = 0;
    const step = () => {
      const seg = el.scrollWidth / 3;
      if (seg > 0 && !pausedRef.current && !dragStateRef.current.active) {
        const current = posRef.current ?? el.scrollLeft;
        let next =
          direction === "left"
            ? current + speedPxPerFrame
            : current - speedPxPerFrame;

        if (direction === "left" && next >= seg * 2) {
          next -= seg;
        } else if (direction === "right" && next <= seg * 0.2) {
          next += seg;
        }

        posRef.current = next;
        el.scrollLeft = next;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, [direction, speedPxPerFrame]);

  // Keep seamless wrapping & float accumulator synced when manually swiped or dragged
  const handleManualScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const seg = el.scrollWidth / 3;
    if (seg <= 0) return;
    if (el.scrollLeft >= seg * 2.2) {
      el.scrollLeft -= seg;
    } else if (el.scrollLeft <= seg * 0.15) {
      el.scrollLeft += seg;
    }
    if (pausedRef.current || dragStateRef.current.active) {
      posRef.current = el.scrollLeft;
    }
  };

  return (
    <div
      ref={scrollerRef}
      onScroll={handleManualScroll}
      onMouseEnter={() => {
        if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        dragStateRef.current.active = false;
        scheduleResume(500);
      }}
      onTouchStart={() => {
        if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        pausedRef.current = true;
      }}
      onTouchEnd={() => {
        scheduleResume(1800);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") return;
        const el = scrollerRef.current;
        if (!el) return;
        if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
        pausedRef.current = true;
        dragStateRef.current = {
          active: true,
          startX: e.clientX,
          startScrollLeft: el.scrollLeft,
        };
      }}
      onPointerMove={(e) => {
        if (!dragStateRef.current.active || !scrollerRef.current) return;
        const dx = e.clientX - dragStateRef.current.startX;
        scrollerRef.current.scrollLeft = dragStateRef.current.startScrollLeft - dx;
      }}
      onPointerUp={() => {
        if (dragStateRef.current.active) {
          dragStateRef.current.active = false;
          scheduleResume(1600);
        }
      }}
      style={{ touchAction: "pan-x pan-y" }}
      className="w-full overflow-x-auto no-scrollbar py-2 select-none cursor-grab active:cursor-grabbing rq-marquee-row"
    >
      <div className="flex w-max gap-2.5 sm:gap-3.5 px-4">
        {[...items, ...items, ...items].map((item, idx) => (
          <ReviewCard key={`rev-${idx}`} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function TestimonialsGridSection() {
  return (
    <section className="pt-9 pb-9 sm:pt-12 sm:pb-12 bg-[#f3fbf6] rounded-t-[28px] sm:rounded-t-[44px] overflow-hidden relative">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-4xl mx-auto px-4 sm:px-6 text-center mb-6 sm:mb-9"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-emerald-200/90 shadow-2xs mb-4">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#16a34a] text-white text-[11px] font-black">
            4.9 <Star className="w-3 h-3 fill-white" />
          </span>
          <span className="text-xs font-black text-slate-900 tracking-tight">
            600+ Real Coach Deliveries in 5 Days
          </span>
        </div>

        <h2 className="text-[28px] sm:text-5xl lg:text-[54px] font-black text-[#09090b] tracking-[-0.035em] leading-[1.05]">
          Trusted by{" "}
          <span className="text-[#16a34a] font-serif italic font-bold">
            Train Passengers
          </span>
        </h2>
        <p className="text-xs sm:text-[15px] text-slate-600 font-semibold mt-2.5">
          Swipe or drag left/right anytime &mdash; real passenger stories across{" "}
          <strong className="font-black text-slate-900">Anand Vihar Terminal</strong> &amp; connected routes
        </p>
      </motion.div>

      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#f3fbf6] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#f3fbf6] to-transparent z-10"
        />

        <InteractiveReviewRow items={ROW_ONE} direction="right" speedPxPerFrame={0.6} />
        <div className="mt-2">
          <InteractiveReviewRow items={ROW_TWO} direction="left" speedPxPerFrame={0.6} />
        </div>
      </div>
    </section>
  );
}
