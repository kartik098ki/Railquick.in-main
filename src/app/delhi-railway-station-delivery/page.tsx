import type { Metadata } from "next";
import { cleanSeoTitle } from "@/lib/seoMeta";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import DelhiStationsClientPage from "@/components/pages/DelhiStationsClientPage";

const pageData = SEO_LANDING_PAGES["delhi-railway-station-delivery"];

export const metadata: Metadata = {
  title: cleanSeoTitle(pageData.seoTitle),
  description: pageData.metaDescription,
  keywords: pageData.keywords,
  alternates: {
    canonical: "https://railquick.in/delhi-railway-station-delivery",
  },
  openGraph: {
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    url: "https://railquick.in/delhi-railway-station-delivery",
    siteName: "RailQuick",
    type: "website",
    images: ["/images/hero-v12-desktop.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    images: ["/images/hero-v12-desktop.jpg"],
  },
};

export default function DelhiStationsPage() {
  return <DelhiStationsClientPage />;
}
