import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import SeoLandingTemplate from "@/components/seo/SeoLandingTemplate";

const pageData = SEO_LANDING_PAGES["services"];

export const metadata: Metadata = {
  title: pageData.seoTitle,
  description: pageData.metaDescription,
  keywords: pageData.keywords,
  alternates: {
    canonical: "https://railquick.in/services",
  },
  openGraph: {
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    url: "https://railquick.in/services",
    siteName: "RailQuick",
    type: "website",
    images: ["/og-image.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    images: ["/og-image.webp"],
  },
};

export default function SeoLandingPage() {
  return <SeoLandingTemplate data={pageData} />;
}
