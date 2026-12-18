"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import HowItWorksFlow from "@/components/HowItWorksFlow";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import {
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Train,
  BellRing,
  X,
  Star,
  ShieldCheck,
  Clock3,
  MapPin,
} from "lucide-react";

const SERVICE_SCOPE_CARDS = [
  {
    title: "Fast Chargers & Power Banks",
    tag: "Tech & Comfort",
    desc: "10,000mAh power banks, 20W USB-C adapters, braided cables & earbuds.",
    image: "/images/city-chargers-real.jpg",
    contain: false,
  },
  {
    title: "Medicines & OTC Relief",
    tag: "Emergency Care",
    desc: "First-aid kits, cough relief syrup, ORS & tablets delivered at your seat.",
    image: "/images/cutout-medicines-real.png",
    contain: true,
  },
  {
    title: "Bisleri Water & Cold Drinks",
    tag: "Chilled Drinks",
    desc: "Sealed Bisleri 1L mineral water, ORS drinks & cold beverages.",
    image: "/images/cat-drinks-sharp.jpg",
    contain: false,
  },
  {
    title: "Crispy Snacks & Cookies",
    tag: "Munchies",
    desc: "Salted potato chips, masala bhujia, butter cookies & choco wafers.",
    image: "/images/city-munchies-real.jpg",
    contain: false,
  },
  {
    title: "City Special Items",
    tag: "Regional Favs",
    desc: "Regional sweets, besan laddoos, Agra petha & crispy namkeen.",
    image: "/images/cutout-city-real.png",
    contain: true,
  },
  {
    title: "Wipes & Personal Hygiene",
    tag: "Clean Transit",
    desc: "Hand sanitizers, antibacterial wipes, pocket tissues & toilet seat mist.",
    image: "/images/cutout-hygiene-essentials.jpg",
    contain: true,
  },
];

const TRUSTED_RUNNERS_CARDS = [
  {
    eyebrow: "TRAINED WORKFORCE",
    title: "Uniformed Platform Runners",
    desc: "Background-verified runners positioned cleanly along your arrival platform.",
    image: "/images/hero-v12-desktop.jpg",
    contain: false,
  },
  {
    eyebrow: "TRANSPARENT BILLING",
    title: "Sealed Kraft Carry Bags",
    desc: "Tamper-evident sealed hydration, snacks, meds & chargers handed to your berth.",
    image: "/images/hero-clean-desktop.jpg",
    contain: false,
  },
  {
    eyebrow: "DELHI TERMINALS",
    title: "Anand Vihar Terminal (ANVT)",
    desc: "Fast coach-door coverage across Anand Vihar (ANVT), New Delhi, Nizamuddin & Old Delhi.",
    image: "/images/anvt-station-real.jpg",
    contain: false,
  },
];

const DELHI_STATION_CODES = [
  { code: "ANVT", name: "Anand Vihar" },
  { code: "NDLS", name: "New Delhi" },
  { code: "NZM", name: "Nizamuddin" },
  { code: "DLI", name: "Old Delhi" },
];

const EXPANDING_CITIES = [
  {
    name: "Mumbai",
    corridor: "CSMT · Mumbai Central · LTT",
    landmarkImg: "/images/landmark-mumbai.png",
    isRunningTrain: false,
  },
  {
    name: "Bengaluru",
    corridor: "KSR Bengaluru · Yesvantpur",
    landmarkImg: "/images/landmark-bengaluru.png",
    isRunningTrain: false,
  },
  {
    name: "Pune",
    corridor: "Pune Junction Railway Hub",
    landmarkImg: "/images/landmark-pune.png",
    isRunningTrain: false,
  },
  {
    name: "Inside Running Trains",
    corridor: "Moving Express Coaches · Coming Soon",
    landmarkImg: "/images/running-train-delivery.jpg",
    isRunningTrain: true,
  },
];

