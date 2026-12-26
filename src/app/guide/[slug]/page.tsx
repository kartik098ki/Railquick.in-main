import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideSeoView } from "@/components/seo/SeoStationGuideTemplate";
import { ALL_GUIDE_SEO_SLUGS, GUIDE_SEO_MAP } from "@/data/seoHubPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export function generateStaticParams() {
  return ALL_GUIDE_SEO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDE_SEO_MAP[slug];
  if (!g) return { title: "Not Found" };
  return buildSeoMetadata({
    title: g.metaTitle,
    description: g.metaDescription,
    canonicalPath: `/guide/${g.slug}`,
    keywords: g.keywords,
    type: "article",
  });
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GUIDE_SEO_MAP[slug];
  if (!g) notFound();
  return <GuideSeoView guide={g} />;
}
