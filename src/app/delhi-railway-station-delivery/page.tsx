import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import DelhiStationsClientPage from "@/components/pages/DelhiStationsClientPage";

const pageData = SEO_LANDING_PAGES["delhi-railway-station-delivery"];

export const metadata: Metadata = {
  title: pageData.seoTitle,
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
    images: ["/og-image.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    images: ["/og-image.webp"],
  },
};

export default function DelhiStationsPage() {
  return <DelhiStationsClientPage />;
}
