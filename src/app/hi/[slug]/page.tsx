import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoMultilingualTemplate from "@/components/seo/SeoMultilingualTemplate";
import { HI_MAP, HI_SEO_PAGES } from "@/data/seoMultilingualPages";

export function generateStaticParams() {
  return HI_SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = HI_MAP[slug];
  if (!page) return { title: "Not Found | RailQuick" };
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: { canonical: `https://railquick.in/hi/${page.slug}` },
  };
}

export default async function HindiDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = HI_MAP[slug];
  if (!page) notFound();
  return <SeoMultilingualTemplate page={page} basePath="/hi" />;
}
