import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pilot Test Phase Results & Validation Journey | RailQuick",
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
    type: "website",
  },
};

export default function TestPhaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
