import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pilot Test Phase Results & Validation Journey",
  description:
    "See how RailQuick is testing and validating scheduled station-halt essential deliveries, vendor coordination, and coach-gate handoffs across select routes.",
  alternates: {
    canonical: "https://railquick.in/test-phase",
  },
  openGraph: {
    title: "Pilot Test Phase & Validation Journey | RailQuick",
    description:
      "Inside RailQuick's real-world pilot validation for train passenger essential delivery.",
    url: "https://railquick.in/test-phase",
    siteName: "RailQuick",
    type: "website",
    images: [{ url: "https://railquick.in/images/hero-v12-desktop.jpg", alt: "RailQuick Pilot Test Phase" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pilot Test Phase & Validation Journey | RailQuick",
    description:
      "Inside RailQuick's real-world pilot validation for train passenger essential delivery.",
    images: ["https://railquick.in/images/hero-v12-desktop.jpg"],
  },
};

export default function TestPhaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
