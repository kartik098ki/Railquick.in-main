import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ROUTE_SEO_PAGES } from "@/data/seoRoutes";
import { buildSeoMetadata } from "@/lib/seoMeta";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = buildSeoMetadata({
  title: "Popular Indian Railways Routes — Delhi, Mumbai, Kolkata, Patna & Bengaluru",
  description:
    "Explore 25 busy train routes across India for journey durations, key junction halts, live status links, and practical travel essentials checklists.",
  canonicalPath: "/route",
});

export default function RouteHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Train Corridors</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Popular Train Routes in India</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Pick your corridor to see typical run times, key junction stops, matching trains, and what passengers usually forget to pack.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ROUTE_SEO_PAGES.map((r) => (
            <Link
              key={r.slug}
              href={`/route/${r.slug}`}
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-emerald-700">{r.duration}</span>
                  {r.hasAnvtLive && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      ANVT LIVE
                    </span>
                  )}
                </div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <span>{r.fromCity}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{r.toCity}</span>
                </h2>
                <p className="text-xs text-slate-500">{r.fromCode} to {r.toCode} · {r.distanceKm}</p>
              </div>
              <p className="text-[11px] text-slate-600 truncate">Via {r.keyStops}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
