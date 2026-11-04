"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Rocket, Sparkles } from "lucide-react";

export default function InvestorsPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 pt-36 pb-20">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors bg-white border border-slate-200 hover:bg-slate-100 px-4 py-2 rounded-full shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-5">
            <Rocket className="w-3.5 h-3.5" />
            Investor Relations
          </div>

          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-6">
            We Are 100% Bootstrapped
          </h1>

          <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 max-w-2xl mx-auto mb-6">
            <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-widest mb-2">
              <Sparkles className="w-4 h-4" /> Current Funding Status
            </div>
            <p className="text-slate-200 text-base md:text-lg leading-relaxed font-medium">
              <strong>RailQuick Private Limited</strong> is still <strong>100% bootstrapped</strong> and independently funded by its founders. We have not raised external institutional funding up to this point and remain focused on building and validating our platform for train passengers.
            </p>
          </div>

          <p className="text-slate-500 text-sm">
            For investor relations or strategic inquiries, reach us at{" "}
            <a
              href="mailto:contact@railquick.in"
              className="text-blue-600 font-bold hover:underline"
            >
              contact@railquick.in
            </a>
            .
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
