import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import { ALL_ROUTE_SEO_SLUGS, ROUTE_SEO_MAP, ROUTE_SEO_PAGES } from "@/data/seoRoutes";
import { SEO_ITEM_MAP } from "@/data/seoItemPages";
import { TRAIN_SEO_MAP } from "@/data/seoTrainPages";
import { STATION_SEO_MAP } from "@/data/seoHubPages";
import { buildSeoMetadata } from "@/lib/seoMeta";
import { ArrowRight, HelpCircle, MapPin, Train } from "lucide-react";

export function generateStaticParams() {
  return ALL_ROUTE_SEO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const r = ROUTE_SEO_MAP[slug];
  if (!r) return { title: "Not Found" };
  return buildSeoMetadata({
    title: `${r.fromCity} to ${r.toCity} Train Guide — Stops, Essentials & Live Status`,
    description: `Traveling from ${r.fromCity} (${r.fromCode}) to ${r.toCity} (${r.toCode})? Duration ${r.duration}, key stops (${r.keyStops}), matching trains, and travel essentials checklist.`,
    canonicalPath: `/route/${r.slug}`,
    keywords: [
      `${r.fromCity.toLowerCase()} to ${r.toCity.toLowerCase()} train`,
      `${r.fromCity.toLowerCase()} to ${r.toCity.toLowerCase()} train essentials`,
      `food water medicine ${r.fromCity.toLowerCase()} ${r.toCity.toLowerCase()} train`,
    ],
  });
}

export default async function RouteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const route = ROUTE_SEO_MAP[slug];
  if (!route) notFound();

  const canonicalUrl = `https://railquick.in/route/${route.slug}`;
  const trains = route.trainSlugs.map((s) => TRAIN_SEO_MAP[s]).filter(Boolean);
  const stations = route.stationSlugs.map((s) => STATION_SEO_MAP[s]).filter(Boolean);
  const items = route.itemSlugs.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);
  const otherRoutes = ROUTE_SEO_PAGES.filter((x) => x.slug !== route.slug).slice(0, 6);

  const faqs = [
    {
      q: `How long does the train journey from ${route.fromCity} to ${route.toCity} take?`,
      a: `Typical trains cover the ${route.distanceKm} stretch in ${route.duration}, halting through ${route.keyStops}.`,
    },
    {
      q: `Is RailQuick delivery active on the ${route.fromCity} to ${route.toCity} route?`,
      a: route.hasAnvtLive
        ? `Yes, trains halting at Anand Vihar Terminal (ANVT) can order sealed essentials and RailQuick Cafe live on railquick.in/app. Live PNR and running status work 24/7 for every stop.`
        : `Live PNR and running status work 24/7 across this entire corridor. On-seat delivery at ${route.fromCode} and ${route.toCode} hubs is launching next via our waitlist.`,
    },
    {
      q: `What should I pack for ${route.fromCity} to ${route.toCity}?`,
      a: route.tip,
    },
  ];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Routes", item: "https://railquick.in/route" },
        { "@type": "ListItem", position: 3, name: `${route.fromCity} to ${route.toCity}`, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Essentials for ${route.fromCity} to ${route.toCity} Train`,
      itemListElement: items.map((it, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: it.name,
        url: `https://railquick.in/order/${it.slug}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/route" className="hover:text-emerald-700">Routes</Link>
          <span>/</span>
          <span className="text-slate-800">{route.fromCity} to {route.toCity}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              {route.hasAnvtLive ? "ANVT Delivery Live" : "24/7 Live Tracking"}
            </span>
            <span className="text-xs font-bold text-slate-500">{route.distanceKm} · {route.duration}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
            {route.fromCity} to {route.toCity} Train Guide
          </h1>

          {/* Clean corridor bar */}
          <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">Origin</p>
              <p className="text-lg font-black text-slate-900">{route.fromCity}</p>
              <p className="text-xs font-semibold text-emerald-700">{route.fromCode}</p>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <div className="hidden sm:block w-16 h-px bg-slate-300" />
              <Train className="w-5 h-5 text-emerald-700" />
              <div className="hidden sm:block w-16 h-px bg-slate-300" />
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold text-slate-500 uppercase">Destination</p>
              <p className="text-lg font-black text-slate-900">{route.toCity}</p>
              <p className="text-xs font-semibold text-emerald-700">{route.toCode}</p>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{route.note}</p>
          <p className="text-sm text-slate-700 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
            <strong className="text-emerald-950">On-board note: </strong>{route.tip}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link href={route.hasAnvtLive ? "/app" : "/check-train"} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black">
              <span>{route.hasAnvtLive ? "Order for ANVT Halt" : "Track Live Trains"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/pnr" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold">
              Check PNR Status
            </Link>
          </div>
        </header>

        {trains.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900">Popular Trains on This Route</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {trains.map((tr) => (
                <Link key={tr.slug} href={`/train/${tr.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1">
                  <p className="text-xs font-black text-emerald-700">#{tr.number} · {tr.type}</p>
                  <p className="text-sm font-extrabold text-slate-900 leading-snug">{tr.name}</p>
                  <p className="text-[11px] text-slate-500">{tr.route}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-lg font-black text-slate-900">What Passengers Keep Handy</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {items.map((it) => (
              <Link key={it.slug} href={`/order/${it.slug}`} className="bg-white rounded-2xl border border-slate-200 p-3.5 hover:border-emerald-300 flex items-center gap-3">
                {it.image && (
                  <div className="w-12 h-12 rounded-xl bg-[#f4f7f5] flex items-center justify-center p-1 shrink-0">
                    <img src={it.image} alt={it.name} className="max-h-full max-w-full object-contain" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-900 leading-snug truncate">{it.shortTitle}</p>
                  <p className="text-[11px] font-semibold text-emerald-700">{it.availability === "live-anvt" ? "Live ANVT" : "Request"}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {stations.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-700" /> Key Stations Along the Way
            </h2>
            <div className="flex flex-wrap gap-2">
              {stations.map((st) => (
                <Link key={st.slug} href={`/station/${st.slug}`} className="text-xs font-bold px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-emerald-300">
                  {st.code} · {st.city}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" /> FAQs
          </h2>
          <div className="divide-y divide-slate-100">
            {faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-extrabold text-slate-900">{f.q}</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-black text-slate-900">Other Popular Corridors</h2>
          <div className="flex flex-wrap gap-2">
            {otherRoutes.map((o) => (
              <Link key={o.slug} href={`/route/${o.slug}`} className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">
                {o.fromCity} → {o.toCity}
              </Link>
            ))}
          </div>
        </section>

        <SeoShareBar url={canonicalUrl} title={`${route.fromCity} to ${route.toCity} Train Guide`} summary={route.duration} />
      </main>
      <Footer />
    </div>
  );
}
