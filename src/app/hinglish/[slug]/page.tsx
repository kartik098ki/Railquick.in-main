import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoMultilingualTemplate from "@/components/seo/SeoMultilingualTemplate";
import { HINGLISH_MAP, HINGLISH_SEO_PAGES } from "@/data/seoMultilingualPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export function generateStaticParams() {
  return HINGLISH_SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = HINGLISH_MAP[slug];
  if (!page) return { title: "Not Found" };
  return buildSeoMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    canonicalPath: `/hinglish/${page.slug}`,
    keywords: page.keywords,
    lang: page.htmlLang || "en-IN",
    languages: {
      "en-IN": `https://railquick.in/hinglish/${page.slug}`,
      "hi-IN": "https://railquick.in/hi",
    },
  });
}

export default async function HinglishDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = HINGLISH_MAP[slug];
  if (!page) notFound();
  return <SeoMultilingualTemplate page={page} basePath="/hinglish" />;
}
