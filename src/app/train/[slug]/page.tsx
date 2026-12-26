import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrainSeoView } from "@/components/seo/SeoStationGuideTemplate";
import { ALL_TRAIN_SEO_SLUGS, TRAIN_SEO_MAP } from "@/data/seoTrainPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export function generateStaticParams() {
  return ALL_TRAIN_SEO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tr = TRAIN_SEO_MAP[slug];
  if (!tr) return { title: "Not Found" };
  return buildSeoMetadata({
    title: tr.metaTitle,
    description: tr.metaDescription,
    canonicalPath: `/train/${tr.slug}`,
    keywords: tr.keywords,
  });
}

export default async function TrainDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tr = TRAIN_SEO_MAP[slug];
  if (!tr) notFound();
  return <TrainSeoView train={tr} />;
}
