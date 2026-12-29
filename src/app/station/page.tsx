import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { STATION_SEO_PAGES } from "@/data/seoHubPages";
import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Cities & Railway Stations — 32 Major Indian Hubs",
  description:
    "Live train seat delivery at Anand Vihar Terminal (ANVT), New Delhi — plus 24/7 live train status and upcoming waitlists across 32 Indian cities including Mumbai, Kolkata, Bengaluru, Chennai, Jaipur, Lucknow, Hyderabad, Patna & Pune.",
  canonicalPath: "/station",
});

const ZONES = ["Delhi NCR", "North", "East & Northeast", "West", "Central", "South"] as const;

export default function StationHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-10">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">RailQuick Network</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Cities &amp; Railway Stations</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            ANVT (New Delhi) is live today for on-seat essentials &amp; RailQuick Cafe. Explore 32 major Indian cities and railway junctions for live train tracking, local travel tips, and waitlist priority.
          </p>
        </header>

        {ZONES.map((zone) => {
          const list = STATION_SEO_PAGES.filter((st) => st.zone === zone);
          if (list.length === 0) return null;
          return (
            <section key={zone} className="space-y-3">
              <h2 className="text-lg font-black text-slate-900">{zone}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {list.map((st) => (
                  <Link
                    key={st.slug}
                    href={`/station/${st.slug}`}
                    className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-slate-900">{st.code}</span>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          st.status === "live"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {st.status === "live" ? "LIVE" : "SOON"}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800">{st.city}</p>
                    <p className="text-[11px] text-slate-500 leading-snug">{st.name}</p>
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
