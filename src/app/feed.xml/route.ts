import { BLOG_ARTICLES } from "@/data/blogArticles";
import { GUIDE_SEO_PAGES } from "@/data/seoHubPages";
import { SEO_ITEM_PAGES } from "@/data/seoItemPages";

export const dynamic = "force-static";

const SITE_URL = "https://railquick.in";

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(dateStr?: string): string {
  const parsed = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toUTCString();
  }
  return parsed.toUTCString();
}

export async function GET() {
  const items: string[] = [];

  // 1. All blog articles (latest first by id)
  const sortedBlogs = [...BLOG_ARTICLES].sort((a, b) => b.id - a.id);
  for (const article of sortedBlogs) {
    const link = `${SITE_URL}/blog/${article.slug}`;
    const img = article.image
      ? article.image.startsWith("http")
        ? article.image
        : `${SITE_URL}${article.image}`
      : `${SITE_URL}/images/hero-v12-desktop.jpg`;
    items.push(`    <item>
      <title>${escXml(article.title)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <description>${escXml(article.metaDescription || article.excerpt)}</description>
      <category>${escXml(article.category)}</category>
      <pubDate>${escXml(toRfc822(article.date))}</pubDate>
      <media:content url="${escXml(img)}" medium="image" />
    </item>`);
  }

  // 2. Travel, IRCTC & quick-delivery guides
  for (const guide of GUIDE_SEO_PAGES) {
    const link = `${SITE_URL}/guide/${guide.slug}`;
    items.push(`    <item>
      <title>${escXml(guide.h1)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <description>${escXml(guide.metaDescription)}</description>
      <category>Train Travel Guide</category>
      <pubDate>${escXml(toRfc822())}</pubDate>
      <media:content url="${SITE_URL}/images/hero-v12-desktop.jpg" medium="image" />
    </item>`);
  }

  // 3. Featured LIVE ANVT essentials (top 20)
  const liveItems = SEO_ITEM_PAGES.filter((i) => i.availability === "live-anvt").slice(0, 20);
  for (const it of liveItems) {
    const link = `${SITE_URL}/order/${it.slug}`;
    const img = it.image ? `${SITE_URL}${it.image}` : `${SITE_URL}/images/hero-v12-desktop.jpg`;
    items.push(`    <item>
      <title>${escXml(it.h1)} — ${escXml(it.priceLabel)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <description>${escXml(it.answerFirst)}</description>
      <category>${escXml(it.categoryLabel)}</category>
      <pubDate>${escXml(toRfc822())}</pubDate>
      <media:content url="${escXml(img)}" medium="image" />
    </item>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>RailQuick — Train Essentials, Live Status &amp; Indian Railways Guides</title>
    <link>${SITE_URL}</link>
    <description>10-minute on-seat train delivery guides, essentials live at ANVT, IRCTC PNR tips, and Indian Railways passenger stories.</description>
    <language>en-IN</language>
    <lastBuildDate>${escXml(new Date().toUTCString())}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/icon.png</url>
      <title>RailQuick</title>
      <link>${SITE_URL}</link>
    </image>
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
