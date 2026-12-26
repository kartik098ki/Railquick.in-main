import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { TRAIN_SEO_PAGES } from "@/data/seoTrainPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Train-Wise Essentials & Live Status Directory — 50 Major Trains",
  description: "Explore 50 major Indian Railways trains (Rajdhani, Vande Bharat, Shatabdi & Superfast) for live running status, PNR check, food & seat essentials delivery.",
  canonicalPath: "/train",
});

export default function TrainHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Train Directory</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">50 Major Indian Railways Trains</h1>
          <p className="text-sm text-slate-600">Select your train to view live status tips, recommended essentials &amp; delivery availability.</p>
        </header>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TRAIN_SEO_PAGES.map((tr) => (
            <Link key={tr.slug} href={`/train/${tr.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-emerald-700">#{tr.number} • {tr.type}</span>
                <span className="text-[10.5px] font-bold text-slate-500">{tr.primaryHub}</span>
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 leading-snug">{tr.name}</h2>
              <p className="text-[11px] text-slate-500">{tr.route}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
