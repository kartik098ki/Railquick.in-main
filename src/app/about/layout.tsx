import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About RailQuick Private Limited — Our Story & Mission",
  description:
    "Learn how RailQuick Private Limited is building a station-linked convenience platform to deliver everyday travel essentials to train coach gates during scheduled halts.",
  alternates: {
    canonical: "https://railquick.in/about",
  },
  openGraph: {
    title: "About RailQuick Private Limited — Our Story & Mission",
    description:
      "Meet the team behind RailQuick and learn how we are solving mid-journey forgotten essentials for Indian train passengers.",
    url: "https://railquick.in/about",
    type: "website",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
