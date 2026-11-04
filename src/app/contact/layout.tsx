import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact RailQuick Support & Partnerships",
  description:
    "Get in touch with RailQuick Private Limited for passenger questions, pilot feedback, station vendor partnerships, or regulatory inquiries.",
  alternates: {
    canonical: "https://railquick.in/contact",
  },
  openGraph: {
    title: "Contact RailQuick Support & Partnerships",
    description:
      "Reach out to Team RailQuick in Delhi, India for customer support, pilot inquiries, or vendor onboarding.",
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
