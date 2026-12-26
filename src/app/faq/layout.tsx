import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQ) — English, Hindi & Hinglish",
  description:
    "Find clear answers about RailQuick train essentials delivery, coach-gate handoff, Delhi railway stations (NDLS, NZM, DLI, ANVT), PNR tracking, and hygiene/baby care products in English, Hindi, and Hinglish.",
  keywords: [
    "RailQuick FAQ",
    "how to get essentials delivered in train",
    "can I order hygiene products during a train journey",
    "ट्रेन में जरूरी सामान कैसे मंगाएं",
    "train me zaroori saman kaise mangaye",
    "New Delhi station par train me saman kaise mangaye",
  ],
  alternates: {
    canonical: "https://railquick.in/faq",
  },
  openGraph: {
    title: "RailQuick FAQ — Train Essentials Delivery (English, Hindi & Hinglish)",
    description:
      "Complete passenger Q&A covering train seat delivery, Delhi railway stations, hygiene & baby care essentials, and live PNR tracking.",
    url: "https://railquick.in/faq",
    siteName: "RailQuick",
    type: "website",
    images: ["/images/hero-v12-desktop.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "RailQuick FAQ — Train Essentials Delivery",
    description:
      "Answers in English, Hindi, and Hinglish for Indian railway passengers.",
    images: ["/images/hero-v12-desktop.jpg"],
  },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
