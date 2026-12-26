import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { STATION_SEO_PAGES } from "@/data/seoHubPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Railway Station Delivery Directory — 24 Major Indian Stations",
  description: "Live seat delivery at Anand Vihar Terminal (ANVT) plus 24/7 live train status and upcoming waitlists for NDLS, NZM, DLI, DEE, CSMT, MMCT, SBC, PNBE, HWH & more.",
  canonicalPath: "/station",
});

export default function StationHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Station Network</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Indian Railways Stations on RailQuick</h1>
          <p className="text-sm text-slate-600">ANVT (Delhi) is live now for coach delivery. All 24 hubs below support 24/7 live train &amp; PNR tracking.</p>
        </header>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {STATION_SEO_PAGES.map((st) => (
            <Link key={st.slug} href={`/station/${st.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-black text-slate-900">{st.code}</span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${st.status === "live" ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                  {st.status === "live" ? "LIVE" : "SOON"}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-700 leading-snug">{st.name}</p>
              <p className="text-[11px] text-slate-500">{st.city}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
