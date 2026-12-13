"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PNRInput from "@/components/pnr/PNRInput";
import { Train, Clock, ShieldCheck, Ticket, Navigation, ArrowRight } from "lucide-react";

export default function PnrPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckPnr = async (pnr: string) => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Reuse client sessionStorage cache if this exact PNR was checked within the last 90 seconds
      if (typeof window !== "undefined") {
        try {
          const cachedRaw = window.sessionStorage.getItem(`rq_pnr_result_v1:${pnr}`);
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw);
            if (parsed?.data && Date.now() - (parsed.timestamp || 0) < 90_000) {
              router.push(`/pnr/result?pnr=${pnr}`);
              return;
            }
          }
        } catch {}
      }

      const res = await fetch(`/api/railkit/pnr?pnr=${pnr}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMessage(
          json.error || "We couldn't find a valid journey for this PNR. Check the number and try again."
        );
        setIsLoading(false);
        return;
      }

      // Store verified response in sessionStorage so /pnr/result renders instantaneously without a 2nd API call
      if (typeof window !== "undefined" && json.data) {
        try {
          window.sessionStorage.setItem(
            `rq_pnr_result_v1:${pnr}`,
            JSON.stringify({
              data: json.data,
              timestamp: Date.now(),
            })
          );
        } catch {}
      }

      // Navigate to dedicated result dashboard with verified PNR
      router.push(`/pnr/result?pnr=${pnr}`);
    } catch {
      setErrorMessage("We're having trouble checking your journey right now. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-100 selection:text-emerald-900">
      {/* Global Navbar */}
      <Navbar />

      <main className="flex-1 pt-32 sm:pt-36 pb-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center">
          {/* Authentic PNR Header Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-xs font-extrabold mb-4 shadow-2xs">
            <Ticket className="w-3.5 h-3.5 text-[#16a34a]" />
            <span>IRCTC PNR &amp; Seat Status Check</span>
          </div>

          {/* Clear Real-World Heading */}
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-3">
            Check Your{" "}
            <span className="text-[#16a34a]">PNR Status</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed font-medium mb-7">
            Enter your 10-digit IRCTC PNR number to view live coach &amp; berth allocation, chart preparation, and running train delay.
          </p>

          {/* Large 10-Digit PNR Input Form */}
          <div className="mb-4">
            <PNRInput onCheck={handleCheckPnr} isLoading={isLoading} />
          </div>

          {/* Live Trust Micro-Copy: 1,20,000+ Users Checked (Single Crisp Line) */}
          <div className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-[10.5px] sm:text-xs font-semibold text-slate-600 mb-6 whitespace-nowrap max-w-full overflow-hidden">
            <span className="inline-flex rounded-full h-2 w-2 bg-emerald-500 shrink-0" />
            <span className="whitespace-nowrap">
              <strong className="font-extrabold text-slate-900">1,20,000+ users</strong> checked PNR, availability &amp; live train
            </span>
          </div>

          {/* Loading Skeleton State (Section 3) */}
          {isLoading && (
            <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm animate-pulse space-y-4 my-6 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-slate-200" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
              <div className="h-20 bg-slate-100 rounded-2xl" />
              <div className="text-center py-2">
                <span className="text-xs font-bold text-slate-500 animate-pulse flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Checking your journey...
                </span>
              </div>
            </div>
          )}

          {/* Error Message banner */}
          {errorMessage && (
            <div className="max-w-xl mx-auto p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-semibold my-4">
              {errorMessage}
            </div>
          )}

          {/* Practical 3-Feature Info Strip — Authentic Ticket & Coach Context */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mt-7 mb-2 text-left">
            <div className="bg-white rounded-2xl p-3.5 border border-slate-200/85 shadow-2xs">
              <div className="flex items-center gap-2 mb-1">
                <Ticket className="w-4 h-4 text-[#16a34a]" />
                <span className="text-xs font-black text-slate-900">Coach &amp; Seat Number</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-snug">
                Instant CNF / RAC / WL booking vs. current status &amp; chart prep check.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 border border-slate-200/85 shadow-2xs">
              <div className="flex items-center gap-2 mb-1">
                <Navigation className="w-4 h-4 text-[#16a34a]" />
                <span className="text-xs font-black text-slate-900">Live Running Location</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-snug">
                Automatically links your PNR to real-time platform &amp; speed updates.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-3.5 border border-slate-200/85 shadow-2xs">
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
                <span className="text-xs font-black text-slate-900">Where to find PNR?</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium leading-snug">
                Printed at the top-left of your IRCTC e-ticket, PDF, or booking SMS.
              </p>
            </div>
          </div>

          {/* Alternate flow link: Check Train directly without PNR (Section 11) */}
          <div className="mt-8 pt-6 border-t border-slate-200/60 flex items-center justify-center gap-2 text-xs text-slate-500">
            <span>Don't have your PNR handy?</span>
            <Link
              href="/check-train"
              className="text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 underline underline-offset-4"
            >
              <span>Track Train by Number or Name</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
