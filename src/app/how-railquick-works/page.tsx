import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import HowItWorksClientPage from "@/components/pages/HowItWorksClientPage";

const pageData = SEO_LANDING_PAGES["how-railquick-works"];

export const metadata: Metadata = {
  title: pageData.seoTitle,
  description: pageData.metaDescription,
  keywords: pageData.keywords,
  alternates: {
    canonical: "https://railquick.in/how-railquick-works",
  },
  openGraph: {
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    url: "https://railquick.in/how-railquick-works",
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

export default function HowRailQuickWorksPage() {
  return <HowItWorksClientPage />;
}
