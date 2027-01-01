import type { Metadata } from "next";
import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Partner with RailQuick — Onboard Your Brand for Train Passengers",
  description:
    "Reach 1.30L+ train passengers directly at station halts and coach seats. Partner with RailQuick to distribute your snacks, drinks, hygiene, health, comfort, and tech brands on Indian Railways.",
  canonicalPath: "/partner",
});

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
