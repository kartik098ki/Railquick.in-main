"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { BLOG_ARTICLES } from "@/data/blogArticles";

export default function HomeBlogSection() {
  const spotlight = [...BLOG_ARTICLES].sort((a, b) => b.id - a.id).slice(0, 3);

  return (
    <section className="py-12 sm:py-16 bg-[#f8fbf9] border-t border-emerald-100/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10"
        >
          <div>
            <h2 className="text-[26px] sm:text-4xl font-black text-[#09090b] tracking-[-0.03em] leading-tight">
              Stories from{" "}
              <span className="text-[#16a34a] font-serif italic font-bold">
                Indian Railways
              </span>
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-full bg-white hover:bg-[#16a34a] text-[#09120c] hover:text-white border border-emerald-200 text-xs sm:text-sm font-black shadow-2xs transition-colors group"
          >
            <span>Explore All Guides</span>
            <ArrowRight className="w-4 h-4 text-[#16a34a] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {spotlight.map((article, idx) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.22, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
              className="group bg-white rounded-[24px] border border-slate-200/85 hover:border-emerald-300 shadow-[0_6px_22px_rgba(15,23,42,0.035)] hover:shadow-[0_16px_36px_rgba(22,163,74,0.1)] overflow-hidden flex flex-col justify-between transition-all"
            >
              <div>
                <Link
                  href={`/blog/${article.slug}`}
                  className="block relative aspect-[16/10] bg-slate-100 overflow-hidden"
                >
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center group-hover:scale-104 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 text-[#09120c] text-[10.5px] font-black shadow-2xs border border-slate-100">
                    {article.category}
                  </span>
                </Link>

                <div className="p-5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold mb-2">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#16a34a]" />
                      {article.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#16a34a]" />
                      {article.readTime}
                    </span>
                  </div>

                  <Link href={`/blog/${article.slug}`}>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-[#16a34a] transition-colors leading-snug line-clamp-2 mb-2">
                      {article.title}
                    </h3>
                  </Link>
                  <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">By {article.authorName}</span>
                <Link
                  href={`/blog/${article.slug}`}
                  className="inline-flex items-center gap-1 font-black text-[#15803d] hover:text-[#16a34a]"
                >
                  <span>Read</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
