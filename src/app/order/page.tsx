import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SEO_ITEM_PAGES, ITEM_CATEGORY_META, type ItemSeoCategory } from "@/data/seoItemPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Order Essentials on Train — 84+ Items Directory",
  description:
    "Browse 84+ train travel items: blanket, soap, USB Type-C charger, power bank, earbuds, Dolo 650, ORS, Kurkure, Bisleri water, sanitary pads, baby diapers & cafe snacks.",
  canonicalPath: "/order",
});

const CATEGORIES = Object.keys(ITEM_CATEGORY_META) as ItemSeoCategory[];

export default function OrderDirectoryPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-10">
        <header className="space-y-3">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">RailQuick Complete Directory</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">Order Anything on a Train</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Live at Anand Vihar Terminal (ANVT) with 54+ essentials &amp; RailQuick Cafe. Explore comfort, chargers, medicines, snacks, hygiene, baby care &amp; hot food guides.
          </p>
        </header>

        {CATEGORIES.map((cat) => {
          const meta = ITEM_CATEGORY_META[cat];
          const items = SEO_ITEM_PAGES.filter((i) => i.category === cat);
          return (
            <section key={cat} className="space-y-3">
              <div>
                <h2 className="text-xl font-black text-slate-900">{meta.label}</h2>
                <p className="text-xs sm:text-sm text-slate-500">{meta.tagline}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {items.map((it) => (
                  <Link
                    key={it.slug}
                    href={`/order/${it.slug}`}
                    className="bg-white rounded-2xl border border-slate-200 p-3.5 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 leading-snug">{it.shortTitle}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{it.hindiLabel}</p>
                    </div>
                    <span className={`text-[10.5px] font-black ${it.availability === "live-anvt" ? "text-emerald-700" : "text-amber-700"}`}>
                      {it.availability === "live-anvt" ? "LIVE ANVT →" : "Request →"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </main>
      <Footer />
    </div>
  );
}
