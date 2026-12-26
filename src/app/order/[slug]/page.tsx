import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SeoItemTemplate from "@/components/seo/SeoItemTemplate";
import { ALL_SEO_ITEM_SLUGS, SEO_ITEM_MAP } from "@/data/seoItemPages";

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
  if (!item) return { title: "Not Found | RailQuick" };
  return {
    title: item.metaTitle,
    description: item.metaDescription,
    keywords: item.keywords,
    alternates: { canonical: `https://railquick.in/order/${item.slug}` },
    openGraph: {
      title: item.metaTitle,
      description: item.metaDescription,
      url: `https://railquick.in/order/${item.slug}`,
      type: "website",
      ...(item.image ? { images: [`https://railquick.in${item.image}`] } : {}),
    },
  };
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
