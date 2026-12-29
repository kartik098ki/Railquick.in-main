import { MetadataRoute } from "next";
import { BLOG_ARTICLES } from "@/data/blogArticles";
import { ALL_SEO_LANDING_SLUGS } from "@/data/seoLandingPages";
import { ALL_SEO_ITEM_SLUGS } from "@/data/seoItemPages";
import {
  HI_SEO_PAGES,
  HINGLISH_SEO_PAGES,
  REGIONAL_LANG_PAGES,
} from "@/data/seoMultilingualPages";
import { ALL_STATION_SEO_SLUGS, ALL_GUIDE_SEO_SLUGS } from "@/data/seoHubPages";
import { ALL_TRAIN_SEO_SLUGS } from "@/data/seoTrainPages";
import { ALL_DELHI_COMBOS } from "@/data/seoDelhiHub";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://railquick.in";
  const currentDate = new Date().toISOString();

  const entries: MetadataRoute.Sitemap = [];
  const seen = new Set<string>();
  const add = (
    path: string,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: number
  ) => {
    const url = path ? `${baseUrl}${path}` : baseUrl;
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({ url, lastModified: currentDate, changeFrequency, priority });
  };

  // Core public pages (excludes /api/*, /pnr/result, and internal routes)
  add("", "daily", 1.0);
  add("/app", "daily", 0.98);
  add("/pnr", "daily", 0.95);
  add("/check-train", "daily", 0.95);
  add("/order", "daily", 0.95);
  add("/train", "weekly", 0.92);
  add("/station", "weekly", 0.92);
  add("/delhi", "daily", 0.96);
  add("/guide", "weekly", 0.92);
  add("/hi", "weekly", 0.9);
  add("/hinglish", "weekly", 0.9);
  add("/lang", "monthly", 0.85);
  add("/blog", "daily", 0.92);
  add("/faq", "weekly", 0.9);
  add("/cities", "weekly", 0.9);
  add("/test-phase", "weekly", 0.85);
  add("/vendor", "weekly", 0.8);
  add("/about", "monthly", 0.75);
  add("/contact", "monthly", 0.75);
  add("/partner", "monthly", 0.65);
  add("/hiring", "monthly", 0.6);
  add("/security", "monthly", 0.6);
  add("/pilot-terms", "monthly", 0.55);
  add("/disclaimer", "monthly", 0.5);
  add("/terms", "monthly", 0.5);
  add("/privacy", "monthly", 0.5);
  add("/cookies", "monthly", 0.5);

  // Deduplicated core SEO landing pages
  for (const slug of ALL_SEO_LANDING_SLUGS) {
    add(`/${slug}`, "weekly", 0.9);
  }

  // 84 Item-Level SEO pages (/order/[slug])
  for (const slug of ALL_SEO_ITEM_SLUGS) {
    add(`/order/${slug}`, "weekly", 0.88);
  }

  // 50 Train-Wise SEO pages (/train/[slug])
  for (const slug of ALL_TRAIN_SEO_SLUGS) {
    add(`/train/${slug}`, "weekly", 0.85);
  }

  // 24 Station SEO pages (/station/[slug]) -> now 32 major cities & stations
  for (const slug of ALL_STATION_SEO_SLUGS) {
    add(`/station/${slug}`, slug === "anvt" ? "daily" : "weekly", slug === "anvt" ? 0.95 : 0.84);
  }

  // 42 Delhi NCR Station x Category pages (/delhi/[station]/[category])
  for (const combo of ALL_DELHI_COMBOS) {
    add(
      `/delhi/${combo.station}/${combo.category}`,
      combo.station === "anvt" ? "daily" : "weekly",
      combo.station === "anvt" ? 0.94 : 0.88
    );
  }

  // 12 IRCTC / Food / Quick-Commerce Guides (/guide/[slug])
  for (const slug of ALL_GUIDE_SEO_SLUGS) {
    add(`/guide/${slug}`, "weekly", 0.88);
  }

  // Hindi, Hinglish & 8 Regional Indian Languages
  for (const p of HI_SEO_PAGES) add(`/hi/${p.slug}`, "weekly", 0.86);
  for (const p of HINGLISH_SEO_PAGES) add(`/hinglish/${p.slug}`, "weekly", 0.85);
  for (const p of REGIONAL_LANG_PAGES) add(`/lang/${p.slug}`, "monthly", 0.8);

  // 48 Blog Articles
  for (const article of BLOG_ARTICLES) {
    add(`/blog/${article.slug}`, "weekly", article.id >= 25 ? 0.85 : 0.8);
  }

  return entries;
}
