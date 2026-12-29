"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

interface SeoShareBarProps {
  url: string;
  title: string;
  summary?: string;
}

function withUtm(baseUrl: string, source: string): string {
  const sep = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${sep}utm_source=${encodeURIComponent(source)}&utm_medium=social_share&utm_campaign=railquick_share`;
}

export default function SeoShareBar({ url, title, summary }: SeoShareBarProps) {
  const [copied, setCopied] = useState(false);

  const shareMessage = summary ? `${title} — ${summary}` : title;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${shareMessage}\n${withUtm(url, "whatsapp")}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(withUtm(url, "x"))}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(withUtm(url, "facebook"))}`;
  const liHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(withUtm(url, "linkedin"))}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(withUtm(url, "copy_link"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: shareMessage,
          url: withUtm(url, "native_share"),
        });
        return;
      } catch {
        // User dismissed or share unavailable
      }
    }
    await handleCopy();
  };

  return (
    <section
      aria-label="Share this guide"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-emerald-700">
          Helpful for Fellow Passengers?
        </p>
        <p className="text-xs sm:text-sm text-slate-600 font-medium">
          Share this guide on WhatsApp, Instagram DMs, Facebook, X, or LinkedIn.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0C831F] hover:bg-[#096b19] text-white text-xs font-black transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share</span>
        </button>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold transition-colors"
        >
          WhatsApp
        </a>
        <a
          href={fbHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
        >
          Facebook
        </a>
        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
        >
          X
        </a>
        <a
          href={liHref}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
        >
          LinkedIn
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </section>
  );
}
