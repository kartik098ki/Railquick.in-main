import type { Metadata } from "next";

export const SITE_URL = "https://railquick.in";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero-v12-desktop.jpg`;

export const OG_LOCALE_BY_LANG: Record<string, string> = {
  "en-IN": "en_IN",
  "en": "en_IN",
  "hi-IN": "hi_IN",
  "hi": "hi_IN",
  "ta-IN": "ta_IN",
  "te-IN": "te_IN",
  "mr-IN": "mr_IN",
  "bn-IN": "bn_IN",
  "gu-IN": "gu_IN",
  "pa-IN": "pa_IN",
  "kn-IN": "kn_IN",
  "ml-IN": "ml_IN",
};

/**
 * Strips trailing "| RailQuick..." or "- RailQuick..." so root title.template
 * ("%s | RailQuick") never produces duplicate brand suffixes.
 */
export function cleanSeoTitle(raw: string): string {
  return raw
    .replace(/\s*\|\s*RailQuick(?:\s*[-—]\s*[^|]+)?\s*$/i, "")
    .replace(/\s*[-—]\s*RailQuick\s*$/i, "")
    .trim();
}

export function absoluteAssetUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function buildSeoMetadata({
  title,
  description,
  canonicalPath,
  keywords,
  image,
  imageAlt,
  type = "website",
  lang = "en-IN",
  languages,
}: {
  title: string;
  description: string;
  canonicalPath: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  lang?: string;
  languages?: Record<string, string>;
}): Metadata {
  const cleanedTitle = cleanSeoTitle(title);
  const fullTitle = `${cleanedTitle} | RailQuick`;
  const url = `${SITE_URL}${canonicalPath}`;
  const ogImage = absoluteAssetUrl(image);
  const locale = OG_LOCALE_BY_LANG[lang] ?? "en_IN";

  return {
    title: cleanedTitle,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: "RailQuick",
      locale,
      type,
      images: [
        {
          url: ogImage,
          alt: imageAlt || cleanedTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}
