"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckPnrModal from "@/components/CheckPnrModal";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface FaqItem {
  id: number;
  lang: "en" | "hi" | "hinglish";
  category: string;
  question: string;
  answer: string;
}

const ALL_FAQS: FaqItem[] = [
  // Visible English FAQs (Clean, customer-facing, zero internal vendor secrets)
  {
    id: 1,
    lang: "en",
    category: "Core Service",
    question: "How can I get essentials delivered in a train?",
    answer:
      "You can check your 10-digit PNR or 5-digit train number on RailQuick to view your route and upcoming station halts. At supported stations, you can select everyday travel essentials at genuine MRP and receive your order directly during your scheduled station halt.",
  },
  {
    id: 2,
    lang: "en",
    category: "How It Works",
    question: "How does RailQuick work in 3 simple steps?",
    answer:
      "RailQuick works in three simple steps: (1) Enter your PNR or train number to check your live train route and upcoming halts, (2) Choose everyday travel essentials at 100% genuine MRP, and (3) Receive your order seamlessly during your scheduled 2-to-5-minute station halt without stepping off the train.",
  },
  {
    id: 3,
    lang: "en",
    category: "Core Service",
    question: "What essentials can be delivered during a train journey?",
    answer:
      "RailQuick focuses on everyday travel essentials across personal care (toothbrush, toothpaste, face wash, lip balm, comb), hygiene supplies (sanitary pads, wet wipes, hand sanitizer, paper soap strips), baby care (infant diapers, baby wipes), basic OTC first-aid (ORS sachets, bandages, pain balm), and travel accessories (charging cables, earphones, neck pillows).",
  },
  {
    id: 4,
    lang: "en",
    category: "Products & Hygiene",
    question: "Can I order hygiene and baby care products on a train?",
    answer:
      "Yes. Hygiene and baby care essentials — including sanitary pads, antibacterial wet wipes, hand sanitizer, pocket soap strips, and sealed infant diapers — are core categories supported by RailQuick at standard retail MRP.",
  },
  {
    id: 5,
    lang: "en",
    category: "Delhi Stations",
    question: "Is RailQuick available at Delhi railway stations?",
    answer:
      "RailQuick is Coming Soon to Delhi Railway Stations — including New Delhi Railway Station (NDLS), Hazrat Nizamuddin (NZM), Old Delhi Junction (DLI), Anand Vihar Terminal (ANVT), and Delhi Sarai Rohilla (DEE). Passengers can already use live PNR and train status tools across all routes and join our 1.30L+ passenger waitlist.",
  },
  {
    id: 6,
    lang: "en",
    category: "Company & Trust",
    question: "Has RailQuick delivered on real trains?",
    answer:
      "Yes — we delivered in actual on running trains during our real-world station test phase, validating fast, reliable handoffs during brief 2-minute scheduled halts and building a community of 1.30L+ waitlist passengers.",
  },
  {
    id: 7,
    lang: "en",
    category: "Products & Hygiene",
    question: "Are products sold at genuine MRP?",
    answer:
      "Yes. Every item on RailQuick is listed at 100% genuine printed MRP with zero inflated station markups.",
  },
  {
    id: 8,
    lang: "en",
    category: "Travel Tips",
    question: "What should I do if I forget an essential item on a train?",
    answer:
      "Never risk stepping off a train during a brief 2-minute halt to search for shops outside the station. Check your live train status and upcoming station halts on RailQuick so you can plan safely ahead of your next stop.",
  },
  {
    id: 9,
    lang: "en",
    category: "Company & Trust",
    question: "Is RailQuick affiliated with IRCTC or Indian Railways?",
    answer:
      "RailQuick Private Limited is a 100% founder-bootstrapped independent passenger-convenience company and is not an official partner or subsidiary of Indian Railways or IRCTC.",
  },

  // Hindi Unicode FAQs (Included in JSON-LD Schema for Hindi Search SEO)
  {
    id: 101,
    lang: "hi",
    category: "Core Service",
    question: "ट्रेन में जरूरी सामान कैसे मंगाएं?",
    answer:
      "आप RailQuick (railquick.in) पर अपना 10-अंकों का PNR या ट्रेन नंबर दर्ज करके अपनी ट्रेन की लाइव स्थिति और आने वाले स्टेशनों की जांच कर सकते हैं। ट्रेन के निर्धारित ठहराव (scheduled halt) के दौरान हाइजीन, बेबी केयर, पर्सनल केयर और ट्रैवल एक्सेसरीज सीधे आप तक पहुंचाई जाती हैं।",
  },
  {
    id: 102,
    lang: "hi",
    category: "Products & Hygiene",
    question: "ट्रेन यात्रा में कौन-कौन सा सामान मिल सकता है?",
    answer:
      "ट्रेन यात्रा के दौरान रोजमर्रा के जरूरी सामान जैसे टूथब्रश, टूथपेस्ट, फेस वॉश, सैनिटरी पैड, वेट वाइप्स, हैंड सैनिटाइज़र, पेपर सोप, बच्चों के डायपर, ओआरएस (ORS), बैंड-एड, बाम, मोबाइल चार्जर केबल और नेक पिलो 100% MRP पर उपलब्ध हैं।",
  },
  {
    id: 103,
    lang: "hi",
    category: "How It Works",
    question: "क्या ट्रेन में सीट तक डिलीवरी होती है?",
    answer:
      "हां, RailQuick का उद्देश्य यही है कि यात्रियों को 2 से 5 मिनट के छोटे स्टॉपेज में ट्रेन से बाहर उतरकर भागदौड़ न करनी पड़े और निर्धारित स्टेशन हॉल्ट के दौरान सामान आसानी से मिल सके।",
  },
  {
    id: 104,
    lang: "hi",
    category: "Delhi Stations",
    question: "नई दिल्ली स्टेशन (NDLS) पर ट्रेन में सामान की सेवा कब शुरू होगी?",
    answer:
      "RailQuick जल्द ही दिल्ली के प्रमुख रेलवे स्टेशनों (New Delhi NDLS, Hazrat Nizamuddin NZM, Old Delhi DLI, Anand Vihar ANVT, और Sarai Rohilla DEE) पर आ रहा है (Coming Soon to Delhi Railway Stations)। 1.30L+ यात्री पहले ही हमारी वेटलिस्ट से जुड़ चुके हैं।",
  },

  // Hinglish FAQs (Included in JSON-LD Schema for Hinglish Search SEO)
  {
    id: 201,
    lang: "hinglish",
    category: "Core Service",
    question: "Train me zaroori saman kaise mangaye?",
    answer:
      "Train me zaroori saman mangwane ke liye aap RailQuick par apna PNR number ya train number check karein. Scheduled station halt ke dauran hygiene, baby care, personal care aur charging accessories genuine MRP par deliver kiye jaate hain.",
  },
  {
    id: 202,
    lang: "hinglish",
    category: "How It Works",
    question: "Kya train me seat par delivery hoti hai?",
    answer:
      "Haan, scheduled station halt (2 se 5 minute) ke dauran aapka order seedha deliver hota hai taaki aapko chalti train chhodne ka risk na lena pade. We delivered in actual on running trains during our test phase.",
  },
  {
    id: 203,
    lang: "hinglish",
    category: "Delhi Stations",
    question: "New Delhi station par RailQuick kab aa raha hai?",
    answer:
      "RailQuick is Coming Soon to Delhi Railway Stations (NDLS, NZM, DLI, ANVT, DEE). Aap abhi RailQuick par apni train ka live status aur PNR check kar sakte hain aur 1.30L+ passengers ki waitlist join kar sakte hain.",
  },
  {
    id: 204,
    lang: "hinglish",
    category: "How It Works",
    question: "RailQuick kaise kaam karta hai?",
    answer:
      "RailQuick 3 simple steps me kaam karta hai: (1) Live PNR & Train Status check karein, (2) 100% genuine MRP par everyday travel essentials chunein, aur (3) Scheduled station halt par apna order prapt karein.",
  },
];

