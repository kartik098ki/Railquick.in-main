import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrainSeoView } from "@/components/seo/SeoStationGuideTemplate";
import { ALL_TRAIN_SEO_SLUGS, TRAIN_SEO_MAP } from "@/data/seoTrainPages";

export function generateStaticParams() {
  return ALL_TRAIN_SEO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tr = TRAIN_SEO_MAP[slug];
  if (!tr) return { title: "Not Found | RailQuick" };
  return {
    title: tr.metaTitle,
    description: tr.metaDescription,
    keywords: tr.keywords,
    alternates: { canonical: `https://railquick.in/train/${tr.slug}` },
  };
}

export default async function TrainDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tr = TRAIN_SEO_MAP[slug];
  if (!tr) notFound();
  return <TrainSeoView train={tr} />;
}
