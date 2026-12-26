import type { Metadata } from "next";
import { cleanSeoTitle } from "@/lib/seoMeta";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import ServicesClientPage from "@/components/pages/ServicesClientPage";

const pageData = SEO_LANDING_PAGES["services"];

export const metadata: Metadata = {
  title: cleanSeoTitle(pageData.seoTitle),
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
    images: ["/images/hero-v12-desktop.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: pageData.seoTitle,
    description: pageData.metaDescription,
    images: ["/images/hero-v12-desktop.jpg"],
  },
};

export default function ServicesPage() {
  return <ServicesClientPage />;
}
