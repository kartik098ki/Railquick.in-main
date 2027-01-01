import type { Metadata } from "next";
import { buildSeoMetadata } from "@/lib/seoMeta";

export const metadata: Metadata = buildSeoMetadata({
  title: "Partner with RailQuick — Onboard Brands & Sponsor In-Train Ads",
  description:
    "Reach 1.50L+ train passengers directly at coach doors and inside the RailQuick App. Partner with RailQuick for D2C product distribution, in-train quick commerce, FMCG sampling, or high-intent app sponsorships across Indian Railways.",
  canonicalPath: "/partner",
  keywords: [
    "partner with RailQuick",
    "partnership with RailQuick",
    "RailQuick brand partnership",
    "RailQuick advertising and sponsorship",
    "partnership with IRCTC",
    "IRCTC brand partnership",
    "IRCTC food and essentials partner alternative",
    "railway catering brand partner India",
    "sell products in Indian Railways trains",
    "quick commerce in train India",
    "quick commerce partner railway stations",
    "blinkit on train",
    "zepto on train",
    "swiggy instamart on train",
    "zoop train food delivery alternative",
    "ixigo train delivery alternative",
    "in-train brand marketing and sampling India",
    "FMCG D2C distribution train passengers",
    "sponsor train travel app India",
    "list food snacks drinks hygiene OTC brands on train",
  ],
});

const partnerSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Partner with RailQuick — Brand Distribution & In-App Sponsorships",
  provider: {
    "@type": "Organization",
    name: "RailQuick Private Limited",
    url: "https://railquick.in",
  },
  areaServed: "IN",
  description:
    "Brand onboarding and in-app sponsorship platform reaching 1.50L+ Indian Railways travelers with quick-commerce seat delivery and app placements.",
  url: "https://railquick.in/partner",
};

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(partnerSchema) }}
      />
      {children}
    </>
  );
}
