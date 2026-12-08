"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import HowItWorksFlow from "@/components/HowItWorksFlow";
import WhyThisMomentSection from "@/components/WhyThisMomentSection";
import { ArrowRight, ChevronRight, Train, ShieldCheck, Smartphone } from "lucide-react";

const OPERATIONS_STEPS = [
  {
    code: "STEP 01",
    title: "Live PNR & Halt Matching",
    text: "Enter your 10-digit PNR or train number. RailQuick detects the exact arrival platform, stoppage duration, and coach placement automatically.",
  },
  {
    code: "STEP 02",
    title: "Station Packing at MRP",
    text: "Your chilled beverages, fast charger cables, or OTC medicines are sealed inside a tamper-evident RailQuick kraft carry bag at 100% printed MRP.",
  },
  {
    code: "STEP 03",
    title: "Coach Doorway Handoff",
    text: "Our verified uniformed runner meets you right beside your coach doorway before departure — zero platform running required.",
  },
];

export default function HowItWorksClientPage() {
  const [showOpenApp, setShowOpenApp] = useState(false);
  const [showCheckPnr, setShowCheckPnr] = useState(false);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <OpenAppModal isOpen={showOpenApp} onClose={() => setShowOpenApp(false)} />
      <CheckPnrModal isOpen={showCheckPnr} onClose={() => setShowCheckPnr(false)} />
      <Navbar onOpenPnrModal={() => setShowCheckPnr(true)} />

      <main className="flex-1 pt-24 sm:pt-28">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 sm:pb-14">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-6">
            <Link href="/" className="hover:text-[#16a34a] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#16a34a]">How It Works</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[10.5px] font-black uppercase tracking-[0.16em] mb-4">
                <ShieldCheck className="w-3.5 h-3.5" /> Live Coach Syncing
              </span>

              <h1 className="text-[32px] sm:text-5xl font-black text-[#0f172a] tracking-[-0.03em] leading-[1.06] mb-4">
                From Platform to{" "}
                <span className="text-[#16a34a]">Coach Seat</span>
              </h1>

              <p className="text-[14.5px] sm:text-[17px] text-slate-600 font-medium leading-relaxed mb-7 max-w-xl">
                Stop risking missed trains or paying inflated platform prices. Order essentials straight in the RailQuick app and receive a{" "}
                <strong className="font-extrabold text-slate-900">sealed kraft delivery</strong>{" "}
                handed directly at your train coach door.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowOpenApp(true)}
                  className="group inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm shadow-[0_12px_28px_rgba(22,163,74,0.28)] transition-all cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Open App</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowCheckPnr(true)}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white border border-slate-200 hover:border-emerald-300 text-slate-800 font-bold text-sm transition-colors cursor-pointer"
                >
                  <Train className="w-4 h-4 text-[#16a34a]" />
                  <span>Check PNR Status</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[28px] overflow-hidden border border-slate-200/80 shadow-[0_22px_55px_rgba(15,23,42,0.12)] aspect-[16/10] bg-slate-900">
                <img
                  src="/images/hero-v12-desktop.jpg"
                  alt="Verified RailQuick runner delivering kraft bag to train passenger at Vande Bharat coach doorway"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 3 iPhone Step Showcase Matching Homepage */}
        <HowItWorksFlow />

        {/* Clean 3-Column Platform Operations Breakdown */}
        <section className="py-12 sm:py-16 bg-white border-t border-slate-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {OPERATIONS_STEPS.map((item) => (
                <div
                  key={item.code}
                  className="rounded-[24px] bg-[#f8f9fa] border border-slate-200/80 p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block text-[10.5px] font-black tracking-widest text-[#16a34a] mb-2">
                      {item.code}
                    </span>
                    <h2 className="text-lg font-black text-slate-900 tracking-tight mb-2">
                      {item.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <WhyThisMomentSection />

        <section className="pt-10 pb-20 sm:pb-24 bg-[#f5f6f4] text-center px-4">
          <button
            type="button"
            onClick={() => setShowOpenApp(true)}
            className="inline-flex items-center gap-2.5 h-12 px-8 rounded-full bg-[#0f172a] hover:bg-[#16a34a] text-white font-extrabold text-sm shadow-lg transition-colors cursor-pointer"
          >
            <span>Try RailQuick Web App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
