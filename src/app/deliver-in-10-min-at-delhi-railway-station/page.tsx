import type { Metadata } from "next";
import { cleanSeoTitle } from "@/lib/seoMeta";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import SeoLandingTemplate from "@/components/seo/SeoLandingTemplate";

const pageData = SEO_LANDING_PAGES["deliver-in-10-min-at-delhi-railway-station"];

export const metadata: Metadata = {
  title: cleanSeoTitle(pageData.seoTitle),
  description: pageData.metaDescription,
  keywords: pageData.keywords,
  alternates: {
    canonical: "https://railquick.in/deliver-in-10-min-at-delhi-railway-station",
  },
  openGraph: {
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    url: "https://railquick.in/deliver-in-10-min-at-delhi-railway-station",
    siteName: "RailQuick",
    type: "website",
    images: ["/images/ndls-station-real.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    images: ["/images/ndls-station-real.jpg"],
  },
};

export default function DeliverTenMinDelhiRailwayStationPage() {
  return <SeoLandingTemplate data={pageData} />;
}
