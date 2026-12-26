import type { Metadata } from "next";
import { cleanSeoTitle } from "@/lib/seoMeta";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import SeoLandingTemplate from "@/components/seo/SeoLandingTemplate";

const pageData = SEO_LANDING_PAGES["10-minute-train-delivery"];

export const metadata: Metadata = {
  title: cleanSeoTitle(pageData.seoTitle),
  description: pageData.metaDescription,
  keywords: pageData.keywords,
  alternates: {
    canonical: "https://railquick.in/10-minute-train-delivery",
  },
  openGraph: {
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    url: "https://railquick.in/10-minute-train-delivery",
    siteName: "RailQuick",
    type: "website",
    images: ["/images/hero-railquick-desktop.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    images: ["/images/hero-railquick-desktop.jpg"],
  },
};

export default function TenMinuteTrainDeliveryPage() {
  return <SeoLandingTemplate data={pageData} />;
}
