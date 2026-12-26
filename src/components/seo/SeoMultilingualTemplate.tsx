import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import { SEO_ITEM_MAP } from "@/data/seoItemPages";
import type { MultiSeoPage } from "@/data/seoMultilingualPages";
import { ArrowRight, CheckCircle2, HelpCircle, Sparkles, Train } from "lucide-react";

export default function SeoMultilingualTemplate({
  page,
  basePath,
}: {
  page: MultiSeoPage;
  basePath: "/hi" | "/hinglish" | "/lang";
}) {
  const canonicalUrl = `https://railquick.in${basePath}/${page.slug}`;
  const relatedItems = page.relatedOrderSlugs.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: page.nativeName, item: `https://railquick.in${basePath}` },
        { "@type": "ListItem", position: 3, name: page.h1, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.h1,
      description: page.metaDescription,
      url: canonicalUrl,
      inLanguage: page.htmlLang,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div lang={page.htmlLang} className="min-h-screen bg-[#f8fafc] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-7">
        <header className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
            {page.badge}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-slate-900">
            {page.h1}
          </h1>
          <div className="flex flex-wrap gap-2">
            {page.highlights.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-1.5 text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1 rounded-full"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {h}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black shadow-sm"
            >
              <span>{page.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pnr"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
            >
              <Train className="w-4 h-4 text-emerald-700" />
              <span>PNR / Live Train</span>
            </Link>
          </div>
        </header>

        <section className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-5 sm:p-6">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-emerald-800 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Direct Answer
          </p>
          <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
            {page.answerFirst}
          </p>
        </section>

        {page.sections.map((sec) => (
          <section key={sec.heading} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-2">
            <h2 className="text-lg font-black text-slate-900">{sec.heading}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
          </section>
        ))}

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" />
            FAQs
          </h2>
          <div className="divide-y divide-slate-100">
            {page.faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-extrabold text-slate-900">{f.q}</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {relatedItems.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900">Popular Items on Train</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {relatedItems.map((it) => (
                <Link
                  key={it.slug}
                  href={`/order/${it.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-3 hover:border-emerald-300 transition-colors"
                >
                  <p className="text-sm font-extrabold text-slate-900">{it.shortTitle}</p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-1">{it.hindiLabel}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
        <SeoShareBar url={canonicalUrl} title={page.h1} summary={page.nativeName} />
      </main>
      <Footer />
    </div>
  );
}
