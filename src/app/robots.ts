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
          "DuckDuckBot",
        ],
        allow: [
          "/",
          "/llms.txt",
          "/llms-full.txt",
          "/train-essentials-delivery",
          "/train-seat-delivery",
          "/train-travel-essentials",
          "/railway-station-delivery",
          "/delhi-railway-station-delivery",
          "/how-railquick-works",
          "/services",
          "/faq",
          "/blog",
        ],
        disallow: ["/api/", "/pnr/result", "/_next/"],
      },
      // Standalone Bulk Dataset / Model-Training Scrapers (Allowed on public marketing/llms docs, disallowed on dynamic routes)
      {
        userAgent: ["GPTBot", "Google-Extended", "ClaudeBot", "CCBot"],
        allow: ["/", "/llms.txt", "/llms-full.txt", "/blog", "/faq", "/services", "/how-railquick-works"],
        disallow: ["/api/", "/pnr/result", "/_next/"],
      },
    ],
    sitemap: "https://railquick.in/sitemap.xml",
    host: "https://railquick.in",
  };
}
