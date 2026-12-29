import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Become a Station Vendor Partner",
  description:
    "Own a pharmacy, general store, or retail shop near a major railway station? Apply to partner with RailQuick and fulfill essential orders for train passengers.",
  alternates: {
    canonical: "https://railquick.in/vendor",
  },
  openGraph: {
    title: "Become a Station Vendor Partner | RailQuick",
    description:
      "Partner your local pharmacy or convenience store near railway stations with RailQuick.",
    url: "https://railquick.in/vendor",
    siteName: "RailQuick",
    type: "website",
    images: [{ url: "https://railquick.in/images/hero-v12-desktop.jpg", alt: "RailQuick Station Vendor Partner" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Become a Station Vendor Partner | RailQuick",
    description:
      "Partner your local pharmacy or convenience store near railway stations with RailQuick.",
    images: ["https://railquick.in/images/hero-v12-desktop.jpg"],
  },
};

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
