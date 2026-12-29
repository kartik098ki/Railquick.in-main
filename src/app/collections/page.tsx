import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { COLLECTION_SEO_PAGES } from "@/data/seoCollections";
import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Train Travel Collections — Under ₹99, Pure Veg, Overnight & Seasonal Kits",
  description:
    "Curated checklists and essentials for Indian Railways: Under ₹99 basics, Pure Veg bites, family orders, overnight kits, summer hydration, monsoon & winter fog delays.",
  canonicalPath: "/collections",
});

export default function CollectionsHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Curated Kits</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Essentials by Journey &amp; Budget</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Ready lists for every season, group size, and budget — sold at printed retail MRP where live (currently ANVT daily).
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLLECTION_SEO_PAGES.map((col) => (
            <Link
              key={col.slug}
              href={`/collections/${col.slug}`}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-emerald-300 transition-colors space-y-2"
            >
              <span className="inline-block text-[10.5px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                {col.badge}
              </span>
              <h2 className="text-base font-extrabold text-slate-900 leading-snug">{col.h1}</h2>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{col.intro}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
