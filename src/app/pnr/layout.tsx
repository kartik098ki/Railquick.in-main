import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Check 10-Digit PNR Status & Live Train Journey Telemetry",
  description:
    "Enter your 10-digit Indian Railways PNR number to check booking confirmation status, coach and berth numbers, and real-time train running location.",
  alternates: {
    canonical: "https://railquick.in/pnr",
  },
  openGraph: {
    title: "Check 10-Digit PNR Status & Live Train Journey | RailQuick",
    description:
      "Instant PNR status lookup with coach/berth verification and live station timeline.",
    url: "https://railquick.in/pnr",
    type: "website",
  },
};

export default function PnrLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
