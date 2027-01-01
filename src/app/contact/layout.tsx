import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact RailQuick Support, Brands & Partnerships | RailQuick",
  description:
    "Reach RailQuick Private Limited in Delhi NCR for passenger support, order complaints, vendor onboarding, brand sponsorships, or direct founder inquiries.",
  alternates: {
    canonical: "https://railquick.in/contact",
  },
  openGraph: {
    title: "Contact RailQuick Support & Partnerships",
    description:
      "Direct support inbox, founder access, vendor & brand partnership contact for RailQuick in India.",
    url: "https://railquick.in/contact",
    type: "website",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