const CATEGORIES = [
  "All Questions",
  "Core Service",
  "How It Works",
  "Products & Hygiene",
  "Delhi Stations",
  "Company & Trust",
];

export default function FaqPage() {
  const [isCheckPnrOpen, setIsCheckPnrOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All Questions");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(1);

  const visibleEnglishFaqs = useMemo(() => {
    return ALL_FAQS.filter((item) => {
      if (item.lang !== "en") return false;
      const matchesCategory =
        selectedCategory === "All Questions" || item.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Full multilingual JSON-LD schema so Hindi & Hinglish searches rank on Google
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: ALL_FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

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
        name: "Frequently Asked Questions (FAQ)",
        item: "https://railquick.in/faq",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900 flex flex-col justify-between font-sans selection:bg-blue-100 selection:text-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <CheckPnrModal isOpen={isCheckPnrOpen} onClose={() => setIsCheckPnrOpen(false)} />
      <Navbar onOpenPnrModal={() => setIsCheckPnrOpen(true)} />

      <main className="flex-1 pt-32 sm:pt-36 pb-20 px-4 sm:px-6 max-w-5xl mx-auto w-full">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold">Frequently Asked Questions (FAQ)</span>
        </nav>

        {/* Hero Header */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold uppercase tracking-wider mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Passenger Help Center &bull; 1.30L+ Waitlist</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight leading-tight mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-7">
            Clear answers about ordering everyday train travel essentials at genuine MRP, our real-train test phase, live PNR tracking, and our upcoming launch across Delhi Railway Stations.
          </p>

          {/* Search & Category Filter */}
          <div className="max-w-xl mx-auto mb-5 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions about train essentials, PNR status, or Delhi stations..."
              className="w-full h-12 pl-12 pr-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-sm sm:text-base text-slate-900 focus:border-blue-500 focus:outline-none transition-all"
            />
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === category
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Highlights Banner */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 mb-8 border border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-extrabold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>At a Glance &bull; RailQuick Overview</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Coming Soon to Delhi Railway Stations
            </span>
          </div>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            <strong>RailQuick</strong> is a 100% bootstrapped passenger-convenience platform built for Indian train travellers. <strong>We delivered in actual</strong> on running trains during our test phase, have over <strong>1.30L+ passengers on our waitlist</strong>, and are <strong>coming soon to Delhi Railway Stations</strong> alongside live pan-India PNR and train status tools.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5 mb-12">
          {visibleEnglishFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-extrabold uppercase tracking-wider">
                        {item.category}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-slate-950 leading-snug">
                      {item.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 text-sm sm:text-base text-slate-600 leading-relaxed bg-slate-50/40">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Links to Core SEO & Station Pages */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950 mb-4">
            Explore Service &amp; Station Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { title: "All Services", href: "/services" },
              { title: "How RailQuick Works", href: "/how-railquick-works" },
              { title: "Delhi Stations (Coming Soon)", href: "/delhi-railway-station-delivery" },
              { title: "New Delhi Station (NDLS)", href: "/new-delhi-railway-station-essentials" },
              { title: "Hazrat Nizamuddin (NZM)", href: "/hazrat-nizamuddin-railway-station-essentials" },
              { title: "Train Seat Delivery", href: "/train-seat-delivery" },
              { title: "Train Hygiene Products", href: "/train-hygiene-products" },
              { title: "Train Baby Care Essentials", href: "/train-baby-care-essentials" },
              { title: "Train First-Aid Essentials", href: "/train-first-aid-essentials" },
            ].map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 text-xs sm:text-sm font-bold text-slate-800 hover:text-blue-700 transition-all"
              >
                <span>{link.title}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
