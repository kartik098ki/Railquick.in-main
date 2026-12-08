"use client";

import React from "react";
import { Star, ShieldCheck } from "lucide-react";

const ROW_ONE = [
  {
    name: "Aman K.",
    initials: "AK",
    location: "Late Night Train · Coach B3",
    rating: "5.0",
    text: "It was so late at night — my charger was lost and even my bag got stolen. RailQuick still delivered a fast charger at the next station halt. Genuinely saved me.",
  },
  {
    name: "Shubhanshu S.",
    initials: "SS",
    location: "ANVT · 12004 Shatabdi",
    rating: "4.9",
    text: "We couldn't find basic travel essentials anywhere onboard at night, so we ordered via RailQuick and got everything cleanly at our seat.",
  },
  {
    name: "Ritika M.",
    initials: "RM",
    location: "Outside ANVT Route · Coach A1",
    rating: "5.0",
    text: "Usually they serve Anand Vihar, and our train wasn't stopping at their usual main terminal — still the team arranged and coordinated delivery cleanly!",
  },
  {
    name: "Rohit V.",
    initials: "RV",
    location: "ANVT · Coach S6",
    rating: "4.9",
    text: "No overpricing and zero rushing across crowded footbridges with heavy luggage. Sealed water and snacks handed directly at our coach door.",
  },
  {
    name: "Neha K.",
    initials: "NK",
    location: "Delhi Station Halt",
    rating: "5.0",
    text: "Forgot kids' biscuits and fever medicine before boarding. Ordered in seconds and the uniformed runner delivered before departure.",
  },
];

const ROW_TWO = [
  {
    name: "Ravi K.",
    initials: "RK",
    location: "Night Express · Coach B5",
    rating: "5.0",
    text: "Ordered a Type-C cable, ORS packs, and sealed drinking water late evening. Fair printed MRP with zero extra station markup.",
  },
  {
    name: "Ranjan M.",
    initials: "RM",
    location: "22436 Vande Bharat",
    rating: "4.9",
    text: "Sealed kraft bag and quick verification right at our coach doorway. Felt reliable when station stops are barely two minutes long.",
  },
  {
    name: "Priya G.",
    initials: "PG",
    location: "Delhi Corridor · Coach B4",
    rating: "5.0",
    text: "Nothing useful was available onboard when my mom needed pain relief balm — RailQuick arranged the delivery cleanly at the next halt.",
  },
  {
    name: "Ayush T.",
    initials: "AT",
    location: "ANVT Terminal",
    rating: "4.8",
    text: "Needed an emergency phone charger before my interview travel. Delivered on-seat cleanly in original packaging at printed MRP.",
  },
  {
    name: "Vikas S.",
    initials: "VS",
    location: "Lucknow Shatabdi",
    rating: "5.0",
    text: "Clean factory-sealed bottles, exact MRP billing, and real-time coach syncing. Every train passenger needs this.",
  },
];

function ReviewCard({ item }: { item: (typeof ROW_ONE)[number] }) {
  return (
    <div className="flex-shrink-0 w-[285px] sm:w-[355px] bg-white rounded-[22px] p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] border border-emerald-100/90 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-0.5 text-[#16a34a]">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="w-3.5 h-3.5 fill-[#16a34a] text-[#16a34a]" />
              ))}
            </div>
            <span className="text-[11px] font-black text-slate-900 tabular-nums">
              {item.rating}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#15803d] text-[10px] font-bold">
            <ShieldCheck className="w-3 h-3" /> Verified Order
          </span>
        </div>

        <p className="text-slate-800 text-[13px] sm:text-[14.5px] leading-relaxed font-semibold mb-4">
          &ldquo;{item.text}&rdquo;
        </p>
      </div>

      <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
        <div className="w-8 h-8 rounded-full bg-[#e8faef] border border-emerald-200 text-[#15803d] text-xs font-black flex items-center justify-center shrink-0">
          {item.initials}
        </div>
        <div className="min-w-0">
          <p className="font-black text-slate-900 text-xs sm:text-[13.5px] truncate">{item.name}</p>
          <p className="text-[11px] text-slate-500 font-semibold truncate">{item.location}</p>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsGridSection() {
  return (
    <section className="py-16 sm:py-22 bg-[#f3fbf6] rounded-t-[28px] sm:rounded-t-[44px] overflow-hidden border-t border-emerald-100/75 relative marquee-pause-hover">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center mb-9 sm:mb-11">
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
          Real passenger stories across{" "}
          <strong className="font-black text-slate-900">Anand Vihar Terminal</strong> &amp; connected routes
        </p>
      </div>

      {/* Soft Left & Right Edge Fades */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#f3fbf6] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#f3fbf6] to-transparent z-10"
        />

        {/* Row 1 — Slow Continuous Smooth Left Drift (GPU sub-pixel transform, never stalls) */}
        <div className="w-full overflow-hidden py-2 select-none">
          <div className="animate-rq-marquee-left gap-4 pr-4">
            {[...ROW_ONE, ...ROW_ONE, ...ROW_ONE].map((item, idx) => (
              <ReviewCard key={`r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* Row 2 — Slow Continuous Smooth Opposite Right Drift (GPU sub-pixel transform) */}
        <div className="w-full overflow-hidden py-2 mt-2 select-none">
          <div className="animate-rq-marquee-right gap-4 pr-4">
            {[...ROW_TWO, ...ROW_TWO, ...ROW_TWO].map((item, idx) => (
              <ReviewCard key={`r2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
