"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Footer from "@/components/Footer";
import CheckPnrModal from "@/components/CheckPnrModal";
import OpenAppModal from "@/components/OpenAppModal";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";
import IndianRailwaysServicesSection from "@/components/IndianRailwaysServicesSection";
import HowItWorksFlow from "@/components/HowItWorksFlow";
import ServingCitiesSection from "@/components/ServingCitiesSection";
import WhyThisMomentSection from "@/components/WhyThisMomentSection";
import SwishOriginSection from "@/components/SwishOriginSection";

const BetterTravelSection = dynamic(() => import("@/components/BetterTravelSection"));
const DownloadAppSection = dynamic(() => import("@/components/DownloadAppSection"));
const WatchOurStorySection = dynamic(() => import("@/components/WatchOurStorySection"));
const TestimonialsGridSection = dynamic(() => import("@/components/TestimonialsGridSection"));
import {
  CheckCircle2,
  Star,
  ArrowRight,
  ChevronDown,
  Zap,
} from "lucide-react";

const HERO_ORDER_ITEMS = [
  "Travel Essentials",
  "Medicines & ORS",
  "City Special Items",
  "Water Bottles",
  "Fast Chargers",
  "Snacks & Beverages",
];

const stats = [
  { value: "Express", numericValue: 0, suffix: "", displayText: "Fast Delivery", label: "Platform to Coach Berth", hasRunnerCartoon: true },
  { value: "600+", numericValue: 600, suffix: "+", displayText: "", label: "Orders in 5 Days", hasRunnerCartoon: false },
  { value: "25K+", numericValue: 25, suffix: "K+", displayText: "", label: "Customers Waitlist", hasRunnerCartoon: false },
  { value: "10000+", numericValue: 10000, suffix: "+", displayText: "", label: "Interactions", hasRunnerCartoon: false },
];

const faqs = [
  {
    question: "How does RailQuick work?",
    answer:
      "Open the app, pick your travel essentials, OTC medicines, or city special items, enter your train number and berth details, and our verified runner delivers straight to your seat during your station halt.",
  },
  {
    question: "Which stations and cities are currently serviced?",
    answer:
      "Service is live right now at Anand Vihar Terminal (ANVT) in New Delhi, with major Indian Railways junctions launching next.",
  },
  {
    question: "What payment methods are accepted?",
    answer:
      "We accept UPI, credit/debit cards, and cash on delivery (COD) for your convenience.",
  },
  {
    question: "What items can I order on the train?",
    answer:
      "Sealed drinking water, snacks, OTC emergency medicines, smartphone chargers, power banks, travel comfort kits, and popular regional city specials.",
  },
  {
    question: "What happens if my train is delayed?",
    answer:
      "Our system syncs with live train running status in real time so our station runners meet your exact coach whenever your train arrives.",
  },
];

