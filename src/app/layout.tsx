import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import WhatsAppFloatingButton from "@/components/WhatsAppFloatingButton";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://railquick.in"),
  title: {
    default: "RailQuick - India's Train Delivery App",
    template: "%s | RailQuick - India's Train Delivery App",
  },
  description:
    "Order travel essentials delivered to your train seat in minutes across Indian Railways. Sealed drinking water, fast phone chargers, emergency OTC medicines, hygiene products, baby-care essentials, and travel security locks delivered during station halts at printed retail MRP.",
  keywords: [
    // Rapid 10-Minute Train Quick-Commerce Intent (Trains Only)
    "10 minute train delivery",
    "order delivered in 10 minutes in train",
    "10 min delivery in train",
    "instant delivery in train",
    "quick commerce on trains India",
    "rapid train seat delivery",
    "fast delivery inside train",
    "instant train essentials delivery",
    "10 minute delivery at railway station",
    "blinkit style delivery in train",
    "quick delivery to train coach",
    "train me 10 minute me delivery",
    "train me instant saman delivery",
    "train me fast delivery",
    "ट्रेन में 10 मिनट में डिलीवरी",
    "ट्रेन में तुरंत सामान मंगाएं",
    // English Primary Intent
    "train essentials delivery",
    "train delivery service",
    "train seat delivery",
    "essentials delivered to train seat",
    "train journey essentials",
    "railway essentials delivery",
    "train passenger delivery",
    "delivery inside train",
    "train travel delivery",
    "order essentials in train",
    "order products in train",
    "train shopping delivery",
    "train seat shopping",
    "train journey shopping",
    "essentials during train journey",
    "emergency items in train",
    "travel essentials delivery",
    "train delivery app India",
    "train seat delivery India",
    "delivery to train coach",
    "water bottle in train",
    "charger in train",
    "phone charger in train",
    "medicine delivery in train",
    "hygiene products in train",
    "baby products in train",
    "locks in train",
    "travel pillow train",
    // Hindi Search Intent
    "ट्रेन में सामान डिलीवरी",
    "ट्रेन में सामान कैसे मंगाएं",
    "ट्रेन की सीट पर सामान डिलीवरी",
    "ट्रेन में जरूरी सामान कैसे मंगाएं",
    "ट्रेन में डिलीवरी सेवा",
    "ट्रेन में दवा कैसे मंगाएं",
    "ट्रेन में पानी कैसे मंगाएं",
    "ट्रेन में चार्जर कैसे मंगाएं",
    "ट्रेन में बच्चों का सामान",
    "ट्रेन में हाइजीन प्रोडक्ट",
    "ट्रेन में इमरजेंसी सामान",
    "ट्रेन यात्रा में जरूरी चीजें",
    "ट्रेन में भूल गया सामान कैसे मंगाएं",
    "ट्रेन में बैठे-बैठे सामान मंगाएं",
    // Hinglish Search Intent
    "train me saman kaise mangaye",
    "train me medicine kaise mangaye",
    "train me water kaise mangaye",
    "train me charger kaise mangaye",
    "train me snacks kaise mangaye",
    "train me seat par delivery",
    "train me seat tak saman",
    "train mein saman delivery",
    "train mein charger chahiye",
    "train mein paani chahiye",
    "train mein medicine chahiye",
    "train journey essentials",
    "train me baby products",
    "train me hygiene products",
    "train me travel essentials",
    "train me kuch bhool gaya",
    "train mein saman order karna",
    "train seat delivery India",
    "train me delivery kaha milegi",
    "New Delhi Railway Station train essentials delivery",
    "deliver in 10 min at Delhi railway station",
    "10 minute delivery at New Delhi railway station NDLS",
    "10 minute delivery at Anand Vihar Terminal ANVT",
    "10 minute train delivery Hazrat Nizamuddin NZM",
    "Old Delhi railway station DLI instant essentials",
    "quick commerce at Delhi railway station",
    "order water charger medicine at New Delhi station",
    "दिल्ली रेलवे स्टेशन पर 10 मिनट में डिलीवरी",
    "NDLS par 10 minute me saman delivery",
    "Hazrat Nizamuddin train travel essentials",
    "Northern India train seat delivery",
    "check PNR status live train tracking",
  ],
  authors: [{ name: "RailQuick Private Limited" }],
  creator: "RailQuick Private Limited",
  publisher: "RailQuick Private Limited",
  alternates: {
    canonical: "https://railquick.in",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "RailQuick - India's Train Delivery App",
    description:
      "Delivering drinking water, phone chargers, emergency OTC medicines, baby care & hygiene essentials directly to your train coach or seat across Indian Railways.",
    url: "https://railquick.in",
    siteName: "RailQuick",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/images/hero-v11-desktop.jpg",
        width: 1920,
        height: 1080,
        alt: "RailQuick delivery runner handing a sealed kraft parcel bag and water bottle to a passenger at an Indian Railways AC coach doorway",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RailQuick - India's Train Delivery App",
    description:
      "Delivering drinking water, phone chargers, OTC medicines, baby care & hygiene essentials to your train seat.",
    images: ["/images/hero-v11-desktop.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Global Schema: Organization + WebSite
  const organizationSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://railquick.in/#organization",
        name: "RailQuick Private Limited",
        alternateName: ["RailQuick", "RailQuick India"],
        url: "https://railquick.in",
        logo: {
          "@type": "ImageObject",
          url: "https://railquick.in/logo.svg",
          caption: "RailQuick Logo",
        },
        description:
          "RailQuick Private Limited connects Indian Railways passengers with essential products — including sealed drinking water, mobile chargers, emergency OTC medicines, hygiene kits, baby care, and travel comfort accessories — delivered directly to their coach and seat during scheduled train halts.",
        sameAs: [
          "https://www.instagram.com/railquick/",
          "https://www.linkedin.com/company/railquick/",
          "https://www.youtube.com/@Railquick",
          "https://x.com/railquick",
          "https://whatsapp.com/channel/0029VbEAoWw2975E8J4YzC0Y",
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "Customer Support",
            email: "support@railquick.in",
            areaServed: "IN",
            availableLanguage: ["English", "Hindi"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://railquick.in/#website",
        url: "https://railquick.in",
        name: "RailQuick",
        description: "India's First Train Journey Essentials On-Seat Delivery Platform",
        publisher: {
          "@id": "https://railquick.in/#organization",
        },
        potentialAction: [
          {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://railquick.in/pnr?pnr={search_term_string}",
            },
            "query-input": "required name=search_term_string",
          },
          {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://railquick.in/check-train?train={search_term_string}",
            },
            "query-input": "required name=search_term_string",
          },
        ],
      },
      {
        "@type": "Service",
        "@id": "https://railquick.in/#service",
        name: "Train Seat Essentials Delivery — 10 Min Delivery at Delhi Railway Stations",
        serviceType: "Railway Passenger Quick-Commerce",
        provider: {
          "@id": "https://railquick.in/#organization",
        },
        areaServed: [
          { "@type": "Country", name: "India" },
          { "@type": "TrainStation", name: "New Delhi Railway Station (NDLS)" },
          { "@type": "TrainStation", name: "Hazrat Nizamuddin Railway Station (NZM)" },
          { "@type": "TrainStation", name: "Old Delhi Junction (DLI)" },
          { "@type": "TrainStation", name: "Anand Vihar Terminal (ANVT)" },
          { "@type": "TrainStation", name: "Delhi Sarai Rohilla (DEE)" },
        ],
        description:
          "Rapid 10-minute-style on-seat delivery of everyday train essentials including sealed drinking water, mobile phone chargers, earbuds, emergency OTC health supplies, hygiene products, baby care items, and snacks at Delhi Railway Stations and across Indian Railways at 100% printed MRP.",
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        <link rel="preload" as="image" href="/images/logo-full.png" fetchPriority="high" />
        <link
          rel="preload"
          as="image"
          href="/images/hero-v12-desktop.jpg"
          media="(min-width: 768px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/hero-v12-mobile.jpg"
          media="(max-width: 767px)"
          fetchPriority="high"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="font-sans antialiased text-slate-900 bg-white">
        {children}
        <WhatsAppFloatingButton />
        <Toaster />
      </body>
    </html>
  );
}
