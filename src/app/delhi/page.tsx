import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { DELHI_CATEGORIES, DELHI_STATIONS } from "@/data/seoDelhiHub";
import { buildSeoMetadata } from "@/lib/seoMeta";
import { ArrowRight, MapPin, Train } from "lucide-react";

export const metadata: Metadata = buildSeoMetadata({
  title: "Delhi Railway Stations Delivery — ANVT, NDLS, NZM, DLI, DEE & DEC",
  description:
    "Order food, sealed water, snacks, Kurkure, OTC medicines, phone chargers, hygiene, baby diapers & comfort essentials across Delhi railway stations. Live daily at ANVT.",
  canonicalPath: "/delhi",
  keywords: [
    "delhi railway station delivery",
    "order essentials at delhi railway station",
    "anand vihar anvt train delivery",
    "new delhi railway station ndls delivery",
    "hazrat nizamuddin nzm train essentials",
    "old delhi dli train delivery",
    "10 minute train delivery delhi",
  ],
});

export default function DelhiHubPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
      { "@type": "ListItem", position: 2, name: "Delhi Railway Stations", item: "https://railquick.in/delhi" },
    ],
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-10">
        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
            <MapPin className="w-3.5 h-3.5" /> Delhi NCR Rail Network
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
            Order Essentials Across Delhi Railway Stations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            Live now at <strong>Anand Vihar Terminal (ANVT)</strong> for 10-minute on-seat delivery of water, snacks, OTC medicines, chargers, hygiene, baby care &amp; RailQuick Cafe. Explore category guides and waitlist updates for NDLS, NZM, DLI, DEE, and DEC.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black shadow-sm"
            >
              <span>Order at ANVT Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/check-train"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
            >
              <Train className="w-4 h-4 text-emerald-700" />
              <span>Track Live Train</span>
            </Link>
          </div>
        </header>

        <div className="space-y-8">
          {DELHI_STATIONS.map((st) => {
            const isLive = st.status === "live";
            return (
              <section key={st.slug} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-black text-slate-900">
                        <Link href={`/station/${st.slug}`} className="hover:text-emerald-700">
                          {st.name} ({st.code})
                        </Link>
                      </h2>
                      <span
                        className={`text-[10.5px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          isLive ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {isLive ? "LIVE NOW" : "COMING SOON"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{st.area} · {st.trainCountNote}</p>
                  </div>
                  <Link
                    href={`/station/${st.slug}`}
                    className="text-xs font-extrabold text-emerald-700 hover:underline shrink-0"
                  >
                    Station overview →
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {DELHI_CATEGORIES.map((cat) => (
                    <Link
                      key={`${st.slug}-${cat.slug}`}
                      href={`/delhi/${st.slug}/${cat.slug}`}
                      className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
                    >
                      <p className="text-sm font-extrabold text-slate-900 leading-snug">{cat.shortTitle}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cat.hindiTitle}</p>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
