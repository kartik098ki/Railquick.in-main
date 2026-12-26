import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoMultilingualTemplate from "@/components/seo/SeoMultilingualTemplate";
import { HI_MAP, HI_SEO_PAGES } from "@/data/seoMultilingualPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export function generateStaticParams() {
  return HI_SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = HI_MAP[slug];
  if (!page) return { title: "Not Found" };
  return buildSeoMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    canonicalPath: `/hi/${page.slug}`,
    keywords: page.keywords,
    lang: page.htmlLang || "hi-IN",
    languages: {
      "hi-IN": `https://railquick.in/hi/${page.slug}`,
      "en-IN": "https://railquick.in/order",
    },
  });
}

export default async function HindiDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = HI_MAP[slug];
  if (!page) notFound();
  return <SeoMultilingualTemplate page={page} basePath="/hi" />;
}
