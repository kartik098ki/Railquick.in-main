import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import {
  ALL_CITY_COMBOS,
  CITY_CATEGORIES,
  CITY_CATEGORY_MAP,
  CITY_MAP,
  MAJOR_CITIES,
  getCityCategoryItems,
  type CityCategorySlug,
  type CitySlug,
} from "@/data/seoCityMatrix";
import { TRAIN_SEO_MAP } from "@/data/seoTrainPages";
import { buildSeoMetadata } from "@/lib/seoMeta";
import { ArrowRight, HelpCircle, MapPin, Train } from "lucide-react";

export function generateStaticParams() {
  return ALL_CITY_COMBOS.map((c) => ({ city: c.city, category: c.category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}): Promise<Metadata> {
  const { city, category } = await params;
  const c = CITY_MAP[city as CitySlug];
  const cat = CITY_CATEGORY_MAP[category as CityCategorySlug];
  if (!c || !cat) return { title: "Not Found" };
  return buildSeoMetadata({
    title: `${cat.title} on Trains in ${c.name} (${c.stationCodes})`,
    description: `${cat.summary} Launching soon across ${c.name} (${c.stationCodes}). Track live trains 24/7 and join the waitlist on RailQuick.`,
    canonicalPath: `/city/${c.slug}/${cat.slug}`,
    keywords: [
      `${cat.shortTitle.toLowerCase()} train delivery ${c.name.toLowerCase()}`,
      `order ${cat.slug.replace(/-/g, " ")} ${c.name.toLowerCase()} railway station`,
      `${c.name.toLowerCase()} train essentials`,
    ],
  });
}

export default async function CityCategoryPage({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}) {
  const { city, category } = await params;
  const c = CITY_MAP[city as CitySlug];
  const cat = CITY_CATEGORY_MAP[category as CityCategorySlug];
  if (!c || !cat) notFound();

  const items = getCityCategoryItems(cat.slug);
  const trains = c.trainSlugs.map((s) => TRAIN_SEO_MAP[s]).filter(Boolean);
  const canonicalUrl = `https://railquick.in/city/${c.slug}/${cat.slug}`;
  const otherCats = CITY_CATEGORIES.filter((x) => x.slug !== cat.slug);
  const otherCities = MAJOR_CITIES.filter((x) => x.slug !== c.slug);

  const faqs = [
    {
      q: `Is on-seat delivery of ${cat.shortTitle.toLowerCase()} live in ${c.name}?`,
      a: `Live PNR and train status tracking work 24/7 for ${c.name} (${c.stationCodes}). On-seat delivery is currently live at Anand Vihar Terminal (ANVT), New Delhi — join the waitlist on railquick.in/#download for ${c.name}'s launch alert.`,
    },
    {
      q: `Which ${cat.shortTitle.toLowerCase()} items do passengers look for in ${c.name}?`,
      a: `Top items include ${items.slice(0, 6).map((i) => i.shortTitle).join(", ")}.`,
    },
  ];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Cities", item: "https://railquick.in/city" },
        { "@type": "ListItem", position: 3, name: `${c.name} · ${cat.shortTitle}`, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${cat.title} on Trains in ${c.name}`,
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

      <main className="max-w-5xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/city" className="hover:text-emerald-700">Cities</Link>
          <span>/</span>
          <Link href={`/station/${c.primaryStationSlug}`} className="hover:text-emerald-700">{c.name}</Link>
          <span>/</span>
          <span className="text-slate-800">{cat.shortTitle}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <MapPin className="w-3.5 h-3.5" /> Coming Soon · {c.stationCodes}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">
            {cat.title} on Trains in {c.name}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
            {cat.summary} {c.localNote}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5 max-w-2xl">
            {cat.tip}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/#download" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black">
              <span>Join {c.name} Waitlist</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/check-train" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 text-slate-800 text-sm font-bold">
              <Train className="w-4 h-4 text-emerald-700" />
              <span>Track Live Train</span>
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {items.map((it) => (
            <Link
              key={it.slug}
              href={`/order/${it.slug}`}
              className="bg-white rounded-2xl border border-slate-200 p-3.5 hover:border-emerald-300 flex flex-col justify-between gap-2"
            >
              <div className="space-y-2">
                {it.image && (
                  <div className="h-24 rounded-xl bg-[#f4f7f5] flex items-center justify-center p-2">
                    <img src={it.image} alt={`${it.name} in ${c.name}`} className="max-h-full max-w-full object-contain" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-extrabold text-slate-900 leading-snug">{it.shortTitle}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{it.packSize}</p>
                </div>
              </div>
              <span className="text-[11px] font-black text-amber-700">Waitlist / Request →</span>
            </Link>
          ))}
        </section>

        {trains.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900">Major Trains via {c.name}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {trains.map((tr) => (
                <Link key={tr.slug} href={`/train/${tr.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300">
                  <p className="text-xs font-black text-emerald-700">#{tr.number} · {tr.type}</p>
                  <p className="text-sm font-extrabold text-slate-900">{tr.name}</p>
                  <p className="text-xs text-slate-500">{tr.route}</p>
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
                <p className="mt-1 text-sm text-slate-600">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <h2 className="text-base font-black text-slate-900">More in {c.name}</h2>
            <div className="flex flex-wrap gap-2">
              {otherCats.map((oc) => (
                <Link key={oc.slug} href={`/city/${c.slug}/${oc.slug}`} className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800">
                  {oc.shortTitle}
                </Link>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <h2 className="text-base font-black text-slate-900">{cat.shortTitle} in Other Cities</h2>
            <div className="flex flex-wrap gap-2">
              {otherCities.map((oc) => (
                <Link key={oc.slug} href={`/city/${oc.slug}/${cat.slug}`} className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800">
                  {oc.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <SeoShareBar url={canonicalUrl} title={`${cat.title} on Trains in ${c.name}`} summary={c.stationCodes} />
      </main>
      <Footer />
    </div>
  );
}