const DELHI_FAQS = [
  {
    q: "How does RailQuick deliver to trains in New Delhi?",
    a: "Enter your PNR or train number inside the RailQuick app, pick the water, snacks, meds, or charger you need, and we bring it right to your train seat during the stop.",
  },
  {
    q: "Do I have to step down onto the platform to collect my order?",
    a: "Never — everything is brought straight to your coach and handed right to your berth so you stay safe with your luggage.",
  },
  {
    q: "Are products sold at exact printed MRP?",
    a: "Yes. All bottled mineral water, biscuits, chips, phone cables, and OTC wellness items follow strict 100% printed retail MRP.",
  },
  {
    q: "Which cities are launching next after Delhi?",
    a: "We are actively preparing station operations for Mumbai, Bengaluru, and Pune hubs across Indian Railways.",
  },
];

export default function CitiesPage() {
  const router = useRouter();
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);
  const [showPnrModal, setShowPnrModal] = useState(false);
  const [comingSoonCity, setComingSoonCity] = useState<(typeof EXPANDING_CITIES)[number] | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    router.prefetch("/app");
  }, [router]);

  const openDirectApp = () => router.push("/app");

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <CheckPnrModal isOpen={showPnrModal} onClose={() => setShowPnrModal(false)} />
      <OpenAppModal
        isOpen={showOpenAppModal}
        onClose={() => setShowOpenAppModal(false)}
        defaultCity="Delhi"
      />

      <Navbar onOpenPnrModal={() => setShowPnrModal(true)} />

      <main className="pt-[118px] md:pt-[84px]">
        {/* Top Breadcrumb + City Selector Pill Bar (Snabbit Style) */}
        <div className="bg-[#f4fbf7] border-b border-emerald-100/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Link href="/" className="hover:text-[#16a34a] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-500">Cities</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-extrabold text-[#15803d]">Delhi</span>
            </nav>

            <div className="grid grid-cols-4 sm:flex items-center gap-1 bg-white p-1 rounded-2xl border border-emerald-100 shadow-2xs w-full sm:w-auto">
              <span className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-xl bg-[#16a34a] text-white text-[11px] sm:text-xs font-extrabold whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse shrink-0" />
                Delhi
              </span>
              {EXPANDING_CITIES.filter((c) => !c.isRunningTrain).map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => setComingSoonCity(city)}
                  className="inline-flex items-center justify-center gap-1 px-2 sm:px-3.5 py-1.5 rounded-xl text-slate-600 hover:bg-emerald-50/80 text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
                >
                  <span>{city.name}</span>
                  <span className="hidden lg:inline text-[9px] text-slate-400">Soon</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 1. DELHI CITY TRAINS HERO — User Requested Order: Train Essentials in Delhi -> Photo -> Rating -> Open App & Check PNR */}
        <section className="py-7 sm:py-12 px-4 sm:px-6 bg-gradient-to-b from-[#f4fbf7] via-white to-white overflow-hidden">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-x-10 lg:gap-y-5 items-center">
            {/* 1. First: Train Essentials in Delhi + Details */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-1 text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-[#15803d] text-[10.5px] font-black uppercase tracking-[0.16em] mb-3 shadow-2xs">
                <MapPin className="w-3 h-3" /> RailQuick Service · ANVT Delhi
              </span>

              <h1 className="text-[32px] sm:text-4xl lg:text-[48px] font-black text-[#09090b] tracking-[-0.04em] leading-[1.04] mb-3.5">
                Train Essentials in{" "}
                <span className="text-[#16a34a] inline-block border-b-[4px] border-[#16a34a] pb-0.5">
                  Delhi
                </span>
              </h1>

              <p className="text-[14.5px] sm:text-[16px] text-slate-600 font-medium leading-relaxed mb-4 max-w-lg">
                Get <strong className="font-black text-[#09090b]">chilled water</strong>,{" "}
                <strong className="font-black text-[#09090b]">emergency OTC medicines</strong>,{" "}
                <strong className="font-black text-[#09090b]">fast chargers</strong> &amp; travel bites handed cleanly right at your train berth from{" "}
                <strong className="font-black text-[#15803d]">Anand Vihar Terminal (ANVT)</strong>.
              </p>

              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 max-w-lg">
                {DELHI_STATION_CODES.map((st) => (
                  <div
                    key={st.code}
                    className="rounded-xl bg-white border border-emerald-100 px-2 py-2 text-center shadow-2xs"
                  >
                    <p className="text-[11px] sm:text-xs font-black text-[#15803d] tracking-wider">
                      {st.code}
                    </p>
                    <p className="text-[9.5px] sm:text-[10.5px] font-bold text-slate-700 truncate">
                      {st.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Second: Anand Vihar Terminal (ANVT) Photo */}
            <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-3">
              <div className="relative rounded-[26px] sm:rounded-[30px] overflow-hidden border border-emerald-200/90 shadow-[0_22px_52px_rgba(15,23,42,0.1)] bg-white p-2 sm:p-3">
                <div className="relative rounded-[20px] sm:rounded-[22px] overflow-hidden aspect-[16/10] bg-slate-900">
                  <img
                    src="/images/anvt-station-real.jpg"
                    alt="Anand Vihar Terminal (ANVT) main station building in New Delhi"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 flex items-center justify-between gap-2 text-white">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-[10.5px] sm:text-xs font-extrabold whitespace-nowrap min-w-0 truncate">
                      <span className="w-2 h-2 rounded-full bg-[#4ade80] shrink-0" />
                      <span className="truncate">Anand Vihar Terminal (ANVT)</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16a34a] text-white text-[10px] sm:text-[11px] font-black shadow-sm whitespace-nowrap shrink-0">
                      <Clock3 className="w-3 h-3 shrink-0" />
                      <span>Quick Halt</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Third: Rating Strip */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-2 grid grid-cols-3 gap-2 sm:gap-3 max-w-md w-full">
              <div className="rounded-2xl bg-white border border-emerald-100/90 p-2.5 sm:p-3 shadow-[0_4px_14px_rgba(15,23,42,0.035)]">
                <div className="flex items-center gap-1 text-[#16a34a] font-black text-sm sm:text-base">
                  <Star className="w-3.5 h-3.5 fill-[#16a34a]" />
                  <span>4.8 / 5</span>
                </div>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 mt-0.5">
                  Passenger rating
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-emerald-100/90 p-2.5 sm:p-3 shadow-[0_4px_14px_rgba(15,23,42,0.035)]">
                <p className="font-black text-slate-900 text-sm sm:text-base">600+</p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 mt-0.5">
                  On-seat orders
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-emerald-100/90 p-2.5 sm:p-3 shadow-[0_4px_14px_rgba(15,23,42,0.035)]">
                <p className="font-black text-[#15803d] text-sm sm:text-base">&lt; 10 Min</p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 mt-0.5">
                  Berth delivery
                </p>
              </div>
            </div>

            {/* 4. Fourth: Open App & Check PNR Status */}
            <div className="lg:col-span-6 lg:col-start-1 lg:row-start-3 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-3.5 pt-1">
              <OpenAppPillButton onClick={openDirectApp} />

              <button
                type="button"
                onClick={() => setShowPnrModal(true)}
                className="h-[52px] sm:h-[56px] px-6 rounded-[18px] bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 font-bold text-sm shadow-xs active:scale-[0.97] transition-all cursor-pointer"
              >
                Check PNR Status
              </button>
            </div>
          </div>
        </section>

        {/* 2. SNABBIT SCOPE GRID — Clean Showcase Cards Without Add-to-Cart */}
        <section className="py-12 sm:py-16 px-4 sm:px-6 bg-white border-t border-slate-100">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-11">
              <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#16a34a] mb-1.5">
                Everything On Board
              </p>
              <h2 className="text-[28px] sm:text-4xl font-black text-[#09090b] tracking-[-0.035em] leading-tight">
                One Quick Order for{" "}
                <span className="text-[#16a34a] font-black">Every Train Need</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {SERVICE_SCOPE_CARDS.map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={openDirectApp}
                  className="group rounded-[22px] bg-[#fafafa] hover:bg-white border border-slate-200/80 hover:border-emerald-300 p-3 sm:p-3.5 text-left shadow-[0_6px_20px_rgba(15,23,42,0.035)] hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)] active:scale-[0.985] transition-all duration-200 flex flex-col justify-between cursor-pointer"
                >
                  <div
                    className={`w-full aspect-[3/2] rounded-2xl overflow-hidden flex items-center justify-center mb-3 ${
                      card.contain ? "bg-white border border-slate-100" : "bg-slate-100"
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      className={
                        card.contain
                          ? "max-h-[86%] max-w-[86%] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                          : "w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      }
                    />
                  </div>

                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-[#15803d] text-[9.5px] font-black uppercase tracking-wider mb-1.5">
                      {card.tag}
                    </span>
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-[13.5px] sm:text-base font-black text-slate-900 leading-tight">
                        {card.title}
                      </h3>
                      <ChevronRight className="w-4 h-4 text-[#16a34a] shrink-0 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1 leading-snug line-clamp-2">
                      {card.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Trained Runners & Delhi Station Coverage — Compact Cursive Mobile Cards */}
        <section className="py-10 sm:py-16 px-4 sm:px-6 bg-[#f7faf8] border-t border-b border-emerald-100/80 relative overflow-hidden">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
              <div className="text-left">
                <p className="text-[10.5px] sm:text-[11px] font-black uppercase tracking-[0.22em] text-[#15803d] mb-1">
                  On-Ground Quality &amp; Speed
                </p>
                <h2 className="text-[24px] sm:text-4xl font-black text-[#09090b] tracking-[-0.03em] leading-tight">
                  Trained Runners &amp;{" "}
                  <span className="text-[#16a34a] font-serif italic md:font-sans md:not-italic font-bold md:font-black">
                    Delhi Station Coverage
                  </span>
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-sm leading-snug text-left">
                Background-checked runners synced to live train platforms so your order reaches your seat seamlessly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5">
              {TRUSTED_RUNNERS_CARDS.map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={openDirectApp}
                  className="group bg-white rounded-[18px] sm:rounded-[26px] overflow-hidden border border-slate-200/85 hover:border-emerald-300 shadow-[0_6px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_40px_rgba(22,163,74,0.12)] active:scale-[0.985] transition-all duration-200 text-left flex flex-row md:flex-col justify-between items-stretch cursor-pointer"
                >
                  <div className="w-[104px] sm:w-[140px] md:w-full h-auto md:aspect-[16/10] bg-slate-100 overflow-hidden shrink-0">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-center md:justify-between">
                    <div>
                      <span className="inline-block text-[9px] sm:text-[10px] font-black uppercase tracking-[0.16em] text-[#16a34a] mb-0.5 sm:mb-1.5">
                        {card.eyebrow}
                      </span>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="text-[15px] sm:text-lg font-serif italic md:font-sans md:not-italic font-bold md:font-black text-slate-900 tracking-tight leading-snug">
                          {card.title}
                        </h3>
                        <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-emerald-50 group-hover:bg-[#16a34a] text-[#16a34a] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-[13px] text-slate-600 font-medium leading-snug line-clamp-2">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS — Identical 3 Titanium iPhone Interactive Showcase */}
        <HowItWorksFlow />

        {/* 5. EXPANDING ACROSS INDIA + FAQ */}
        <section className="pt-12 pb-20 sm:pt-16 sm:pb-24 px-4 sm:px-6 bg-[#f7fbf8] rounded-t-[28px] sm:rounded-t-[44px] border-t border-emerald-100/80">
          <div className="max-w-6xl mx-auto space-y-12">
            <div>
              <div className="text-center mb-7">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Expanding Across <span className="text-[#16a34a]">Indian Railways</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {EXPANDING_CITIES.map((city) => (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() => setComingSoonCity(city)}
                    className={`group bg-white rounded-[18px] border border-emerald-100/90 hover:border-emerald-300 shadow-[0_6px_22px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(22,163,74,0.12)] active:scale-[0.985] transition-all overflow-hidden flex items-center justify-between h-[108px] sm:h-[118px] pl-5 text-left cursor-pointer ${
                      city.isRunningTrain ? "sm:col-span-2 lg:col-span-3 bg-gradient-to-r from-[#effaf3] via-white to-white" : ""
                    }`}
                  >
                    <div className="pr-2 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                          {city.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#16a34a] transition-transform group-hover:translate-x-0.5 shrink-0" />
                      </div>
                      <span className="inline-block text-[10.5px] font-bold text-slate-400 mt-0.5">
                        {city.isRunningTrain ? city.corridor : "Coming Soon"}
                      </span>
                    </div>

                    <div
                      className={`h-full shrink-0 pointer-events-none ${
                        city.isRunningTrain
                          ? "w-[44%] sm:w-[34%] overflow-hidden relative"
                          : "w-[58%] flex items-end justify-end pr-1"
                      }`}
                    >
                      <img
                        src={city.landmarkImg}
                        alt={city.name}
                        className={
                          city.isRunningTrain
                            ? "w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            : "h-[92%] w-auto object-contain object-right-bottom"
                        }
                      />
                      {city.isRunningTrain && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white via-white/75 to-transparent"
                        />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Concise Delhi FAQ */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-[26px] border border-emerald-100/90 p-5 sm:p-8 shadow-xs">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-5 text-center">
                  Delhi Delivery FAQs
                </h2>
                <div className="space-y-3">
                  {DELHI_FAQS.map((item, idx) => (
                    <div
                      key={item.q}
                      className="rounded-2xl border border-slate-100 bg-[#fbfdfb] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="w-full flex items-center justify-between p-4 text-left font-bold text-slate-900 text-sm cursor-pointer"
                      >
                        <span className="pr-3">{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#16a34a] transition-transform shrink-0 ${
                            openFaq === idx ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {openFaq === idx && (
                        <p className="px-4 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {item.a}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Coming Soon Modal */}
      {comingSoonCity && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          onClick={() => setComingSoonCity(null)}
        >
          <div
            className="bg-white rounded-[28px] max-w-md w-full overflow-hidden shadow-2xl border border-emerald-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setComingSoonCity(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/90 border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {comingSoonCity.isRunningTrain ? (
              <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                <img
                  src={comingSoonCity.landmarkImg}
                  alt="RailQuick runner delivering essentials inside a running train coach"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center gap-2 text-white">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16a34a] text-white text-[10.5px] font-black uppercase tracking-wider shadow-sm">
                    <Train className="w-3 h-3" /> Inside Running Trains · Coming Soon
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-b from-[#f2fbf6] to-white pt-8 pb-4 px-6 text-center border-b border-emerald-100/70">
                <div className="w-52 h-26 mx-auto mb-2 flex items-center justify-center">
                  <img
                    src={comingSoonCity.landmarkImg}
                    alt={comingSoonCity.name}
                    className="max-h-full w-auto object-contain"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[11px] font-black uppercase tracking-wider">
                  <BellRing className="w-3 h-3" /> {comingSoonCity.name}
                </span>
              </div>
            )}

            <div className="p-6 text-center">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-1.5">
                {comingSoonCity.isRunningTrain ? "Delivering Right Inside Running Trains" : "We Are Coming Soon"}
              </h3>
              <p className="text-xs font-bold text-[#16a34a] mb-3">
                {comingSoonCity.corridor}
              </p>
              <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
                {comingSoonCity.isRunningTrain ? (
                  <>
                    Beyond station halts, RailQuick&rsquo;s upcoming onboard model brings bottled water, OTC meds, wipes, munchies &amp; chargers straight down moving coach aisles right to your seat.
                  </>
                ) : (
                  <>
                    RailQuick seat-side train delivery is rolling out soon in{" "}
                    <strong className="text-slate-900">{comingSoonCity.name}</strong>. Right now, service is active across Anand Vihar Terminal (ANVT) &amp; New Delhi rail corridors.
                  </>
                )}
              </p>

              <button
                type="button"
                onClick={() => setComingSoonCity(null)}
                className="w-full h-11 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Back to Delhi Service
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
