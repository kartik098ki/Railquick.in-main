import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import { SEO_ITEM_MAP, ITEM_CATEGORY_META, type SeoItemPage } from "@/data/seoItemPages";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Info,
  Train,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";

export default function SeoItemTemplate({ item }: { item: SeoItemPage }) {
  const canonicalUrl = `https://railquick.in/order/${item.slug}`;
  const isLive = item.availability === "live-anvt";
  const catMeta = ITEM_CATEGORY_META[item.category];
  const related = item.relatedSlugs.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
      { "@type": "ListItem", position: 2, name: "Order on Train", item: "https://railquick.in/order" },
      { "@type": "ListItem", position: 3, name: item.name, item: canonicalUrl },
    ],
  };

  const productOrServiceSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description: item.answerFirst,
    category: item.categoryLabel,
    ...(item.image ? { image: `https://railquick.in${item.image}` } : {}),
    brand: { "@type": "Brand", name: "RailQuick" },
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "INR",
      availability: isLive
        ? "https://schema.org/InStock"
        : "https://schema.org/PreOrder",
      areaServed: { "@type": "Country", name: "India" },
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: item.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbSchema, productOrServiceSchema, faqSchema]) }}
      />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-emerald-700">Home</Link>
          <span>/</span>
          <Link href="/order" className="hover:text-emerald-700">Order on Train</Link>
          <span>/</span>
          <span className="text-slate-800">{item.shortTitle}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
          <div className="space-y-3 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                  isLive
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-600" : "bg-amber-500"}`} />
                {isLive ? "Live at ANVT" : "Coming Soon • Request"}
              </span>
              <Link
                href={`/${catMeta.hubSlug}`}
                className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full hover:bg-emerald-50 hover:text-emerald-700"
              >
                {item.categoryLabel}
              </Link>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 leading-tight">
              {item.h1}
            </h1>

            <p className="text-sm font-medium text-slate-600">
              {item.packSize} • <strong className="text-slate-900">{item.priceLabel}</strong>
            </p>
            <p className="text-xs text-slate-500">
              {item.hindiLabel} · <em>{item.hinglishLabel}</em>
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black shadow-md transition-colors"
              >
                <span>{isLive ? "Open App to Order" : "Open App & Request"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/check-train"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition-colors"
              >
                <Train className="w-4 h-4 text-emerald-700" />
                <span>Live Train Status</span>
              </Link>
            </div>
            <p className="text-[11.5px] font-medium text-slate-500">
              Delivered straight to your train coach door. {isLive ? "Live now at Anand Vihar (ANVT)." : "Live status 24/7; open app to check availability."}
            </p>
          </div>

          {item.image && (
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl bg-[#f4f7f5] border border-slate-200 flex items-center justify-center p-3 shrink-0 mx-auto sm:mx-0">
              <img
                src={item.image}
                alt={`${item.name} — ${item.packSize}`}
                className="max-w-full max-h-full object-contain drop-shadow-sm"
              />
            </div>
          )}
        </header>

        <section className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-800">
              <Info className="w-3.5 h-3.5" />
              At a Glance
            </p>
            <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
              {item.answerFirst}
            </p>
          </div>
          <Link
            href="/app"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-xs font-black shrink-0 shadow-sm"
          >
            <span>Open App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>

        {item.cautionNote && (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-950 font-medium leading-relaxed">
              {item.cautionNote}
            </p>
          </section>
        )}

        <section className="grid sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-lg font-black text-slate-900">Why Train Passengers Need This</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.whyNeeded}</p>
            <ul className="space-y-2 pt-1">
              {item.checklist.map((c) => (
                <li key={c} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-700" />
              Halt Delivery Tips
            </h2>
            <ul className="space-y-2.5">
              {item.haltTips.map((t) => (
                <li key={t} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Visible FAQs matching FAQPage JSON-LD 1:1 */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" />
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-100">
            {item.faqs.map((f) => (
              <div key={f.q} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">{f.q}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900">Related Train Essentials</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/order/${r.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-2"
                >
                  <p className="text-sm font-extrabold text-slate-900 leading-snug">{r.shortTitle}</p>
                  <span className="text-[11px] font-bold text-emerald-700">
                    {r.availability === "live-anvt" ? "Live ANVT →" : "Request →"}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <SeoShareBar
          url={canonicalUrl}
          title={item.h1}
          summary={item.packSize}
        />

        <div className="flex flex-wrap gap-2 text-xs font-bold pt-2">
          <Link href="/pnr" className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">Check PNR</Link>
          <Link href="/station/anvt" className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">ANVT Live Station</Link>
          <Link href="/train" className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">Train Directory</Link>
          <Link href="/hi" className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">हिन्दी गाइड</Link>
          <Link href="/hinglish" className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">Hinglish Guides</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
