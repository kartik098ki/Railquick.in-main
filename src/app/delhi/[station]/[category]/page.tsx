import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import {
  ALL_DELHI_COMBOS,
  DELHI_CATEGORIES,
  DELHI_CATEGORY_MAP,
  DELHI_STATIONS,
  DELHI_STATION_MAP,
  getDelhiItems,
  type DelhiCategorySlug,
  type DelhiStationCode,
} from "@/data/seoDelhiHub";
import { buildSeoMetadata } from "@/lib/seoMeta";
import { ArrowRight, CheckCircle2, HelpCircle, Info, MapPin, Train } from "lucide-react";

export function generateStaticParams() {
  return ALL_DELHI_COMBOS.map((c) => ({ station: c.station, category: c.category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ station: string; category: string }>;
}): Promise<Metadata> {
  const { station, category } = await params;
  const st = DELHI_STATION_MAP[station as DelhiStationCode];
  const cat = DELHI_CATEGORY_MAP[category as DelhiCategorySlug];
  if (!st || !cat) return { title: "Not Found" };

  const isLive = st.status === "live";
  const title = isLive
    ? `${cat.title} at ${st.name} (${st.code}) — Live Seat Delivery`
    : `${cat.title} at ${st.name} (${st.code}) — Delhi Station Guide`;
  const description = isLive
    ? `Order ${cat.title.toLowerCase()} (${cat.hinglishPhrase}) straight to your train seat at ${st.name} (${st.code}), Delhi. Sealed items, fair printed MRP, live train sync.`
    : `${cat.title} for trains at ${st.name} (${st.code}), ${st.area}. Track live trains 24/7 and join the waitlist for on-seat delivery of ${cat.hinglishPhrase}.`;

  return buildSeoMetadata({
    title,
    description,
    canonicalPath: `/delhi/${st.slug}/${cat.slug}`,
    keywords: [
      ...cat.keywords.map((k) => `${k} ${st.code.toLowerCase()}`),
      `${cat.shortTitle.toLowerCase()} at ${st.name.toLowerCase()}`,
      `${st.code.toLowerCase()} ${cat.slug.replace(/-/g, " ")}`,
      "delhi railway station delivery",
    ],
  });
}

export default async function DelhiStationCategoryPage({
  params,
}: {
  params: Promise<{ station: string; category: string }>;
}) {
  const { station, category } = await params;
  const st = DELHI_STATION_MAP[station as DelhiStationCode];
  const cat = DELHI_CATEGORY_MAP[category as DelhiCategorySlug];
  if (!st || !cat) notFound();

  const isLive = st.status === "live";
  const items = getDelhiItems(cat.slug);
  const canonicalUrl = `https://railquick.in/delhi/${st.slug}/${cat.slug}`;
  const otherCategories = DELHI_CATEGORIES.filter((c) => c.slug !== cat.slug);
  const otherStations = DELHI_STATIONS.filter((s) => s.slug !== st.slug);

  const faqs = [
    {
      q: `Can I order ${cat.title.toLowerCase()} on my train at ${st.name} (${st.code})?`,
      a: isLive
        ? `Yes. ${st.name} (${st.code}) is live daily on railquick.in/app (06:00 AM – 11:30 PM). Enter your PNR or train number 15 minutes before arrival to check live stock and order straight to your seat.`
        : `Live PNR and train running status are active 24/7 for ${st.code}. On-seat delivery of ${cat.title.toLowerCase()} at ${st.name} is launching next — join the 1.30L+ passenger waitlist at railquick.in/#download.`,
    },
    {
      q: `Which ${cat.shortTitle.toLowerCase()} items are popular at ${st.code}?`,
      a: `Passengers frequently look for ${items
        .slice(0, 6)
        .map((i) => i.shortTitle)
        .join(", ")} on routes serving ${st.corridors}.`,
    },
    {
      q: `What if my train arriving at ${st.code} is running late?`,
      a: `RailQuick tracks live train arrival and delay minutes via railquick.in/check-train, keeping delivery preparation aligned with your actual arrival window.`,
    },
  ];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Delhi Stations", item: "https://railquick.in/delhi" },
        { "@type": "ListItem", position: 3, name: st.shortName, item: `https://railquick.in/station/${st.slug}` },
        { "@type": "ListItem", position: 4, name: cat.shortTitle, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${cat.title} at ${st.name} (${st.code})`,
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/delhi" className="hover:text-emerald-700">Delhi Stations</Link>
          <span>/</span>
          <Link href={`/station/${st.slug}`} className="hover:text-emerald-700">{st.code}</Link>
          <span>/</span>
          <span className="text-slate-800">{cat.shortTitle}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                isLive ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              {isLive ? `LIVE NOW • ${st.code}` : `Coming Soon • ${st.code}`}
            </span>
            <span className="text-xs font-bold text-slate-500">{st.area}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
            {cat.title} at {st.name} ({st.code})
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            {st.hindiName} — {cat.hindiTitle}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={isLive ? "/app" : "/#download"}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black shadow-sm"
            >
              <span>{isLive ? `Order at ${st.code} on App` : `Join ${st.code} Waitlist`}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/check-train"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
            >
              <Train className="w-4 h-4 text-emerald-700" />
              <span>Check Live Train</span>
            </Link>
          </div>
        </header>

        <section className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 sm:p-6 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-800">
            <Info className="w-3.5 h-3.5" /> Station Overview
          </p>
          <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
            {cat.summary} {st.platformNote}
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-black text-slate-900">
            {cat.shortTitle} Items for {st.code} Passengers ({items.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {items.map((it) => {
              const itemLive = isLive && it.availability === "live-anvt";
              return (
                <Link
                  key={it.slug}
                  href={`/order/${it.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="space-y-2">
                    {it.image && (
                      <div className="h-24 rounded-xl bg-[#f4f7f5] flex items-center justify-center p-2">
                        <img
                          src={it.image}
                          alt={`${it.name} at ${st.code}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 leading-snug">{it.shortTitle}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{it.packSize}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1 text-[11px] font-black">
                    <span className="text-slate-700 truncate">{it.priceLabel}</span>
                    <span className={itemLive ? "text-emerald-700 shrink-0" : "text-amber-700 shrink-0"}>
                      {itemLive ? "Live →" : "Request →"}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-2.5">
          <h2 className="text-lg font-black text-slate-900">Helpful Tips for {st.code}</h2>
          <ul className="space-y-2 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{cat.deliveryTip}</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Routes served at {st.code}: {st.corridors}.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Keep your coach (e.g., B2, S5) and seat number handy for fast coach-side handoff.</span>
            </li>
          </ul>
        </section>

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

        <section className="grid sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-black text-slate-900">More at {st.shortName}</h2>
            <div className="flex flex-wrap gap-2">
              {otherCategories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/delhi/${st.slug}/${c.slug}`}
                  className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-800"
                >
                  {c.shortTitle}
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-base font-black text-slate-900">{cat.shortTitle} at Other Delhi Stations</h2>
            <div className="flex flex-wrap gap-2">
              {otherStations.map((s) => (
                <Link
                  key={s.slug}
                  href={`/delhi/${s.slug}/${cat.slug}`}
                  className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-800"
                >
                  {s.code} · {s.slug === "anvt" ? "Live" : s.name.split(" ")[0]}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <SeoShareBar url={canonicalUrl} title={`${cat.title} at ${st.name} (${st.code})`} summary={st.area} />
      </main>
      <Footer />
    </div>
  );
}
