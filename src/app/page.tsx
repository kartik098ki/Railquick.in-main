"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import OpenAppPillButton from "@/components/OpenAppPillButton";
import TopSuccessBanner from "@/components/TopSuccessBanner";
import { parseEmailOrIndianPhone } from "@/lib/contactInput";

import BetterTravelSection from "@/components/BetterTravelSection";
import DownloadAppSection from "@/components/DownloadAppSection";
import WatchOurStorySection from "@/components/WatchOurStorySection";
import TestimonialsGridSection from "@/components/TestimonialsGridSection";
import {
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
  { value: "Express", numericValue: 0, suffix: "", displayText: "Fast Delivery", label: "Platform, Coach & Running Trains", hasRunnerCartoon: true, isHundredthsLakh: false, isLiveAnvt: false },
  { value: "600+", numericValue: 600, suffix: "+", displayText: "", label: "Orders in 5 Days", hasRunnerCartoon: false, isHundredthsLakh: false, isLiveAnvt: false },
  { value: "1.50L+", numericValue: 150, suffix: "L+", displayText: "", label: "Customers Waitlist", hasRunnerCartoon: false, isHundredthsLakh: true, isLiveAnvt: false },
  { value: "Live at ANVT", numericValue: 0, suffix: "", displayText: "Live at ANVT", label: "Anand Vihar Terminal", hasRunnerCartoon: false, isHundredthsLakh: false, isLiveAnvt: true },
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
  const router = useRouter();
  const [showCheckPnrModal, setShowCheckPnrModal] = useState(false);
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);
  const [openAppBtnClicked, setOpenAppBtnClicked] = useState(false);
  const [orderItemIdx, setOrderItemIdx] = useState(0);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Safety net: if Supabase OAuth redirects back to "/" with #access_token or ?code,
    // immediately route the user into "/app" preserving the auth tokens.
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const hp = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const code = sp.get("code") || "";
      const hasOAuth =
        /^[0-9a-f-]{20,}$/i.test(code) ||
        hp.has("access_token") ||
        (sp.has("error") && sp.has("error_description")) ||
        (hp.has("error") && hp.has("error_description"));
      if (hasOAuth) {
        window.location.replace(`/app${window.location.search}${window.location.hash}`);
        return;
      }
    }
    router.prefetch("/app");
  }, [router]);

  useEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.volume = 0;

    const tryPlay = () => {
      if (window.innerWidth < 768 && vid.paused) {
        vid.play().catch(() => {});
      }
    };
    tryPlay();

    const onVisibility = () => {
      if (document.visibilityState === "visible") tryPlay();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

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

  const handleOpenApp = () => {
    setOpenAppBtnClicked(true);
    setTimeout(() => {
      setOpenAppBtnClicked(false);
      router.push("/app");
    }, 90);
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = waitlistEmail.trim();
    if (!cleanInput) return;

    const parsed = parseEmailOrIndianPhone(cleanInput);
    if (!parsed.isValid) {
      toast({
        title: /^\d+$/.test(cleanInput.replace(/\D/g, "")) ? "Enter 10 Digits" : "Invalid Input",
        description: /^\d+$/.test(cleanInput.replace(/\D/g, ""))
          ? "Please enter a complete 10-digit Indian mobile number."
          : "Please enter a valid email address or 10-digit mobile number.",
        variant: "destructive",
      });
      return;
    }

    const payloadContact = parsed.isPhone ? `+91${parsed.tenDigitPhone}` : parsed.raw;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: payloadContact }),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success === true) {
        setWaitlistEmail("");
        setShowSuccessOverlay(true);
      } else {
        toast({
          title: response.status >= 500 ? "Database Error" : "Check Input",
          description: data.message || data.error || "Please enter a valid email address or mobile number.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Connection Error",
        description: "Could not save your details right now. Please try again in a moment.",
        variant: "destructive",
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

      {/* 1. HERO — Desktop HD Station Photo · Mobile Full-Screen Curved Silent Looping Video + Dark Railway Order Ribbon */}
      <div className="bg-[#0e1b13] rounded-b-[28px] md:rounded-b-[36px] h-[100svh] md:h-[100dvh] min-h-[600px] flex flex-col relative z-20 shadow-[0_12px_30px_rgba(9,26,17,0.22)]">
        <section
          className="relative flex-1 min-h-0 bg-[#080d0a] text-white overflow-hidden pt-[104px] md:pt-[76px] rounded-b-[26px] md:rounded-b-[34px] border-b border-emerald-200/40 shadow-[0_14px_34px_rgba(0,0,0,0.28)] flex flex-col justify-between"
        >
          <div className="absolute inset-0 z-0 overflow-hidden bg-[#080d0a] rounded-b-[28px] md:rounded-b-[36px]">
            {/* Desktop Only: Still HD Train Station Photography */}
            <img
              src="/images/hero-v12-desktop.jpg"
              alt="RailQuick delivery partner handing a bag of travel essentials at the train coach doorway"
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              className="hidden md:block w-full h-full object-cover object-center"
            />

            {/* Mobile Only: Full-Screen Silent Auto-Looping Video */}
            <video
              ref={heroVideoRef}
              className="md:hidden w-full h-full object-cover object-center"
              poster="/images/hero-mobile-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              aria-label="RailQuick train seat delivery background reel"
              onEnded={(e) => {
                const v = e.currentTarget;
                v.currentTime = 0;
                v.play().catch(() => {});
              }}
            >
              <source src="/videos/hero-mobile.mp4" type="video/mp4" />
            </video>

            {/* Left editorial contrast scrim for desktop */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-[#060a08]/90 via-[#060a08]/55 to-transparent pointer-events-none"
            />
            {/* Top canopy gradient & bottom gradient on mobile so white typography and Open App stay clear over video */}
            <div
              aria-hidden="true"
              className="md:hidden absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-black/78 via-black/45 to-transparent pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="md:hidden absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-black/80 via-black/36 to-transparent pointer-events-none"
            />
          </div>

          {/* Desktop: Editorial Left Split | Mobile: Top Crisp Typography + Bottom Keycap CTA */}
          <div className="relative z-10 flex-1 flex flex-col justify-between md:justify-center pt-7 pb-8 md:pt-3 md:pb-0 w-full max-w-[1380px] mx-auto px-5 md:pl-8 lg:pl-10 xl:pl-12">
            <div className="flex flex-col items-center text-center md:items-start md:text-left max-w-[560px]">
              <h1 className="text-[32px] sm:text-5xl lg:text-[58px] leading-[1.03] font-black tracking-[-0.04em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)] mb-3 md:mb-4">
                <span className="block md:whitespace-nowrap">Stay In Your Seat.</span>
                <span className="block mt-1 md:whitespace-nowrap">
                  We&rsquo;ll{" "}
                  <span className="text-[#86efac] font-serif italic font-bold tracking-[-0.02em]">
                    Bring It Over.
                  </span>
                </span>
              </h1>

              <p className="text-[14px] sm:text-[16px] lg:text-[17.5px] text-white/92 font-medium leading-[1.48] md:mb-7 max-w-[330px] sm:max-w-[445px] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                Water, snacks, chargers &amp; daily travel needs &mdash;
                <br className="hidden sm:inline" />{" "}
                handed{" "}
                <strong className="font-extrabold text-[#fde047] underline decoration-[#fde047]/65 underline-offset-4">
                  straight to your seat
                </strong>.
              </p>

              {/* Desktop Bistro Lifted Mechanical Keycap Open App Button */}
              <div className="hidden md:block">
                <OpenAppPillButton onClick={handleOpenApp} clicked={openAppBtnClicked} />
              </div>
            </div>

            {/* Mobile Bistro Lifted Mechanical Keycap Open App Button */}
            <div className="md:hidden flex justify-center">
              <OpenAppPillButton onClick={handleOpenApp} clicked={openAppBtnClicked} size="md" />
            </div>
          </div>
        </section>

        {/* Bottom Dynamic Order Switcher Ribbon — Dark Railway Forest & Rounded Cut Borders */}
        <div className="relative z-20 h-[52px] sm:h-[58px] shrink-0 bg-[#0e1b13] rounded-b-[28px] md:rounded-b-[36px] border-t border-white/10 border-b border-emerald-950/60 flex items-center justify-center px-3">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 text-[12.5px] sm:text-base md:text-[17px] font-black tracking-tight text-white whitespace-nowrap">
            <span>Order</span>
            <Zap className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-[#4ade80] fill-[#4ade80] shrink-0" />
            <span className="inline-flex items-center justify-center relative h-8 sm:h-9 w-[156px] sm:w-[214px] overflow-hidden rounded-full bg-[#16a34a] border border-emerald-400/35 text-white shadow-[0_4px_12px_rgba(22,163,74,0.32)]">
              <AnimatePresence initial={false}>
                <motion.span
                  key={orderItemIdx}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 flex items-center justify-center text-white font-black tracking-tight text-center whitespace-nowrap px-2"
                >
                  {HERO_ORDER_ITEMS[orderItemIdx]}
                </motion.span>
              </AnimatePresence>
            </span>
            <span>to Your Seat</span>
          </div>
        </div>
      </div>

      {/* 2. DEDICATED INDIAN RAILWAYS PLATFORM — Non-AI Crisp Studio Packshots */}
      <IndianRailwaysServicesSection onOpenApp={handleOpenApp} />

      {/* 3. IN SIMPLE STEPS — 3 Physical Titanium Apple iPhone Screens */}
      <HowItWorksFlow />

      {/* 4. SERVING TRAIN STATIONS ACROSS INDIA — Snabbit Responsive Grid + ASAP Quick Sticker */}
      <ServingCitiesSection />

      {/* 5. BY THE NUMBERS / GROWING EVERY DAY — Moved Higher Above Why Choose Us */}
      <section
        ref={statsRef}
        className="pt-8 pb-6 sm:pt-14 sm:pb-12 bg-white rounded-t-[28px] sm:rounded-t-[44px] -mt-3 relative z-20"
      >
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
          <div className="text-center mb-6 sm:mb-11">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ecfdf5] border border-emerald-200/90 text-[10px] sm:text-xs font-black text-[#15803d] uppercase tracking-[0.2em] mb-2.5 sm:mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
              <span>By the numbers</span>
            </div>
            <h2 className="text-[26px] sm:text-4xl lg:text-5xl font-black text-[#09090b] tracking-[-0.035em] leading-[1.08]">
              Growing{" "}
              <span className="text-[#16a34a] font-serif italic font-bold">
                every day
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="group bg-[#f8fcfa] border border-emerald-100 rounded-2xl sm:rounded-3xl p-4 sm:p-7 text-center hover:bg-[#16a34a] hover:border-[#16a34a] transition-all duration-300 hover:shadow-xl hover:shadow-emerald-600/15 hover:-translate-y-1 flex flex-col items-center justify-center min-h-[126px] sm:min-h-[175px]"
              >
                {stat.hasRunnerCartoon ? (
                  <>
                    <div className="h-12 sm:h-18 mb-1.5 sm:mb-2 flex items-center justify-center">
                      <img
                        src="/images/cartoon-express-runner.png"
                        alt="RailQuick fast platform delivery runner dashing next to train"
                        className="h-full w-auto object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_6px_10px_rgba(15,23,42,0.12)]"
                      />
                    </div>
                    <div className="text-[15px] sm:text-lg lg:text-xl font-black text-slate-900 group-hover:text-white tracking-tight leading-tight transition-colors">
                      {stat.displayText}
                    </div>
                    <div className="text-[9.5px] sm:text-xs text-slate-500 group-hover:text-emerald-50 uppercase tracking-wider font-extrabold mt-0.5 transition-colors leading-snug">
                      {stat.label}
                    </div>
                  </>
                ) : stat.isLiveAnvt ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100/90 group-hover:bg-white/20 text-[#15803d] group-hover:text-white text-[9.5px] sm:text-[10.5px] font-black uppercase tracking-wider mb-1.5 sm:mb-2 transition-colors">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] group-hover:bg-white animate-pulse" />
                      <span>Coach-Door Delivery</span>
                    </span>
                    <div className="text-[21px] sm:text-[26px] lg:text-[30px] font-black text-slate-900 group-hover:text-white tracking-tight leading-tight mb-1 sm:mb-1.5 transition-colors">
                      {stat.displayText}
                    </div>
                    <div className="text-[10px] sm:text-xs text-slate-500 group-hover:text-emerald-50 uppercase tracking-wider font-extrabold transition-colors max-w-[190px] mx-auto leading-snug">
                      {stat.label}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-[26px] sm:text-4xl lg:text-5xl font-black text-slate-900 group-hover:text-white mb-1.5 sm:mb-2 transition-colors tabular-nums">
                      {stat.displayText
                        ? stat.displayText
                        : stat.isHundredthsLakh
                        ? `${(animatedValues[index] / 100).toFixed(2)}${stat.suffix}`
                        : `${animatedValues[index]}${stat.suffix}`}
                    </div>
                    <div className="text-[10.5px] sm:text-sm text-slate-500 group-hover:text-emerald-50 uppercase tracking-wider font-extrabold transition-colors max-w-[190px] mx-auto leading-snug">
                      {stat.label}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US — 23M+ Passengers Travel Every Day + Solved for Real Train Struggles */}
      <WhyThisMomentSection />

      {/* 6. BETTER ESSENTIALS FOR EVERY JOURNEY */}
      <BetterTravelSection />

      {/* 7. WATCH OUR STORY — Real Reels Carousel */}
      <WatchOurStorySection />

      {/* 8. TRUSTED BY TRAIN PASSENGERS — Bidirectional Smooth Marquee */}
      <TestimonialsGridSection />

      {/* 8B. ORIGIN STORY & GOOGLE PROMISE — Mid-Page Placement */}
      <SwishOriginSection />

      {/* 9. FAQ */}
      <section className="relative pt-9 pb-10 sm:pt-16 sm:pb-20 bg-gradient-to-b from-[#eff9f3] via-[#f6fcf8] to-white border-t border-emerald-200/80 rounded-t-[28px] sm:rounded-t-[44px] shadow-[0_-12px_34px_rgba(22,163,74,0.06)] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(#ccebd7_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none"
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200/90 text-[10.5px] font-black uppercase tracking-[0.2em] text-[#15803d] shadow-2xs mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
              <span>FAQ &amp; Help</span>
            </div>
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
                    <div className="pr-2">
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
                    <p className="px-4 sm:px-5 pb-4 sm:pb-5 text-sm sm:text-[15px] text-slate-600 leading-relaxed font-medium">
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

      <Footer />

      {/* Top Slide-Down Waitlist Notification (Light, non-blocking) */}
      <TopSuccessBanner
        open={showSuccessOverlay}
        onClose={() => setShowSuccessOverlay(false)}
        title="You're On Board!"
        badge="Confirmed"
        message="We'll notify you as soon as RailQuick launches!"
        actionLabel="Got It"
      />
    </div>
  );
}
