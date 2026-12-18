"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  Star,
  ChevronRight,
  Train,
  ShieldCheck,
  Search,
  Check,
  ArrowLeft,
  Minus,
  Plus,
} from "lucide-react";
import ProductArt from "@/components/ProductArt";

const STEPS = [
  {
    number: "1",
    pill: "STEP 1",
    title: "Choose what you need",
    highlight: "water, phone charger, or meds",
    subtitle: " inside the RailQuick app in a few taps.",
  },
  {
    number: "2",
    pill: "STEP 2",
    title: "Confirm train & seat",
    highlight: "coach & berth details",
    subtitle: " at normal printed retail MRP with zero extra fees.",
  },
  {
    number: "3",
    pill: "STEP 3",
    title: "Order delivered to seat",
    highlight: "straight to your train seat",
    subtitle: " during your station stop so you never step out.",
  },
];

function StepNumeral({ n }: { n: string }) {
  return (
    <span
      aria-hidden="true"
      className="absolute -top-6 sm:-top-7 right-0 text-[134px] sm:text-[152px] font-black leading-none text-slate-200/95 select-none pointer-events-none z-0"
    >
      {n}
    </span>
  );
}

function IPhoneHardwareShell({
  children,
  screenBg = "bg-white",
  time = "12:15",
  headerRight,
}: {
  children: React.ReactNode;
  screenBg?: string;
  time?: string;
  headerRight?: React.ReactNode;
}) {
  return (
    <div className="relative z-10 w-[224px] sm:w-[238px] h-[372px] mx-auto select-none">
      {/* Left Titanium Hardware Side Buttons (Action + Volume Up/Down) */}
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-14 w-[3px] h-5 rounded-l-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-22 w-[3px] h-9 rounded-l-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-34 w-[3px] h-9 rounded-l-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />
      {/* Right Titanium Side Power Button */}
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-26 w-[3px] h-12 rounded-r-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />

      {/* Chamfered Natural Titanium Outer Metallic Frame */}
      <div className="w-full h-full rounded-t-[42px] p-[3px] pb-0 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] shadow-[0_26px_60px_rgba(15,23,42,0.20)]">
        {/* Inner OLED Glass Bezel */}
        <div
          className={`w-full h-full rounded-t-[39px] border-[6px] border-b-0 border-[#09090b] ${screenBg} relative overflow-hidden text-left flex flex-col`}
        >
          {/* Authentic Apple iOS Status Bar + Dynamic Island with Camera Lens Glint */}
          <div className="relative z-30 flex items-center justify-between px-4 pt-2 pb-1 shrink-0">
            <span className="text-[9.5px] font-bold tracking-tight text-slate-900">
              {time}
            </span>

            <div className="w-[62px] h-[17px] rounded-full bg-[#09090b] flex items-center justify-end pr-1.5 shadow-inner">
              <span className="w-2 h-2 rounded-full bg-[#111827] ring-1 ring-slate-700/80 flex items-center justify-center">
                <span className="w-[3px] h-[3px] rounded-full bg-sky-400/75" />
              </span>
            </div>

            {headerRight ?? (
              <div className="flex items-center gap-1 text-slate-900">
                <svg className="w-3 h-2 fill-current" viewBox="0 0 16 11">
                  <rect x="0.5" y="7" width="2.2" height="3.5" rx="0.6" />
                  <rect x="4.2" y="5" width="2.2" height="5.5" rx="0.6" />
                  <rect x="7.9" y="2.8" width="2.2" height="7.7" rx="0.6" />
                  <rect x="11.6" y="0.5" width="2.2" height="10" rx="0.6" />
                </svg>
                <span className="inline-flex items-center w-[15px] h-[8.5px] rounded-[2.5px] border border-slate-900/85 p-[1px]">
                  <span className="w-full h-full rounded-[1px] bg-[#16a34a]" />
                </span>
              </div>
            )}
          </div>

          <div className="relative flex-1 overflow-hidden">{children}</div>
        </div>
      </div>

      {/* Outer Soft Cloud-Mist Fade Over Bottom Bezel Edge (GPU-Stable, Zero Jitter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-3 -inset-x-7 h-16 z-20 overflow-visible"
      >
        <div className="w-full h-full bg-gradient-to-t from-[#f6fcf8] via-[#f6fcf8]/96 to-transparent" />
        <div className="absolute -bottom-1 left-2 w-24 h-8 rounded-full bg-white/90 blur-md" />
        <div className="absolute -bottom-1 right-2 w-24 h-8 rounded-full bg-white/90 blur-md" />
        <div className="absolute bottom-0 inset-x-4 h-7 rounded-full bg-[#f6fcf8]/95 blur-sm" />
      </div>
    </div>
  );
}

function PhoneStepMockup({ stepIndex }: { stepIndex: number }) {
  if (stepIndex === 0) {
    return (
      <div className="relative w-[248px] sm:w-[262px] mx-auto pt-14 sm:pt-16">
        <StepNumeral n="1" />

        <IPhoneHardwareShell time="12:15" screenBg="bg-white">
          <div className="mx-2.5 mt-1 bg-slate-50 border border-slate-200/80 rounded-lg px-2 py-1.5 flex items-center gap-1.5">
            <Search className="w-2.5 h-2.5 text-slate-400 shrink-0" />
            <span className="text-[8px] text-slate-500 font-medium truncate">
              Search water, medicines, snacks…
            </span>
          </div>

          <div className="mx-2.5 mt-2 rounded-xl bg-gradient-to-br from-[#14532d] to-[#166534] text-white p-2">
            <div className="flex items-center justify-between text-[7px] text-emerald-200 font-bold">
              <span>PNR • 2631527821</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-white">On Time</span>
            </div>
            <p className="text-[9.5px] font-black mt-0.5 leading-tight">NDLS → ANVT • 12004</p>
            <p className="text-[7.5px] text-emerald-100 mt-0.5">Coach B4 • Seat 32</p>
          </div>

          <div className="mx-2.5 mt-2 flex gap-1">
            {["Essentials", "Medicines", "City"].map((t, i) => (
              <span
                key={t}
                className={`px-1.5 py-0.5 rounded-full text-[7px] font-extrabold border ${
                  i === 0
                    ? "bg-[#16a34a] text-white border-[#16a34a]"
                    : "bg-white text-slate-500 border-slate-200"
                }`}
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mx-2.5 mt-2 grid grid-cols-2 gap-1.5">
            {[
              { n: "Water 1L", p: "₹20", k: "essentials" as const },
              { n: "Paracetamol", p: "₹30", k: "medicines" as const },
              { n: "City Snacks", p: "₹120", k: "city" as const },
              { n: "Fast Charger", p: "₹499", k: "electronics" as const },
            ].map((item) => (
              <div
                key={item.n}
                className="rounded-lg border border-slate-100 bg-white p-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
              >
                <div className="rounded-md h-[42px] overflow-hidden bg-slate-50">
                  <ProductArt kind={item.k} className="w-full h-full" />
                </div>
                <p className="text-[8px] font-bold text-slate-900 truncate mt-1">{item.n}</p>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-[8.5px] font-black text-slate-900">{item.p}</span>
                  <span className="px-1.5 rounded border border-[#16a34a] text-[7px] font-black text-[#15803d]">
                    ADD
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent pointer-events-none z-20" />
        </IPhoneHardwareShell>

        {/* Floating: Medicines */}
        <div className="absolute -left-2 sm:-left-5 top-32 z-30 bg-white rounded-2xl p-2 shadow-[0_14px_34px_rgba(15,23,42,0.16)] border border-emerald-100 w-[148px] flex items-center gap-2 text-left">
          <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 border border-slate-100">
            <ProductArt kind="medicines" className="w-full h-full" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-black text-slate-900 flex items-center gap-0.5 leading-tight">
              Medicines <ChevronRight className="w-3 h-3 text-slate-400" />
            </p>
            <p className="text-[8.5px] text-slate-500 font-semibold leading-tight mt-0.5">
              OTC, ORS &amp; relief
            </p>
          </div>
        </div>

        {/* Floating: Essentials */}
        <div className="absolute -right-2 sm:-right-5 bottom-6 z-30 bg-white rounded-2xl p-2 shadow-[0_16px_40px_rgba(15,23,42,0.16)] border border-emerald-200 w-[168px] flex items-center justify-between gap-2 text-left">
          <div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[9px] font-black mb-1">
              <ShieldCheck className="w-2.5 h-2.5" /> Sealed
            </span>
            <p className="text-xs font-black text-slate-900 flex items-center gap-0.5">
              Essentials <ChevronRight className="w-3 h-3 text-slate-400" />
            </p>
            <p className="text-[9px] text-slate-500 font-medium leading-tight">Water &amp; comfort</p>
          </div>
          <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-slate-100">
            <ProductArt kind="essentials" className="w-full h-full" />
          </div>
        </div>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="relative w-[248px] sm:w-[262px] mx-auto pt-14 sm:pt-16">
        <StepNumeral n="2" />

        <IPhoneHardwareShell time="12:16" screenBg="bg-[#f5f7f6]">
          <div className="bg-white px-3 pt-1 pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-black text-slate-900 flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Confirm Seat
              </p>
              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-[#15803d] text-[7px] font-black">
                PNR VERIFIED
              </span>
            </div>
          </div>

          <div className="mx-2 mt-2 rounded-xl bg-white border border-emerald-200/70 p-2 shadow-[0_1px_4px_rgba(15,23,42,0.05)]">
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#16a34a] text-white flex items-center justify-center shrink-0">
                <Train className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-black text-slate-900 leading-tight">
                  22436 Vande Bharat
                </p>
                <p className="text-[7.5px] text-slate-500 font-semibold leading-tight mt-0.5">
                  Coach C4 · Seat 32 · ANVT PF 1
                </p>
              </div>
              <span className="text-[7.5px] font-extrabold text-[#16a34a]">Edit</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[7.5px] font-bold text-[#15803d] bg-emerald-50 rounded-md px-2 py-1">
              <span className="flex items-center gap-1">
                <Check className="w-2.5 h-2.5 stroke-[3]" /> Handoff at ANVT Halt
              </span>
              <span className="text-[7px] text-emerald-700">Synced</span>
            </div>
          </div>

          <div className="mx-2 mt-1.5 rounded-xl bg-white border border-slate-100 px-2 py-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] space-y-1.5">
            {[
              { n: "Bisleri Water 1L", m: 20, q: 1, k: "essentials" as const },
              { n: "Paracetamol 500mg", m: 30, q: 1, k: "medicines" as const },
              { n: "Trail Mix Box", m: 60, q: 1, k: "snacks" as const },
            ].map((it, i) => (
              <div
                key={it.n}
                className={`flex items-center gap-1.5 ${
                  i > 0 ? "pt-1.5 border-t border-slate-100" : ""
                }`}
              >
                <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0 border border-slate-100">
                  <ProductArt kind={it.k} className="w-full h-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[8.5px] font-bold text-slate-900 truncate leading-tight">
                    {it.n}
                  </p>
                  <p className="text-[7px] text-slate-400 font-semibold leading-tight">Printed MRP</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[8px] font-black text-[#15803d] bg-emerald-50/70 border border-emerald-200 rounded px-1 py-0.5">
                  <Minus className="w-2 h-2" /> {it.q} <Plus className="w-2 h-2" />
                </span>
                <span className="text-[8.5px] font-black text-slate-900 w-6 text-right">
                  ₹{it.m * it.q}
                </span>
              </div>
            ))}
          </div>

          <div className="mx-2 mt-1.5 rounded-xl bg-white border border-slate-100 px-2 py-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
            <div className="flex justify-between text-[8px] font-semibold text-slate-600">
              <span>Item total (Printed MRP)</span>
              <span>₹110</span>
            </div>
            <div className="flex justify-between text-[8px] font-semibold text-slate-600 mt-0.5">
              <span>Seat handoff fee</span>
              <span className="text-[#16a34a] font-black">FREE</span>
            </div>
            <div className="flex justify-between text-[9px] font-black text-slate-900 mt-1 pt-1 border-t border-dashed border-slate-200">
              <span>Total payable</span>
              <span>₹110</span>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 bg-white border-t border-slate-100 px-2 pt-1.5 pb-2.5 z-20">
            <div className="flex items-center justify-between bg-[#16a34a] rounded-xl px-2.5 py-1.5 text-white shadow-[0_6px_16px_rgba(22,163,74,0.34)]">
              <div className="leading-tight">
                <p className="text-[6.8px] font-bold text-emerald-100 uppercase tracking-wider">
                  UPI / Pay on Seat
                </p>
                <p className="text-[10.5px] font-black">₹110</p>
              </div>
              <span className="text-[9.5px] font-black flex items-center gap-0.5">
                Confirm Order <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        </IPhoneHardwareShell>

        <div className="absolute -right-2 sm:-right-5 top-36 z-30 w-[116px] rounded-2xl bg-gradient-to-br from-[#22c55e] via-[#16a34a] to-[#15803d] text-white p-3 shadow-[0_18px_38px_rgba(22,163,74,0.40)] border border-emerald-300/40 text-left">
          <p className="text-[11px] font-black leading-tight">100% MRP</p>
          <p className="text-[8.5px] text-emerald-100 font-semibold mt-0.5">No station markup</p>
          <div className="mt-2.5 pt-2 border-t border-white/20 flex items-center justify-between">
            <span className="text-[9.5px] font-black">Seat Synced</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-100" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-[248px] sm:w-[262px] mx-auto pt-14 sm:pt-16">
      <StepNumeral n="3" />

      <IPhoneHardwareShell time="12:24" screenBg="bg-[#f8fafc]">
        <div className="bg-white px-3 pt-1 pb-1.5 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[9.5px] font-black text-slate-900 flex items-center gap-1">
              <ArrowLeft className="w-2.5 h-2.5" /> Order #RQ-4829
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-[#15803d] border border-emerald-200 text-[6.5px] font-black">
              <Check className="w-2 h-2 stroke-[3.5]" /> DELIVERED
            </span>
          </div>
        </div>

        <div className="mx-2 mt-2 rounded-xl bg-white border border-emerald-200 p-2.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#16a34a] text-white flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </span>
            <div className="min-w-0">
              <p className="text-[9.5px] font-black text-slate-900 leading-tight">
                Delivered to Seat 32
              </p>
              <p className="text-[7px] text-[#15803d] font-bold leading-tight mt-0.5">
                22436 Vande Bharat · Coach C4 · PF 1
              </p>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 grid grid-cols-3 gap-1 text-center">
            <div className="rounded-lg bg-[#f4fbf7] px-1 py-1">
              <p className="text-[6px] font-bold text-slate-400">PACKED</p>
              <p className="text-[7px] font-black text-slate-800">12:18 PM</p>
            </div>
            <div className="rounded-lg bg-[#f4fbf7] px-1 py-1">
              <p className="text-[6px] font-bold text-slate-400">AT COACH</p>
              <p className="text-[7px] font-black text-slate-800">12:22 PM</p>
            </div>
            <div className="rounded-lg bg-emerald-50 border border-emerald-200/80 px-1 py-1">
              <p className="text-[6px] font-bold text-[#15803d]">HANDOVER</p>
              <p className="text-[7px] font-black text-[#15803d]">12:24 PM</p>
            </div>
          </div>
        </div>

        <div className="mx-2 mt-1.5 rounded-xl bg-white border border-slate-100 p-2 shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
            <span className="text-[7.5px] font-black text-slate-800">3 Items Delivered</span>
            <span className="text-[7.5px] font-black text-[#15803d]">Paid ₹249 MRP</span>
          </div>
          <div className="mt-1.5 space-y-1.5">
            {[
              { name: "Drinking Water + Chips", price: "₹40", img: "/images/real-v11-left-snacks.png" },
              { name: "OTC First-Aid & Syrup", price: "₹129", img: "/images/real-v11-right-meds.png" },
              { name: "USB-C Cable & Biscuits", price: "₹80", img: "/images/card-v11-essentials.jpg" },
            ].map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <img
                    src={item.img}
                    alt={item.name}
                    className="w-5 h-5 rounded object-contain bg-white border border-slate-100 shrink-0"
                  />
                  <span className="text-[7.2px] font-bold text-slate-700 truncate">{item.name}</span>
                </div>
                <span className="text-[7px] font-black text-slate-900 shrink-0">{item.price}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-2 mt-1.5 rounded-xl bg-white border border-emerald-100 px-2 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0">
            <img
              src="/images/runner-avatar.jpg"
              alt="Aarav S. Runner"
              className="w-6 h-6 rounded-full object-cover border border-emerald-200 shrink-0"
            />
            <div className="min-w-0 leading-tight">
              <p className="text-[7.8px] font-black text-slate-900 truncate">Aarav S. · Runner</p>
              <p className="text-[6.2px] font-bold text-[#16a34a] flex items-center gap-0.5">
                <Star className="w-2 h-2 fill-[#16a34a]" /> Handoff PIN 482 OK
              </p>
            </div>
          </div>
          <span className="w-4.5 h-4.5 rounded-full bg-emerald-50 text-[#15803d] flex items-center justify-center shrink-0">
            <Phone className="w-2.5 h-2.5" />
          </span>
        </div>
      </IPhoneHardwareShell>

      <div className="absolute -right-1 sm:-right-5 top-6 sm:top-7 z-30 bg-gradient-to-r from-[#16a34a] to-[#15803d] rounded-2xl py-2 pl-2.5 pr-2.5 text-white shadow-[0_14px_32px_rgba(22,163,74,0.34)] border border-emerald-300/40 flex items-center gap-2 text-left">
        <span className="w-6 h-6 rounded-full bg-white text-[#16a34a] flex items-center justify-center shrink-0 shadow-2xs">
          <Check className="w-3.5 h-3.5 stroke-[3.2]" />
        </span>
        <div>
          <p className="text-[9.5px] font-black leading-tight whitespace-nowrap">Order Delivered</p>
          <p className="text-[7.5px] text-emerald-100 font-semibold leading-tight mt-0.5 whitespace-nowrap">
            Coach C4 · Seat 32
          </p>
        </div>
      </div>

      <div className="absolute -left-2 sm:-left-5 bottom-3 z-30 bg-white rounded-xl px-2.5 py-1.5 shadow-[0_12px_28px_rgba(15,23,42,0.14)] border border-emerald-100 flex items-center gap-2">
        <span className="w-6 h-6 rounded-lg bg-emerald-50 text-[#16a34a] border border-emerald-200 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
        </span>
        <div className="text-left leading-tight">
          <p className="text-[8.5px] font-black text-slate-900 whitespace-nowrap">Right at Seat</p>
          <p className="text-[7px] font-bold text-[#16a34a] whitespace-nowrap">Printed MRP only</p>
        </div>
      </div>
    </div>
  );
}

function StepBlock({
  step,
  index,
  isActive = false,
  onSelect,
}: {
  step: (typeof STEPS)[number];
  index: number;
  isActive?: boolean;
  onSelect?: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className={`flex flex-col items-center text-center pt-1 pb-1 sm:pt-2 sm:pb-2 transition-transform duration-300 ${
        isActive ? "md:-translate-y-1.5" : ""
      } ${onSelect ? "cursor-pointer" : ""}`}
    >
      <div
        className={`rounded-[44px] transition-all duration-300 scale-[0.84] origin-top -mb-16 sm:scale-100 sm:mb-0 ${
          isActive ? "md:ring-2 md:ring-[#16a34a]/50 md:ring-offset-4 md:ring-offset-[#f4fbf7]" : ""
        }`}
      >
        <PhoneStepMockup stepIndex={index} />
      </div>

      <div className="mt-3 sm:mt-5 flex flex-col items-center">
        <span
          className={`inline-flex items-center px-3 sm:px-3.5 py-0.5 sm:py-1 rounded-md text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider shadow-xs mb-2 transition-colors duration-300 ${
            isActive ? "bg-[#091a11] text-[#4ade80]" : "bg-[#16a34a] text-white"
          }`}
        >
          {step.pill}
        </span>

        <h3 className="text-[18px] sm:text-[22px] font-black text-slate-900 tracking-tight">
          {step.title}
        </h3>
        <p className="text-[11.5px] sm:text-sm text-slate-600 font-medium mt-1 max-w-[250px] sm:max-w-[260px] leading-snug sm:leading-relaxed">
          {index === 0 && (
            <>
              Pick <strong className="font-extrabold text-slate-900">{step.highlight}</strong>
              {step.subtitle}
            </>
          )}
          {index === 1 && (
            <>
              Confirm <strong className="font-extrabold text-slate-900">{step.highlight}</strong>
              {step.subtitle}
            </>
          )}
          {index === 2 && (
            <>
              Delivered <strong className="font-extrabold text-slate-900">{step.highlight}</strong>
              {step.subtitle}
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default function HowItWorksFlow() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const isPausedRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticRef = useRef(false);
  const programmaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goToSlide = (idx: number) => {
    const next = ((idx % STEPS.length) + STEPS.length) % STEPS.length;
    setActiveSlide(next);
    isProgrammaticRef.current = true;
    if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
    programmaticTimerRef.current = setTimeout(() => {
      isProgrammaticRef.current = false;
    }, 550);

    if (carouselRef.current) {
      const el = carouselRef.current;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isInView) return;
    const timer = setInterval(() => {
      if (isPausedRef.current) return;
      setActiveSlide((prev) => {
        const next = (prev + 1) % STEPS.length;
        if (carouselRef.current) {
          isProgrammaticRef.current = true;
          if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
          programmaticTimerRef.current = setTimeout(() => {
            isProgrammaticRef.current = false;
          }, 550);
          carouselRef.current.scrollTo({
            left: next * carouselRef.current.clientWidth,
            behavior: "smooth",
          });
        }
        return next;
      });
    }, 2600);
    return () => clearInterval(timer);
  }, [isInView]);

  const pauseAutoplayTemporarily = () => {
    isPausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, 5000);
  };

  const handleScroll = () => {
    if (!carouselRef.current || isProgrammaticRef.current) return;
    const el = carouselRef.current;
    const idx = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
    if (idx !== activeSlide && idx >= 0 && idx < STEPS.length) {
      setActiveSlide(idx);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="pt-9 pb-9 sm:pt-20 sm:pb-24 rounded-t-[28px] sm:rounded-t-[48px] bg-gradient-to-b from-[#e8f8ee] via-[#f6fcf8] to-white relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-4 sm:mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/90 border border-emerald-200/90 text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#15803d] shadow-2xs mb-2 sm:mb-3">
            <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-[#16a34a]" />
            How RailQuick Works
          </span>
          <h2 className="text-[24px] sm:text-5xl lg:text-[52px] font-black text-[#09090b] tracking-[-0.035em] leading-[1.06]">
            Order in{" "}
            <span className="text-[#16a34a] font-serif italic font-bold">
              3 Simple Steps
            </span>
          </h2>
          <p className="mt-1.5 sm:mt-2.5 text-[11.5px] sm:text-[15.5px] text-slate-600 font-medium max-w-md mx-auto leading-snug">
            Pick what you need, confirm your <strong className="font-extrabold text-slate-900">train &amp; seat</strong>, and get it delivered during the stop.
          </p>
        </div>

        {/* Desktop 3-Column Real Titanium iPhone Display */}
        <div className="hidden md:grid grid-cols-3 gap-8 lg:gap-10 items-start">
          {STEPS.map((step, idx) => (
            <StepBlock
              key={step.number}
              step={step}
              index={idx}
              isActive={idx === activeSlide}
              onSelect={() => {
                pauseAutoplayTemporarily();
                goToSlide(idx);
              }}
            />
          ))}
        </div>

        {/* Mobile Interactive Step Tabs + Auto-Advancing App Carousel */}
        <div className="md:hidden relative">
          <div className="flex justify-center mb-3">
            <div className="inline-flex items-center gap-1 bg-slate-100/90 border border-slate-200/80 rounded-full p-1">
              {[
                { label: "1. Choose" },
                { label: "2. Confirm" },
                { label: "3. Deliver" },
              ].map((tab, idx) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    pauseAutoplayTemporarily();
                    goToSlide(idx);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition-all cursor-pointer ${
                    idx === activeSlide
                      ? "bg-[#16a34a] text-white shadow-2xs"
                      : "text-slate-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={carouselRef}
            onScroll={handleScroll}
            onTouchStart={pauseAutoplayTemporarily}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth"
          >
            {STEPS.map((step, idx) => (
              <div key={step.number} className="w-full shrink-0 snap-center snap-always px-2">
                <StepBlock step={step} index={idx} />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 mt-5">
            {STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  pauseAutoplayTemporarily();
                  goToSlide(idx);
                }}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeSlide ? "w-7 bg-[#16a34a]" : "w-2 bg-emerald-200"
                }`}
                aria-label={`Step ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
