"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import IndianRailwaysServicesSection from "@/components/IndianRailwaysServicesSection";
import WhyThisMomentSection from "@/components/WhyThisMomentSection";
import {
  ArrowRight,
  ShieldCheck,
  Train,
  ChevronRight,
  ChevronDown,
  Smartphone,
} from "lucide-react";

const CATEGORY_SHOWCASE = [
  {
    title: "Fast Chargers & Cables",
    tag: "Tech & Comfort",
    desc: "20W USB-C adapters, Type-C / Lightning cables, power banks, earphones & seat locks delivered straight to your coach.",
    image: "/images/cat-electronics-sharp.jpg",
    contain: false,
    items: ["20W Adapter", "USB-C Cable", "Power Bank"],
  },
  {
    title: "OTC Medicines & Wellness",
    tag: "Urgent Health",
    desc: "First-aid kits, ORS oral rehydration salts, cough syrup, pain balm & approved OTC tablets at 100% printed MRP.",
    image: "/images/cutout-medicines-real.png",
    contain: true,
    items: ["First-Aid Kit", "ORS Sachets", "Relief Tablets"],
  },
  {
    title: "Sealed Drinking Water & Drinks",
    tag: "Cold & Hydration",
    desc: "Chilled factory-sealed 1L & 500ml mineral water bottles, electrolyte drinks & juices without any platform surcharge.",
    image: "/images/cat-drinks-sharp.jpg",
    contain: false,
    items: ["Chilled Water", "ORS Drinks", "Cold Beverages"],
  },
  {
    title: "Travel Snacks & Munchies",
    tag: "Light Bites",
    desc: "Trail mix pouches, biscuits, chocolates, roasted nuts & crispy sealed snacks ready for overnight rail journeys.",
    image: "/images/cat-snacks-sharp.jpg",
    contain: false,
    items: ["Trail Mix", "Biscuit Packs", "Wafer Bars"],
  },
  {
    title: "City Special Items",
    tag: "Regional Favs",
    desc: "Regional sweets, besan laddoos, Agra petha, namkeen bhujia packs & local gifts packed cleanly for your train journey.",
    image: "/images/cutout-city-real.png",
    contain: true,
    items: ["Besan Laddoo", "Namkeen Bhujia", "Regional Gifts"],
  },
  {
    title: "Personal Hygiene & Baby Care",
    tag: "Clean Transit",
    desc: "Hand sanitizers, travel wet wipes, toilet seat spray, diapers, sanitary pads & toothbrushes when supplies run out en route.",
    image: "/images/cat-hygiene-sharp.jpg",
    contain: false,
    items: ["Hand Sanitizer", "Travel Wipes", "Dental Kit"],
  },
];

const SERVICE_FAQS = [
  {
    q: "Are all items charged strictly at printed MRP?",
    a: "Yes. Every packaged water bottle, charger, biscuit pack, and OTC medicine item on RailQuick is billed transparently at 100% printed retail MRP.",
  },
  {
    q: "How does RailQuick match my coach and seat during a short halt?",
    a: "When you place an order, we verify your train running position, platform assignment, coach sequence, and seat number so our uniformed runner waits right beside your coach doorway before stoppage.",
  },
  {
    q: "Can I also check my 10-digit PNR or live train running status here?",
    a: "Yes. Use the Check PNR button in the top navigation anytime for pan-India seat/berth confirmation and real-time coach position tracking.",
  },
];

