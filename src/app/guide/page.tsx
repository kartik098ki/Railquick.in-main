import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GUIDE_SEO_PAGES } from "@/data/seoHubPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Indian Railways Guides — IRCTC PNR, Live Status, Food & Quick Delivery",
  description: "Practical passenger guides for 10-minute train delivery, IRCTC PNR check, live train running status, overnight emergency kits, baby care & OTC first-aid.",
  canonicalPath: "/guide",
});

export default function GuideHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Passenger Playbooks</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">RailQuick Travel &amp; IRCTC Guides</h1>
          <p className="text-sm text-slate-600">Step-by-step answers for faster, safer Indian Railways journeys.</p>
        </header>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GUIDE_SEO_PAGES.map((g) => (
            <Link key={g.slug} href={`/guide/${g.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1.5">
              <span className="text-[10.5px] font-black text-emerald-700 uppercase">{g.badge}</span>
              <h2 className="text-base font-extrabold text-slate-900 leading-snug">{g.h1}</h2>
              <p className="text-xs text-slate-500 line-clamp-2">{g.metaDescription}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
