"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import HowItWorksFlow from "@/components/HowItWorksFlow";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import { AsapQuickSticker } from "@/components/SwishOriginSection";
import {
  MapPin,
  Train,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Star,
} from "lucide-react";

const DELHI_CORRIDORS = [
  {
    code: "ANVT",
    name: "Anand Vihar Terminal",
    routes: "Vande Bharat, Shatabdi & Eastern Express Routes",
    image: "/images/hero-v12-desktop.jpg",
  },
  {
    code: "NDLS",
    name: "New Delhi Railway Station",
    routes: "Rajdhani, Shatabdi, Duronto & Northern Corridor",
    image: "/images/hero-clean-desktop.jpg",
  },
  {
    code: "NZM",
    name: "Hazrat Nizamuddin Junction",
    routes: "Southern & Central Fast Express Trains",
    image: "/images/hero-delivery-desktop.jpg",
  },
];

const ALL_DELHI_HUBS = [
  { code: "ANVT", name: "Anand Vihar Terminal", focus: "Live Station Pilot & Operations" },
  { code: "NDLS", name: "New Delhi Railway Station", focus: "Upcoming Launch Corridor" },
  { code: "NZM", name: "Hazrat Nizamuddin (NZM)", focus: "Upcoming Launch Corridor" },
  { code: "DLI", name: "Old Delhi Junction (DLI)", focus: "Upcoming Launch Corridor" },
  { code: "DEE", name: "Delhi Sarai Rohilla (DEE)", focus: "Upcoming Launch Corridor" },
  { code: "DEC", name: "Delhi Cantt (DEC)", focus: "Upcoming Launch Corridor" },
];

export default function DelhiStationsClientPage() {
  const router = useRouter();
  const [showOpenApp, setShowOpenApp] = useState(false);

  useEffect(() => {
    router.prefetch("/app");
  }, [router]);
  const [showCheckPnr, setShowCheckPnr] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <OpenAppModal isOpen={showOpenApp} onClose={() => setShowOpenApp(false)} />
      <CheckPnrModal isOpen={showCheckPnr} onClose={() => setShowCheckPnr(false)} />
      <Navbar onOpenPnrModal={() => setShowCheckPnr(true)} />

      <main className="flex-1 pt-24 sm:pt-28">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-6">
            <Link href="/" className="hover:text-[#16a34a] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#16a34a]">Delhi Stations</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-10 lg:gap-y-5 items-center">
            {/* 1. First: Title & Summary Details */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[10.5px] font-black uppercase tracking-[0.16em]">
                  <MapPin className="w-3.5 h-3.5" /> New Delhi Rail Network
                </span>
              </div>

              <h1 className="text-[32px] sm:text-5xl font-black text-[#0f172a] tracking-[-0.03em] leading-[1.06] mb-4">
                Delhi Railway{" "}
                <span className="text-[#16a34a]">Station Delivery</span>
              </h1>

              <p className="text-[14.5px] sm:text-[17px] text-slate-600 font-medium leading-relaxed max-w-xl">
                Serving{" "}
                <strong className="font-extrabold text-slate-900">Anand Vihar Terminal (ANVT)</strong>{" "}
                with upcoming rollouts across New Delhi (NDLS), Hazrat Nizamuddin (NZM), and Old Delhi &mdash; chilled water, fast chargers &amp; OTC essentials handed cleanly at your coach doorway at{" "}
                <strong className="font-extrabold text-[#15803d]">100% printed MRP</strong>.
              </p>
            </div>

            {/* 2. Second: Photo */}
            <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-3 relative">
              <div className="rounded-[28px] overflow-hidden border border-slate-200/80 shadow-[0_22px_55px_rgba(15,23,42,0.12)] aspect-[16/10] bg-slate-900">
                <img
                  src="/images/city-delhi-anvt.jpg"
                  alt="Vande Bharat train halted at Delhi station terminal platform"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {/* 3. Third: Rating Strip */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 flex flex-col">
              <div className="inline-flex items-center gap-3 self-start px-3.5 py-2 rounded-2xl bg-[#f4fbf7] border border-emerald-200/80">
                <div className="flex items-center gap-1 text-[#16a34a] font-black text-sm">
                  <Star className="w-4 h-4 fill-[#16a34a]" />
                  <span>4.8 / 5</span>
                </div>
                <span className="text-slate-300">|</span>
                <span className="text-xs font-bold text-slate-700">600+ Orders · 100% MRP</span>
              </div>
            </div>

            {/* 4. Fourth: Bistro Open App & Check PNR Buttons */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-3 flex flex-wrap items-center gap-3.5">
              <OpenAppPillButton onClick={() => router.push("/app")} />
              <button
                type="button"
                onClick={() => setShowCheckPnr(true)}
                className="inline-flex items-center gap-2 h-[52px] sm:h-[56px] px-6 rounded-[18px] bg-white border border-slate-200 hover:border-emerald-300 text-slate-800 font-bold text-sm shadow-xs transition-colors cursor-pointer"
              >
                <Train className="w-4 h-4 text-[#16a34a]" />
                <span>Check PNR Status</span>
              </button>
            </div>
          </div>
        </section>

        {/* Real Platform Documentary Cards */}
        <section className="py-12 sm:py-16 bg-[#f8f9fa] rounded-t-[28px] sm:rounded-t-[44px] border-t border-b border-slate-200/75">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#15803d] mb-1.5">
                  Major Delhi Corridors
                </p>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-[-0.03em]">
                  Platform Dispatch Across{" "}
                  <span className="text-[#16a34a]">Delhi NCR</span>
                </h2>
              </div>
              <AsapQuickSticker className="scale-90 origin-right hidden sm:block" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {DELHI_CORRIDORS.map((hub) => (
                <button
                  key={hub.code}
                  type="button"
                  onClick={() => setShowOpenApp(true)}
                  className="group bg-white rounded-[24px] p-4 border border-slate-200/90 hover:border-emerald-300 shadow-[0_8px_24px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.09)] transition-all text-left cursor-pointer"
                >
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100 mb-3.5 relative">
                    <img
                      src={hub.image}
                      alt={hub.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-black tracking-wider">
                      {hub.code}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight mb-1">
                    {hub.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-semibold leading-snug">
                    {hub.routes}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {ALL_DELHI_HUBS.map((station) => (
                <div
                  key={station.code}
                  className="rounded-2xl bg-white border border-slate-200/80 px-4 py-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-black text-slate-900">{station.name}</p>
                    <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                      {station.focus}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[10px] font-black">
                    {station.code}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Identical 3 Titanium iPhone Flow */}
        <HowItWorksFlow />

        {/* Guarantee Strip */}
        <section className="pt-4 pb-20 sm:pb-24 px-4 sm:px-6 bg-white">
          <div className="max-w-4xl mx-auto rounded-[28px] bg-[#0f172a] text-white p-6 sm:p-9 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[#4ade80] text-xs font-black uppercase tracking-wider mb-1.5">
                <ShieldCheck className="w-4 h-4" /> Printed Retail Price Promise
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Ready for Your Delhi Station Halt?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowOpenApp(true)}
              className="shrink-0 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#16a34a] hover:bg-[#22c55e] text-white font-extrabold text-sm transition-colors cursor-pointer"
            >
              <span>Open App</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
