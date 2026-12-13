import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Search & Live Answer-Engine Crawlers (Allowed on public SEO pages only; API & build internals strictly blocked)
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Applebot",
          "DuckDuckBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Claude-SearchBot",
          "*",
        ],
        allow: [
          "/",
          "/llms.txt",
          "/pnr",
          "/check-train",
          "/deliver-in-10-min-at-delhi-railway-station",
          "/10-minute-train-delivery",
          "/train-essentials-delivery",
          "/train-hygiene-products",
          "/train-seat-delivery",
          "/train-travel-essentials",
          "/railway-station-delivery",
          "/delhi-railway-station-delivery",
          "/how-railquick-works",
          "/services",
          "/cities",
          "/about",
          "/contact",
          "/vendor",
          "/faq",
          "/blog",
        ],
        disallow: ["/api/", "/pnr/result", "/_next/", "/db/"],
      },
      // Block bulk dataset harvesters, site-cloning copiers & offline website downloaders
      {
        userAgent: [
          "HTTrack",
          "WebCopier",
          "SiteSucker",
          "Offline Explorer",
          "Wget",
          "curl",
          "CCBot",
          "Bytespider",
          "GPTBot",
          "Google-Extended",
          "ClaudeBot",
          "cohere-ai",
          "AhrefsBot",
          "SemrushBot",
          "DotBot",
          "MJ12bot",
          "DataForSeoBot",
          "ia_archiver",
          "archive.org_bot",
        ],
        disallow: ["/"],
      },
    ],
    sitemap: "https://railquick.in/sitemap.xml",
    host: "https://railquick.in",
  };
}
