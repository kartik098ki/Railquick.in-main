import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HINGLISH_SEO_PAGES } from "@/data/seoMultilingualPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "RailQuick Hinglish Guides — Train Me Saman Kaise Mangaye?",
  description: "Easy Hinglish guides for ordering blanket, soap, USB Type-C charger, earbuds, Dolo 650, Kurkure, water, food & PNR check on Indian Railways.",
  canonicalPath: "/hinglish",
  languages: { "en-IN": "https://railquick.in/hinglish", "hi-IN": "https://railquick.in/hi" },
});

export default function HinglishHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Hinglish Guides</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Train Me Saman Kaise Mangaye?</h1>
          <p className="text-sm sm:text-base text-slate-600">Simple Hinglish guides for train journeys, essentials, PNR &amp; live status.</p>
        </header>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HINGLISH_SEO_PAGES.map((p) => (
            <Link key={p.slug} href={`/hinglish/${p.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1.5">
              <span className="text-[10.5px] font-black text-emerald-700 uppercase">{p.badge}</span>
              <h2 className="text-base font-extrabold text-slate-900 leading-snug">{p.h1}</h2>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
