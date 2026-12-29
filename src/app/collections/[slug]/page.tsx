import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SeoShareBar from "@/components/seo/SeoShareBar";
import { ALL_COLLECTION_SEO_SLUGS, COLLECTION_SEO_MAP, COLLECTION_SEO_PAGES } from "@/data/seoCollections";
import { SEO_ITEM_MAP } from "@/data/seoItemPages";
import { buildSeoMetadata } from "@/lib/seoMeta";
import { ArrowRight, HelpCircle, Train } from "lucide-react";

export function generateStaticParams() {
  return ALL_COLLECTION_SEO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const col = COLLECTION_SEO_MAP[slug];
  if (!col) return { title: "Not Found" };
  return buildSeoMetadata({
    title: col.title,
    description: col.description,
    canonicalPath: `/collections/${col.slug}`,
  });
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const col = COLLECTION_SEO_MAP[slug];
  if (!col) notFound();

  const canonicalUrl = `https://railquick.in/collections/${col.slug}`;
  const items = col.itemSlugs.map((s) => SEO_ITEM_MAP[s]).filter(Boolean);
  const others = COLLECTION_SEO_PAGES.filter((c) => c.slug !== col.slug).slice(0, 5);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://railquick.in" },
        { "@type": "ListItem", position: 2, name: "Collections", item: "https://railquick.in/collections" },
        { "@type": "ListItem", position: 3, name: col.h1, item: canonicalUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: col.h1,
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
      mainEntity: col.faqs.map((f) => ({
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
          <Link href="/collections" className="hover:text-emerald-700">Collections</Link>
          <span>/</span>
          <span className="text-slate-800">{col.badge}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <span className="inline-flex px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
            {col.badge}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900">{col.h1}</h1>
          <p className="text-sm sm:text-base text-slate-700 max-w-2xl leading-relaxed">{col.intro}</p>
          <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5 max-w-2xl">
            {col.practicalNote}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/app" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-sm font-black">
              <span>Open RailQuick App</span>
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
              className="bg-white rounded-2xl border border-slate-200 p-3.5 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="space-y-2">
                {it.image && (
                  <div className="h-24 rounded-xl bg-[#f4f7f5] flex items-center justify-center p-2">
                    <img src={it.image} alt={it.name} className="max-h-full max-w-full object-contain" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-extrabold text-slate-900 leading-snug">{it.shortTitle}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{it.packSize}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] font-black">
                <span className="text-slate-700 truncate">{it.priceLabel}</span>
                <span className={it.availability === "live-anvt" ? "text-emerald-700 shrink-0" : "text-amber-700 shrink-0"}>
                  {it.availability === "live-anvt" ? "Live ANVT →" : "Request →"}
                </span>
              </div>
            </Link>
          ))}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-lg font-black flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-700" /> FAQs
          </h2>
          <div className="divide-y divide-slate-100">
            {col.faqs.map((f) => (
              <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-sm font-extrabold text-slate-900">{f.q}</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-black text-slate-900">More Travel Kits</h2>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => (
              <Link key={o.slug} href={`/collections/${o.slug}`} className="text-xs font-bold px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-300">
                {o.h1}
              </Link>
            ))}
          </div>
        </section>

        <SeoShareBar url={canonicalUrl} title={col.h1} summary={col.badge} />
      </main>
      <Footer />
    </div>
  );
}
