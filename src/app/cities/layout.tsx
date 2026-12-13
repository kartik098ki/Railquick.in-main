import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Delhi Railway Station Delivery in 10 Minutes (NDLS, ANVT, NZM)",
  description:
    "Order essentials in 10 minutes right to your train seat in Delhi — New Delhi (NDLS), Anand Vihar (ANVT), Hazrat Nizamuddin (NZM) & Old Delhi (DLI). Sealed Bisleri water, chargers, OTC medicines, sterile Hygiene Essentials (sanitizer, wipes & seat spray), and City Specials at 100% MRP.",
  keywords: [
    "10 minute train delivery Delhi",
    "New Delhi railway station delivery NDLS",
    "Anand Vihar terminal ANVT essentials",
    "Hazrat Nizamuddin NZM train delivery",
    "order in 10 minutes on train Delhi",
    "train hygiene kit sanitizer wipes Delhi station",
    "toilet seat sanitizer wet wipes train seat delivery",
  ],
  alternates: {
    canonical: "https://railquick.in/cities",
  },
  openGraph: {
    title: "Train & Hygiene Essentials Delivered in 10 Minutes in Delhi | RailQuick",
    description:
      "Fast on-seat delivery of sealed water, chargers, emergency OTC care, sterile hygiene essentials & city specials across major Delhi railway stations.",
    url: "https://railquick.in/cities",
    type: "website",
  },
};

export default function CitiesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
