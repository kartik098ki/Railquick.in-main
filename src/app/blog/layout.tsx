import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Train Travel Guides, Packing Checklists & Stories",
  description:
    "Explore practical Indian railway travel guides, New Delhi & Hazrat Nizamuddin station tips, overnight train packing checklists, and coach-gate essential delivery stories by RailQuick.",
  alternates: {
    canonical: "https://railquick.in/blog",
  },
  openGraph: {
    title: "Train Travel Guides, Packing Checklists & Stories | RailQuick",
    description:
      "Practical stories, verified checklists, and passenger insights to make every Indian train journey more convenient.",
    url: "https://railquick.in/blog",
    type: "website",
    images: ["/images/blog/blog-1.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Train Travel Guides & Checklists | RailQuick",
    description:
      "Practical stories, verified checklists, and passenger insights to make every Indian train journey more convenient.",
    images: ["/images/blog/blog-1.webp"],
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
