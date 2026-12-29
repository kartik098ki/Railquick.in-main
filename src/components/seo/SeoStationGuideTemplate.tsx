import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import { SEO_ITEM_MAP } from "@/data/seoItemPages";
import { STATION_SEO_MAP, type StationSeoPage, type GuideSeoPage } from "@/data/seoHubPages";
import { DELHI_CATEGORIES, DELHI_STATION_MAP, type DelhiStationCode } from "@/data/seoDelhiHub";
import { TRAIN_SEO_MAP, type TrainSeoPage } from "@/data/seoTrainPages";
import { ArrowRight, CheckCircle2, HelpCircle, Info, MapPin, Train } from "lucide-react";

export function StationSeoView({ station }: { station: StationSeoPage }) {
  const isLive = station.status === "live";
  const canonicalUrl = `https://railquick.in/station/${station.slug}`;
  const items = station.popularItems.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);
  const popularTrains = station.popularTrainSlugs.map((s) => TRAIN_SEO_MAP[s]).filter(Boolean);
  const nearbyStations = station.nearbySlugs.map((s) => STATION_SEO_MAP[s]).filter(Boolean);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Cities & Stations", item: "https://railquick.in/station" },
        { "@type": "ListItem", position: 3, name: `${station.name} (${station.code})`, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "TrainStation",
      name: `${station.name} (${station.code})`,
      address: { "@type": "PostalAddress", addressLocality: station.city, addressRegion: station.state, addressCountry: "IN" },
      url: canonicalUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: station.faqs.map((f) => ({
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
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-7">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/station" className="hover:text-emerald-700">Cities &amp; Stations</Link>
          <span>/</span>
          <span className="text-slate-800">{station.city} ({station.code})</span>
        </nav>

        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${isLive ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-800 border border-amber-200"}`}>
              <MapPin className="w-3.5 h-3.5" />
              {isLive ? `LIVE NOW • ${station.code}` : `Coming Soon • ${station.code}`}
            </span>
            <span className="text-xs font-bold text-slate-500">{station.city}, {station.state} · {station.zone}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">{station.h1}</h1>
          <p className="text-sm text-slate-600">Major routes: <strong>{station.routes}</strong></p>
          <div className="flex flex-wrap gap-3">
            <Link href={isLive ? "/app" : "/#download"} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] text-white text-sm font-black shadow-sm">
              <span>{isLive ? "Order on RailQuick App" : `Join ${station.city} Waitlist`}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/check-train" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 text-slate-800 text-sm font-bold">
              <Train className="w-4 h-4 text-emerald-700" />
              <span>Track Live Trains</span>
            </Link>
          </div>
        </header>

        <section className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-800">
            <Info className="w-3.5 h-3.5" /> Station Overview
          </p>
          <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">{station.answerFirst}</p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-black text-slate-900">Traveling Through {station.city} ({station.code})</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{station.cityGuide}</p>
          <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <strong className="text-slate-900">Traveler tip: </strong>{station.regionalTip}
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-black">Passenger Tips at {station.code}</h2>
          <ul className="space-y-2">
            {station.tips.map((t) => (
              <li key={t} className="flex items-start gap-2 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>

        {popularTrains.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black">Popular Trains via {station.city} ({station.code})</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {popularTrains.map((tr) => (
                <Link key={tr.slug} href={`/train/${tr.slug}`} className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 space-y-1">
                  <p className="text-xs font-black text-emerald-700">#{tr.number} • {tr.type}</p>
                  <p className="text-sm font-extrabold text-slate-900">{tr.name}</p>
                  <p className="text-xs text-slate-500">{tr.route}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {station.slug in DELHI_STATION_MAP && (
          <section className="space-y-3">
            <h2 className="text-lg font-black">Browse Essentials by Category at {station.code}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DELHI_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/delhi/${station.slug as DelhiStationCode}/${cat.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300"
                >
                  <p className="text-sm font-extrabold text-slate-900">{cat.shortTitle}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{cat.hindiTitle}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-3">
          <h2 className="text-lg font-black">Top Essentials at {station.code}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((it) => (
              <Link key={it.slug} href={`/order/${it.slug}`} className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300">
                <p className="text-sm font-extrabold text-slate-900">{it.shortTitle}</p>
                <p className="text-[11px] font-bold text-emerald-700 mt-1">{it.availability === "live-anvt" ? "Live ANVT →" : "Request →"}</p>
              </Link>
            ))}
          </div>
        </section>

        {nearbyStations.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black">Connected Cities &amp; Stations</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {nearbyStations.map((ns) => (
                <Link key={ns.slug} href={`/station/${ns.slug}`} className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300">
                  <p className="text-sm font-black text-slate-900">{ns.code} · {ns.city}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">{ns.name}</p>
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
            {station.faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-extrabold text-slate-900">{f.q}</h3>
                <p className="mt-1 text-sm text-slate-600">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <SeoShareBar url={canonicalUrl} title={station.h1} summary={`${station.name} (${station.code})`} />
      </main>
      <Footer />
    </div>
  );
}

export function GuideSeoView({ guide }: { guide: GuideSeoPage }) {
  const canonicalUrl = `https://railquick.in/guide/${guide.slug}`;
  const items = guide.relatedOrderSlugs.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Guides", item: "https://railquick.in/guide" },
        { "@type": "ListItem", position: 3, name: guide.h1, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.h1,
      description: guide.metaDescription,
      image: ["https://railquick.in/images/hero-v12-desktop.jpg"],
      mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
      author: { "@type": "Organization", name: "RailQuick Private Limited" },
      publisher: {
        "@type": "Organization",
        name: "RailQuick Private Limited",
        logo: { "@type": "ImageObject", url: "https://railquick.in/logo.svg" },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((f) => ({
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
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-7">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/guide" className="hover:text-emerald-700">Guides</Link>
          <span>/</span>
          <span className="text-slate-800 truncate max-w-[240px]">{guide.badge}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-4">
          <span className="inline-flex px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
            {guide.badge}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">{guide.h1}</h1>
          <div className="flex flex-wrap gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] text-white text-sm font-black">
              <span>Open RailQuick App</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/pnr" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 text-slate-800 text-sm font-bold">Check PNR</Link>
          </div>
        </header>

        <section className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-800 mb-2">
            <Info className="w-3.5 h-3.5" /> Key Summary
          </p>
          <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">{guide.answerFirst}</p>
        </section>

        {guide.sections.map((sec) => (
          <section key={sec.heading} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-black text-slate-900">{sec.heading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
            <ul className="space-y-2">
              {sec.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {items.length > 0 && (
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((it) => (
              <Link key={it.slug} href={`/order/${it.slug}`} className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300">
                <p className="text-sm font-extrabold text-slate-900">{it.shortTitle}</p>
                <p className="text-[11px] font-bold text-emerald-700 mt-1">View Item →</p>
              </Link>
            ))}
          </section>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" /> FAQs
          </h2>
          {guide.faqs.map((f) => (
            <div key={f.q} className="pt-2">
              <h3 className="text-sm font-extrabold text-slate-900">{f.q}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.a}</p>
            </div>
          ))}
        </section>

        <SeoShareBar url={canonicalUrl} title={guide.h1} summary={guide.badge} />
      </main>
      <Footer />
    </div>
  );
}

export function TrainSeoView({ train }: { train: TrainSeoPage }) {
  const canonicalUrl = `https://railquick.in/train/${train.slug}`;
  const items = train.recommendedSlugs.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);
  const hubCode = train.primaryHub.split("/")[0].trim().toLowerCase();
  const hubStation = STATION_SEO_MAP[hubCode];

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Trains", item: "https://railquick.in/train" },
        { "@type": "ListItem", position: 3, name: `${train.number} ${train.name}`, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: train.faqs.map((f) => ({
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
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-7">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/train" className="hover:text-emerald-700">Trains</Link>
          <span>/</span>
          <span className="text-slate-800">#{train.number}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              <Train className="w-3.5 h-3.5" /> Train #{train.number} • {train.type}
            </span>
            {hubStation ? (
              <Link href={`/station/${hubStation.slug}`} className="text-xs font-bold text-emerald-700 hover:underline">
                Hub: {hubStation.code} ({hubStation.city})
              </Link>
            ) : (
              <span className="text-xs font-bold text-slate-500">Hub: {train.primaryHub}</span>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">{train.h1}</h1>
          <p className="text-sm font-medium text-slate-600">Route: <strong>{train.route}</strong></p>
          <div className="flex flex-wrap gap-3">
            <Link href="/app" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] text-white text-sm font-black">
              <span>Order on Train #{train.number}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/check-train" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 text-slate-800 text-sm font-bold">
              <span>Check Live Status</span>
            </Link>
          </div>
        </header>

        <section className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-800 mb-2">
            <Info className="w-3.5 h-3.5" /> Train Overview
          </p>
          <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">{train.answerFirst}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-black">Recommended Essentials for Train #{train.number}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((it) => (
              <Link key={it.slug} href={`/order/${it.slug}`} className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300">
                <p className="text-sm font-extrabold text-slate-900">{it.shortTitle}</p>
                <p className="text-[11px] font-bold text-emerald-700 mt-1">{it.availability === "live-anvt" ? "Live ANVT →" : "Request →"}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" /> FAQs
          </h2>
          <div className="divide-y divide-slate-100">
            {train.faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-extrabold text-slate-900">{f.q}</h3>
                <p className="mt-1 text-sm text-slate-600">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <SeoShareBar url={canonicalUrl} title={train.h1} summary={`Train #${train.number} (${train.route})`} />
      </main>
      <Footer />
    </div>
  );
}