export default function ServicesClientPage() {
  const [showOpenApp, setShowOpenApp] = useState(false);
  const [showCheckPnr, setShowCheckPnr] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <OpenAppModal isOpen={showOpenApp} onClose={() => setShowOpenApp(false)} />
      <CheckPnrModal isOpen={showCheckPnr} onClose={() => setShowCheckPnr(false)} />
      <Navbar onOpenPnrModal={() => setShowCheckPnr(true)} />

      <main className="flex-1 pt-24 sm:pt-28">
        {/* Clean Editorial Split Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-6">
            <Link href="/" className="hover:text-[#16a34a] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#16a34a]">Services</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[10.5px] font-black uppercase tracking-[0.16em] mb-4">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Seat-Side Supply
              </span>

              <h1 className="text-[32px] sm:text-5xl font-black text-[#0f172a] tracking-[-0.03em] leading-[1.06] mb-4">
                Everything Your{" "}
                <span className="text-[#16a34a]">Train Journey</span> Needs
              </h1>

              <p className="text-[14.5px] sm:text-[17px] text-slate-600 font-medium leading-relaxed mb-7 max-w-xl">
                From{" "}
                <strong className="font-extrabold text-slate-900">chilled sealed water</strong>{" "}
                and{" "}
                <strong className="font-extrabold text-slate-900">emergency OTC medicines</strong>{" "}
                to{" "}
                <strong className="font-extrabold text-slate-900">USB-C fast chargers</strong>{" "}
                and regional packs — ordered from your berth, handed at your coach doorway at{" "}
                <strong className="font-extrabold text-[#15803d]">100% printed MRP</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowOpenApp(true)}
                  className="group inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white font-extrabold text-sm shadow-[0_12px_28px_rgba(22,163,74,0.28)] transition-all cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Open App to Order</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowCheckPnr(true)}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-slate-800 font-bold text-sm transition-colors cursor-pointer"
                >
                  <Train className="w-4 h-4 text-[#16a34a]" />
                  <span>Check PNR Status</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-[28px] overflow-hidden border border-slate-200/80 shadow-[0_22px_55px_rgba(15,23,42,0.12)] aspect-[16/10] bg-slate-900 relative">
                <img
                  src="/images/hero-clean-desktop.jpg"
                  alt="RailQuick runner delivering sealed kraft travel bag at train doorway"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-xs font-bold">
                    Tamper-Sealed Kraft Bags
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#16a34a] text-xs font-black">
                    Zero Markup
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Signature What We Deliver Showcase */}
        <IndianRailwaysServicesSection onOpenApp={() => setShowOpenApp(true)} />

        {/* Complete 6-Category Documentary Photo Grid */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#15803d] mb-2">
                Full Service Scope
              </p>
              <h2 className="text-[28px] sm:text-4xl font-black text-[#0f172a] tracking-[-0.03em] leading-tight">
                Six Essential Verticals{" "}
                <span className="text-[#16a34a]">On Board</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CATEGORY_SHOWCASE.map((cat) => (
                <button
                  key={cat.title}
                  type="button"
                  onClick={() => setShowOpenApp(true)}
                  className="group bg-[#fafafa] hover:bg-white rounded-[24px] p-4 border border-slate-200/85 hover:border-emerald-300 shadow-[0_6px_20px_rgba(15,23,42,0.035)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)] transition-all text-left flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="w-full aspect-[3/2] rounded-2xl bg-[#f3f5f7] overflow-hidden flex items-center justify-center mb-4">
                      <img
                        src={cat.image}
                        alt={cat.title}
                        className={
                          cat.contain
                            ? "max-h-[86%] max-w-[86%] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                            : "w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        }
                      />
                    </div>

                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-[#15803d] text-[10px] font-black uppercase tracking-wider mb-2">
                      {cat.tag}
                    </span>

                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">
                        {cat.title}
                      </h3>
                      <ChevronRight className="w-4 h-4 text-[#16a34a] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 font-medium leading-relaxed mb-4">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-200/70">
                    {cat.items.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <WhyThisMomentSection />

        {/* Clean Service FAQs */}
        <section className="pt-14 pb-24 sm:pt-18 sm:pb-28 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 text-center mb-8 tracking-tight">
              Common Questions About Services
            </h2>
            <div className="space-y-3">
              {SERVICE_FAQS.map((item, idx) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-[#fafafa] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-bold text-slate-900 text-sm sm:text-base cursor-pointer"
                  >
                    <span className="pr-3">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#16a34a] shrink-0 transition-transform ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
