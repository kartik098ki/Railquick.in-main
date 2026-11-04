"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckPnrModal from "@/components/CheckPnrModal";
import type { SeoLandingPageData } from "@/data/seoLandingPages";
import {
  Train,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  MapPin,
  HelpCircle,
  BookOpen,
} from "lucide-react";

interface SeoLandingTemplateProps {
  data: SeoLandingPageData;
}

export default function SeoLandingTemplate({ data }: SeoLandingTemplateProps) {
  const [isCheckPnrOpen, setIsCheckPnrOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const canonicalUrl = `https://railquick.in/${data.slug}`;

  // Visible FAQs in clean English; full multilingual FAQs (English + Hindi + Hinglish) stay in JSON-LD schema for SEO
  const visibleEnglishFaqs = data.faqs.filter(
    (f) => !f.lang || f.lang === "en"
  );

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://railquick.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: data.h1,
        item: canonicalUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: data.h1,
    description: data.metaDescription,
    keywords: data.keywords.join(", "),
    url: canonicalUrl,
    serviceType: "Train Journey Essentials & Passenger Convenience",
    provider: {
      "@type": "Organization",
      name: "RailQuick Private Limited",
      url: "https://railquick.in",
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
  };

  // Includes English, Hindi Unicode, and Hinglish Q&A + summaries for Search & AI indexers
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      ...data.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
      ...(data.hindiSummary
        ? [
            {
              "@type": "Question",
              name: data.hindiSummary.heading,
              acceptedAnswer: {
                "@type": "Answer",
                text: data.hindiSummary.paragraphs.join(" "),
              },
            },
          ]
        : []),
      ...(data.hinglishSummary
        ? [
            {
              "@type": "Question",
              name: data.hinglishSummary.heading,
              acceptedAnswer: {
                "@type": "Answer",
                text: data.hinglishSummary.paragraphs.join(" "),
              },
            },
          ]
        : []),
    ],
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900 flex flex-col justify-between font-sans selection:bg-blue-100 selection:text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <CheckPnrModal isOpen={isCheckPnrOpen} onClose={() => setIsCheckPnrOpen(false)} />
      <Navbar onOpenPnrModal={() => setIsCheckPnrOpen(true)} />

      <main className="flex-1 pt-32 sm:pt-36 pb-20 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6 flex-wrap"
        >
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/services" className="hover:text-blue-600 transition-colors">
            Services &amp; Guides
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold truncate max-w-xs sm:max-w-md">
            {data.categoryBadge}
          </span>
        </nav>

        {/* Hero Section */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 lg:p-12 shadow-sm mb-10 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500" />

          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold uppercase tracking-wider">
              <Train className="w-3.5 h-3.5" />
              {data.categoryBadge}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              {data.statusBadge}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-[1.12] mb-4">
            {data.h1}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl mb-8">
            {data.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsCheckPnrOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 transition-all cursor-pointer"
            >
              <Train className="w-4 h-4" />
              <span>Check PNR Status</span>
            </button>
            <Link
              href="/check-train"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Track Live Train</span>
            </Link>
            <Link
              href="/#waitlist"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all"
            >
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>Join 17K+ Waitlist</span>
            </Link>
          </div>
        </section>

        {/* Overview & Key Highlights Card */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-9 mb-10 shadow-lg border border-slate-800">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-extrabold uppercase tracking-widest mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>RailQuick Overview &bull; 17K+ Waitlist &bull; Coming Soon to Delhi Railway Stations</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mb-3">
            {data.directAnswerTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-7">
            {data.directAnswerText}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {data.keyFacts.map((fact, idx) => (
              <div
                key={idx}
                className="bg-white/8 border border-white/12 rounded-2xl p-4 backdrop-blur-xs"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                  {fact.label}
                </p>
                <p className="text-sm font-extrabold text-white leading-snug">
                  {fact.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Detailed Content Sections */}
        <div className="space-y-8 mb-10">
          {data.sections.map((section, idx) => (
            <section
              key={idx}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-9 shadow-2xs"
            >
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mb-4">
                {section.heading}
              </h2>
              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-5 space-y-2.5 bg-slate-50 rounded-2xl p-5 border border-slate-100">
                  {section.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 font-medium"
                    >
                      <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Comparison / Station Status Table */}
        {data.table && (
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-9 shadow-2xs mb-10 overflow-hidden">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-4">
              {data.table.caption}
            </h2>
            <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {data.table.headers.map((header, hIdx) => (
                      <th
                        key={hIdx}
                        className="py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider text-slate-700"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-3.5 px-4 ${
                            cIdx === 0
                              ? "font-bold text-slate-900"
                              : "text-slate-600"
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Page-Specific FAQ Accordion (Clean English Visually) */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-9 shadow-2xs mb-10">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600 mb-1">
                <HelpCircle className="w-4 h-4" />
                <span>Frequently Asked Questions</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                Common Passenger Questions
              </h2>
            </div>
            <Link
              href="/faq"
              className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              <span>View All FAQs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {visibleEnglishFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-2xl overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full text-left px-5 py-4 bg-white hover:bg-slate-50 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-slate-900 text-sm sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 bg-slate-50/60 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Related Internal Links */}
        <section className="mb-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-4">
            Explore Related RailQuick Guides &amp; Categories
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.relatedLinks.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-500 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md mb-2.5">
                    {link.tag}
                  </span>
                  <h3 className="text-base font-black text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {link.title}
                  </h3>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-slate-500 group-hover:text-blue-600">
                  <span>Explore</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
