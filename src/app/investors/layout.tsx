import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Investor Relations — 100% Bootstrapped | RailQuick",
  description:
    "Investor Relations update for RailQuick Private Limited. RailQuick is currently 100% bootstrapped and self-funded by its founders.",
  alternates: {
    canonical: "https://railquick.in/investors",
  },
  openGraph: {
    title: "Investor Relations — 100% Bootstrapped | RailQuick",
    description:
      "RailQuick Private Limited is currently 100% bootstrapped and founder-funded.",
    url: "https://railquick.in/investors",
    type: "website",
  },
};

export default function InvestorsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
