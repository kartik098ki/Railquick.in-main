import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StationSeoView } from "@/components/seo/SeoStationGuideTemplate";
import { ALL_STATION_SEO_SLUGS, STATION_SEO_MAP } from "@/data/seoHubPages";

export function generateStaticParams() {
  return ALL_STATION_SEO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const st = STATION_SEO_MAP[slug];
  if (!st) return { title: "Not Found | RailQuick" };
  return {
    title: st.metaTitle,
    description: st.metaDescription,
    keywords: st.keywords,
    alternates: { canonical: `https://railquick.in/station/${st.slug}` },
  };
}

export default async function StationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const st = STATION_SEO_MAP[slug];
  if (!st) notFound();
  return <StationSeoView station={st} />;
}