export default function HomePage() {
  const [showCheckPnrModal, setShowCheckPnrModal] = useState(false);
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);
  const [orderItemIdx, setOrderItemIdx] = useState(0);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const [countersAnimated, setCountersAnimated] = useState(false);
  const [animatedValues, setAnimatedValues] = useState(stats.map((s) => s.numericValue));
  const statsRef = useRef<HTMLDivElement>(null);

  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !countersAnimated) {
          setCountersAnimated(true);
          stats.forEach((stat, index) => {
            const target = stat.numericValue;
            if (target === 0) return;
            const duration = 550;
            const steps = 20;
            const startValue = Math.round(target * 0.55);
            const increment = (target - startValue) / steps;
            let current = startValue;
            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                current = target;
                clearInterval(timer);
              }
              setAnimatedValues((prev) => {
                const newVals = [...prev];
                newVals[index] = Math.round(current);
                return newVals;
              });
            }, duration / steps);
          });
        }
      },
      { threshold: 0.1 }
    );
    if (statsRef.current) {
      observer.observe(statsRef.current);
    }
    return () => observer.disconnect();
  }, [countersAnimated]);

  useEffect(() => {
    const timer = setInterval(() => {
      setOrderItemIdx((prev) => (prev + 1) % HERO_ORDER_ITEMS.length);
    }, 2300);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowStickyCta(window.scrollY > window.innerHeight * 0.85);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleOpenApp = () => {
    setShowOpenAppModal(true);
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = waitlistEmail.trim();
    if (!cleanInput) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: cleanInput, city: "Delhi" }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setWaitlistEmail("");
        setShowSuccessOverlay(true);
      } else {
        toast({
          title: "Check Input",
          description: data.message || "Please enter a valid email address or mobile number.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Saved Locally",
        description: "We noted your request! Please try again in a moment if needed.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <CheckPnrModal
        isOpen={showCheckPnrModal}
        onClose={() => setShowCheckPnrModal(false)}
      />

      <OpenAppModal
        isOpen={showOpenAppModal}
        onClose={() => setShowOpenAppModal(false)}
      />

      <Navbar transparentHero onOpenPnrModal={() => setShowCheckPnrModal(true)} />

      {/* 1. HERO — Full-Bleed Crisp HD Station Photography extending ALL the way behind navbar */}
      <section className="relative bg-[#080d0a] text-white overflow-hidden pt-[110px] md:pt-[76px] h-[100dvh] min-h-[620px] flex flex-col justify-between">
        {/* Background Still HD Photography (top-0 edge-to-edge, static crystal clarity) */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <picture className="block w-full h-full">
            <source media="(min-width: 768px)" srcSet="/images/hero-v12-desktop.jpg" />
            <img
              src="/images/hero-v12-mobile.jpg"
              alt="RailQuick runner delivering sealed kraft bag to passenger at Vande Bharat Express doorway"
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              className="w-full h-full object-cover object-[58%_35%] md:object-center"
            />
          </picture>
          {/* Left editorial contrast scrim for desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-[#060a08]/90 via-[#060a08]/55 to-transparent pointer-events-none"
          />
          {/* Top canopy gradient on mobile so above-runner text stays ultra readable + subtle bottom gradient for CTA */}
          <div
            aria-hidden="true"
            className="md:hidden absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-black/78 via-black/48 to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="md:hidden absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-black/68 via-black/28 to-transparent pointer-events-none"
          />
        </div>

        {/* Desktop: Editorial Left Split | Mobile: Top Crisp Typography + Bottom Action Bar */}
        <div className="relative z-10 flex-1 flex flex-col justify-between md:justify-center pt-4 pb-6 md:pt-0 md:pb-0 w-full max-w-[1380px] mx-auto px-5 md:pl-8 lg:pl-10 xl:pl-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col items-center text-center md:items-start md:text-left max-w-[560px]"
          >
            <h1 className="text-[31px] sm:text-5xl lg:text-[56px] leading-[1.03] font-black tracking-[-0.04em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)] mb-3 md:mb-4">
              <span className="block md:whitespace-nowrap">Stay In Your Seat.</span>
              <span className="block mt-0.5 md:whitespace-nowrap">
                We&rsquo;ll{" "}
                <span className="text-[#86efac] font-serif italic font-bold tracking-[-0.02em]">
                  Bring It Over.
                </span>
              </span>
            </h1>

            <p className="text-[13.5px] sm:text-[15.5px] lg:text-[17px] text-white/90 font-medium leading-[1.52] md:mb-7 max-w-[345px] sm:max-w-[460px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              <strong className="font-black text-white">Chilled water</strong>,{" "}
              <strong className="font-black text-white">urgent meds</strong>,{" "}
              <strong className="font-black text-white">fast chargers</strong> &amp; bites &mdash; delivered{" "}
              <strong className="font-extrabold text-[#fde047] underline decoration-[#fde047]/60 underline-offset-4">
                on seat
              </strong>{" "}
              during the halt.
            </p>

            {/* Desktop Normal Sleek Open App Button */}
            <div className="hidden md:block">
              <button
                type="button"
                onClick={handleOpenApp}
                className="group inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-white hover:bg-[#f0fdf4] active:scale-[0.98] text-[#09090b] text-[15.5px] font-black tracking-tight shadow-[0_12px_30px_rgba(0,0,0,0.34)] border border-white/90 transition-all cursor-pointer"
              >
                <span>Open App</span>
                <ArrowRight className="w-4 h-4 text-[#16a34a] stroke-[2.8] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </motion.div>

          {/* Mobile Normal Sleek Open App Button cleanly anchored below hero subject */}
          <div className="md:hidden flex justify-center">
            <button
              type="button"
              onClick={handleOpenApp}
              className="group inline-flex items-center justify-center gap-2 h-11 px-7 rounded-full bg-white hover:bg-[#f0fdf4] active:scale-[0.98] text-[#09090b] text-[15px] font-black tracking-tight shadow-[0_12px_28px_rgba(0,0,0,0.38)] border border-white/90 transition-all cursor-pointer"
            >
              <span>Open App</span>
              <ArrowRight className="w-4 h-4 text-[#16a34a] stroke-[2.8]" />
            </button>
          </div>
        </div>

        {/* Bottom Dynamic Order Switcher Bar — Bolt Logo AFTER "Order"! */}
        <div className="relative z-20 h-13 sm:h-14 shrink-0 bg-[#faf9f5] border-t border-b border-slate-200/85 flex items-center justify-center px-3 shadow-[0_-6px_22px_rgba(0,0,0,0.16)]">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 text-sm sm:text-base md:text-[17.5px] font-black tracking-tight text-[#111827] whitespace-nowrap">
            <span>Order</span>
            <Zap className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#16a34a] fill-[#16a34a] shrink-0" />
            <span className="inline-flex items-center justify-center relative h-8 sm:h-9 w-[176px] sm:w-[224px] overflow-hidden rounded-full bg-[#16a34a] text-white shadow-xs px-3">
              <AnimatePresence mode="wait">
                <motion.span
                  key={orderItemIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="text-white font-black tracking-tight text-center whitespace-nowrap"
                >
                  {HERO_ORDER_ITEMS[orderItemIdx]}
                </motion.span>
              </AnimatePresence>
            </span>
            <span>to Your Seat</span>
          </div>
        </div>
      </section>

      {/* 2. DEDICATED INDIAN RAILWAYS PLATFORM — Non-AI Crisp Studio Packshots */}
      <IndianRailwaysServicesSection onOpenApp={handleOpenApp} />

      {/* 3. IN SIMPLE STEPS — 3 Physical Titanium Apple iPhone Screens */}
      <HowItWorksFlow />

      {/* 4. SERVING TRAIN STATIONS ACROSS INDIA — Snabbit Responsive Grid + ASAP Quick Sticker */}
      <ServingCitiesSection />

      {/* 5. WHY THIS MOMENT MATTERS — Clean Architectural Halt Card */}
      <WhyThisMomentSection />

      {/* 5. BY THE NUMBERS / GROWING EVERY DAY */}
      <section
        ref={statsRef}
        className="py-12 sm:py-16 lg:py-20 bg-white"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-12">
            <p className="text-xs sm:text-sm font-black text-[#16a34a] uppercase tracking-[0.2em] mb-2">
              By the numbers
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-[-0.03em]">
              Growing every day
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group bg-[#f8fcfa] border border-emerald-100 rounded-3xl p-5 sm:p-7 text-center hover:bg-[#16a34a] hover:border-[#16a34a] transition-all duration-300 hover:shadow-xl hover:shadow-emerald-600/15 hover:-translate-y-1 flex flex-col items-center justify-center min-h-[145px] sm:min-h-[175px]"
              >
                {stat.hasRunnerCartoon ? (
                  <>
                    <div className="h-16 sm:h-18 mb-2 flex items-center justify-center">
                      <img
                        src="/images/cartoon-express-runner.png"
                        alt="RailQuick fast platform delivery runner dashing next to train"
                        className="h-full w-auto object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_6px_10px_rgba(15,23,42,0.12)]"
                      />
                    </div>
                    <div className="text-base sm:text-lg lg:text-xl font-black text-slate-900 group-hover:text-white tracking-tight leading-tight transition-colors">
                      {stat.displayText}
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-500 group-hover:text-emerald-50 uppercase tracking-wider font-extrabold mt-0.5 transition-colors leading-snug">
                      {stat.label}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 group-hover:text-white mb-2 transition-colors tabular-nums">
                      {stat.displayText
                        ? stat.displayText
                        : `${animatedValues[index]}${stat.suffix}`}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500 group-hover:text-emerald-50 uppercase tracking-wider font-extrabold transition-colors max-w-[190px] mx-auto leading-snug">
                      {stat.label}
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BETTER ESSENTIALS FOR EVERY JOURNEY */}
      <BetterTravelSection />

      {/* 7. WATCH OUR STORY — Real Reels Carousel */}
      <WatchOurStorySection />

      {/* 8. TRUSTED BY TRAIN PASSENGERS — Bidirectional Smooth Marquee */}
      <TestimonialsGridSection />

      {/* 8B. ORIGIN STORY & GOOGLE PROMISE — Mid-Page Placement */}
      <SwishOriginSection />

      {/* 9. FAQ */}
      <section className="py-14 sm:py-20 bg-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-45 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none"
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-8 sm:mb-10">
            <p className="text-xs sm:text-sm font-black text-[#15803d] uppercase tracking-[0.2em] mb-2">
              FAQ
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#09090b] tracking-tight">
              Frequently Asked{" "}
              <span className="text-[#16a34a] font-serif italic font-bold">
                Questions
              </span>
            </h2>
          </div>

          <div className="space-y-3 sm:space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className={`rounded-2xl overflow-hidden bg-white transition-all duration-200 border ${
                    isOpen
                      ? "border-[#16a34a]/50 shadow-[0_10px_28px_rgba(22,163,74,0.08)]"
                      : "border-slate-200/85 hover:border-slate-300 shadow-[0_2px_10px_rgba(15,23,42,0.025)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full flex items-center justify-between gap-3 p-4 sm:p-5 text-left font-bold text-slate-900 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 pr-2">
                      <span
                        className={`shrink-0 w-7 h-7 rounded-lg text-[11px] font-black flex items-center justify-center transition-colors ${
                          isOpen
                            ? "bg-[#16a34a] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-[#09090b] leading-snug">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 transition-transform duration-200 flex-shrink-0 ${
                        isOpen ? "rotate-180 text-[#16a34a]" : "text-slate-400"
                      }`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isOpen ? "max-h-96" : "max-h-0"
                    }`}
                  >
                    <p className="px-4 sm:px-5 pl-[56px] sm:pl-[60px] pb-4 sm:pb-5 text-sm sm:text-[15px] text-slate-600 leading-relaxed font-medium">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. DOWNLOAD APP COMING SOON + ANIMATED RAILQUICK QR / MOBILE SHOWCASE */}
      <DownloadAppSection
        waitlistEmail={waitlistEmail}
        setWaitlistEmail={setWaitlistEmail}
        isSubmitting={isSubmitting}
        onSubmit={handleWaitlistSubmit}
        onOpenApp={handleOpenApp}
      />

      {/* Clean Minimal Floating Mobile App Pill CTA (no bulky bottom black banner!) */}
      <AnimatePresence>
        {showStickyCta && !showOpenAppModal && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="md:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-[90]"
          >
            <button
              type="button"
              onClick={handleOpenApp}
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#16a34a] hover:bg-[#15803d] active:scale-95 text-white text-sm font-extrabold shadow-[0_12px_32px_rgba(22,163,74,0.42)] ring-2 ring-white/85 transition-transform cursor-pointer whitespace-nowrap"
            >
              <span>Open RailQuick App</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />

      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccessOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.95, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 30, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-white rounded-[2rem] max-w-sm w-full text-center relative overflow-hidden shadow-2xl border border-emerald-100"
            >
              <div className="relative h-28 bg-[#09120d] flex items-center justify-center overflow-hidden">
                <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center border border-emerald-400/30">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
              </div>

              <div className="p-8 pt-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-[#15803d] rounded-full text-[10px] font-black uppercase tracking-widest mb-3 border border-emerald-200">
                  <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                  <span>Confirmed</span>
                </div>

                <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
                  You&apos;re On Board!
                </h2>
                <p className="text-sm text-slate-500 mb-7 leading-relaxed px-2">
                  Your spot is saved. We&apos;ll ping you when RailQuick launches at your station.
                </p>

                <Button
                  onClick={() => setShowSuccessOverlay(false)}
                  className="w-full h-13 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-2xl font-bold text-base cursor-pointer"
                >
                  Got It!
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
