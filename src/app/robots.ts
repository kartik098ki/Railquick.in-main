import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Traditional Search Engines & AI Search/Citation Crawlers (Explicitly Allowed on Public Pages)
      {
        userAgent: [
          "*",
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Claude-SearchBot",
          "Applebot",
          "Applebot-Extended",
          "Gemini-Deep-Research",
          "DuckDuckBot",
          "cohere-ai",
        ],
        allow: [
          "/",
          "/llms.txt",
          "/llms-full.txt",
          "/deliver-in-10-min-at-delhi-railway-station",
          "/10-minute-train-delivery",
          "/train-essentials-delivery",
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
        disallow: ["/api/", "/pnr/result", "/_next/"],
      },
      // Standalone Bulk Dataset / Model-Training Scrapers (Allowed on public marketing/llms docs, disallowed on dynamic routes)
      {
        userAgent: ["GPTBot", "Google-Extended", "ClaudeBot", "CCBot"],
        allow: [
          "/",
          "/llms.txt",
          "/llms-full.txt",
          "/deliver-in-10-min-at-delhi-railway-station",
          "/10-minute-train-delivery",
          "/delhi-railway-station-delivery",
          "/blog",
          "/faq",
          "/services",
          "/cities",
          "/how-railquick-works",
        ],
        disallow: ["/api/", "/pnr/result", "/_next/"],
      },
    ],
    sitemap: "https://railquick.in/sitemap.xml",
    host: "https://railquick.in",
  };
}
