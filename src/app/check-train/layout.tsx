import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Train Running Status, Station Halts & Schedule Lookup",
  description:
    "Track any Indian Railways train live by 5-digit train number or name. View real-time station arrival/departure delays, platform numbers, and scheduled halt durations.",
  alternates: {
    canonical: "https://railquick.in/check-train",
  },
  openGraph: {
    title: "Live Train Running Status & Station Schedule | RailQuick",
    description:
      "Track Indian Railways trains live by number or name with real-time station halt timelines.",
    url: "https://railquick.in/check-train",
    type: "website",
  },
};

export default function CheckTrainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
