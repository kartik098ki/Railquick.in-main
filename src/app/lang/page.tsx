import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { REGIONAL_LANG_PAGES } from "@/data/seoMultilingualPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "RailQuick in 8+ Indian Languages — Regional Passenger Guides",
  description: "Read how to order train essentials, water, chargers, medicines & snacks on Indian Railways in Tamil, Telugu, Marathi, Bengali, Gujarati, Punjabi, Kannada & Malayalam.",
  canonicalPath: "/lang",
  languages: {
    "en-IN": "https://railquick.in/order",
    "hi-IN": "https://railquick.in/hi",
    "ta-IN": "https://railquick.in/lang/ta",
    "te-IN": "https://railquick.in/lang/te",
    "mr-IN": "https://railquick.in/lang/mr",
    "bn-IN": "https://railquick.in/lang/bn",
    "gu-IN": "https://railquick.in/lang/gu",
    "pa-IN": "https://railquick.in/lang/pa",
    "kn-IN": "https://railquick.in/lang/kn",
    "ml-IN": "https://railquick.in/lang/ml",
  },
});

export default function LangHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">India Regional Languages</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">RailQuick Across Indian Languages</h1>
          <p className="text-sm sm:text-base text-slate-600">Also explore <Link href="/hi" className="text-emerald-700 font-bold underline">Hindi (हिन्दी)</Link>, <Link href="/hinglish" className="text-emerald-700 font-bold underline">Hinglish</Link>, and <Link href="/order" className="text-emerald-700 font-bold underline">English</Link>.</p>
        </header>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REGIONAL_LANG_PAGES.map((p) => (
            <Link key={p.slug} href={`/lang/${p.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1.5">
              <p className="text-base font-black text-emerald-700">{p.nativeName}</p>
              <p className="text-xs text-slate-600 line-clamp-2">{p.h1}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
