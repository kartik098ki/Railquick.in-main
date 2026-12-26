import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HI_SEO_PAGES } from "@/data/seoMultilingualPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "RailQuick हिन्दी गाइड — ट्रेन में सामान, दवा, चार्जर, पानी व खाना",
  description: "ट्रेन में कंबल, साबुन, चार्जर, दवा (Dolo 650, ORS), कुरकुरे, पानी, चाय-समोसा और PNR स्टेटस की पूरी हिन्दी गाइड।",
  canonicalPath: "/hi",
  lang: "hi-IN",
  languages: { "hi-IN": "https://railquick.in/hi", "en-IN": "https://railquick.in/order", "x-default": "https://railquick.in/order" },
});

export default function HindiHubPage() {
  return (
    <div lang="hi-IN" className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">हिन्दी यात्री गाइड</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">ट्रेन में जरूरी सामान कैसे मंगाएं?</h1>
          <p className="text-sm sm:text-base text-slate-600">आनंद विहार टर्मिनल (ANVT) पर 54+ एसेंशियल्स लाइव। नीचे किसी भी विषय पर टैप करें।</p>
        </header>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HI_SEO_PAGES.map((p) => (
            <Link key={p.slug} href={`/hi/${p.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1.5">
              <span className="text-[10.5px] font-black text-emerald-700 uppercase">{p.badge}</span>
              <h2 className="text-base font-extrabold text-slate-900 leading-snug">{p.h1}</h2>
              <p className="text-xs text-slate-500 line-clamp-2">{p.metaDescription}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
