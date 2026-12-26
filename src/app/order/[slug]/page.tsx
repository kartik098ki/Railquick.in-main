import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoItemTemplate from "@/components/seo/SeoItemTemplate";
import { ALL_SEO_ITEM_SLUGS, SEO_ITEM_MAP } from "@/data/seoItemPages";

import { buildSeoMetadata } from "@/lib/seoMeta";

export function generateStaticParams() {
  return ALL_SEO_ITEM_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = SEO_ITEM_MAP[slug];
  if (!item) return { title: "Not Found" };
  return buildSeoMetadata({
    title: item.metaTitle,
    description: item.metaDescription,
    canonicalPath: `/order/${item.slug}`,
    keywords: item.keywords,
    image: item.image,
    imageAlt: `${item.name} — ${item.packSize}`,
  });
}

export default async function OrderItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = SEO_ITEM_MAP[slug];
  if (!item) notFound();
  return <SeoItemTemplate item={item} />;
}
