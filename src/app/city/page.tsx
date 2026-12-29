import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CITY_CATEGORIES, MAJOR_CITIES } from "@/data/seoCityMatrix";
import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Train Delivery Across Major Indian Cities — Mumbai, Kolkata, Bengaluru, Jaipur & More",
  description:
    "Explore food, water, snacks, OTC medicines & charger guides for train passengers in Mumbai, Kolkata, Bengaluru, Chennai, Hyderabad, Jaipur, Lucknow, Kanpur, Patna & Ahmedabad.",
  canonicalPath: "/city",
});

export default function CityHubPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-700">Pan-India Rollout</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Train Essentials by City</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Coach-gate delivery is live today in <Link href="/delhi" className="text-emerald-700 font-bold underline">Delhi (ANVT)</Link>. Pick any city below for station guides, live tracking, and waitlist priority.
          </p>
        </header>

        <div className="space-y-5">
          {MAJOR_CITIES.map((city) => (
            <section key={city.slug} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{city.name} <span className="text-sm font-bold text-slate-500">({city.stationCodes})</span></h2>
                  <p className="text-xs text-slate-500">{city.state} · Coming soon · 24/7 live train tracking active</p>
                </div>
                <Link href={`/station/${city.primaryStationSlug}`} className="text-xs font-extrabold text-emerald-700 hover:underline">
                  Station guide →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {CITY_CATEGORIES.map((cat) => (
                  <Link
                    key={`${city.slug}-${cat.slug}`}
                    href={`/city/${city.slug}/${cat.slug}`}
                    className="rounded-xl bg-[#f8fafc] border border-slate-200 p-3 hover:border-emerald-300 transition-colors"
                  >
                    <p className="text-xs font-extrabold text-slate-900">{cat.shortTitle}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{cat.hindiTitle}</p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
