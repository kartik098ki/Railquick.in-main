import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoMultilingualTemplate from "@/components/seo/SeoMultilingualTemplate";
import { REGIONAL_LANG_PAGES, REGIONAL_MAP } from "@/data/seoMultilingualPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export function generateStaticParams() {
  return REGIONAL_LANG_PAGES.map((p) => ({ code: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const page = REGIONAL_MAP[code];
  if (!page) return { title: "Not Found" };
  return buildSeoMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    canonicalPath: `/lang/${page.slug}`,
    keywords: page.keywords,
    lang: page.htmlLang,
    languages: {
      [page.htmlLang]: `https://railquick.in/lang/${page.slug}`,
      "en-IN": "https://railquick.in/order",
      "hi-IN": "https://railquick.in/hi",
    },
  });
}

export default async function LangDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const page = REGIONAL_MAP[code];
  if (!page) notFound();
  return <SeoMultilingualTemplate page={page} basePath="/lang" />;
}
