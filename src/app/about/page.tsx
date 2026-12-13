"use client";

import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import { ArrowRight, Compass, Target, Train, ShieldCheck, Clock3, Zap, Users } from "lucide-react";

const team = [
  {
    name: "Kartik Guleria",
    role: "Founder & CEO",
    tagline: "Product Architecture & Rail Logistics",
    image: "/images/kartik.png",
    description:
      "Started RailQuick after forgetting his charger during a long train trip and realizing millions face the exact same helplessness onboard. Leads product, strategy, and rail delivery systems.",
    linkedin: "https://www.linkedin.com/in/kartikguleria1/",
  },
  {
    name: "Harshit Sinha",
    role: "Co-Founder & Operations Head",
    tagline: "Operations & Passenger Fulfilment",
    image: "/images/harshit.png",
    description:
      "Builds platform dispatch playbooks so every station halt handoff reaches the exact coach door smoothly, accurately, and on schedule.",
    linkedin: "https://www.linkedin.com/in/harshit-sinha-3833172a1/",
  },
  {
    name: "Avni Porwal",
    role: "Co-Founder & CMO",
    tagline: "Customer Experience & Brand Vision",
    image: "/images/avni_latest.jpg",
    description:
      "Champions passenger trust, clear communication, and everyday travel empathy as RailQuick scales across major Indian Railway hubs.",
    linkedin: "https://www.linkedin.com/in/avni-porwal-1974a5379/",
  },
  {
    isMoreCard: true,
    name: "+5 Team",
    role: "Engineering, Station Ops & Runners",
    tagline: "Platform Dispatch & Fulfilment",
    image: "",
    description:
      "Dedicated software engineers, hub coordinators, and trained platform runners executing coach-door deliveries reliably at printed MRP.",
    linkedin: "",
  },
];

const values = [
  {
    icon: Zap,
    title: "Real-Time Journey Sync",
    description:
      "Synced directly with train running status so your essentials arrive cleanly at your coach doorway during brief scheduled halts.",
  },
  {
    icon: ShieldCheck,
    title: "100% Genuine MRP",
    description:
      "Factory-sealed mineral water, phone chargers, OTC care, and packaged snacks strictly at printed retail pricing — zero coach markup.",
  },
  {
    icon: Clock3,
    title: "Zero Train-Miss Anxiety",
    description:
      "No running across crowded platform footbridges or worrying your train might depart — stay seated while we handle the legwork.",
  },
];

const milestones = [
  {
    year: "2025",
    badge: "Origin",
    title: "Started RailQuick",
    description:
      "Started in 2025 after founder Kartik Guleria forgot his phone charger during a long train journey and realized passengers had no reliable way to get essentials onboard.",
  },
  {
    year: "2025",
    badge: "Founding Team",
    title: "Built the Core Team",
    description:
      "Brought together co-founders Harshit Sinha and Avni Porwal alongside engineering and station operations talent to design seat-side delivery.",
  },
  {
    year: "2025",
    badge: "Field Trials",
    title: "10 Days of Real Platform Testing",
    description:
      "Went on-ground for 10 days across active platforms testing train arrival windows, runner dispatch speed, and tamper-sealed coach-door handoffs.",
  },
  {
    year: "2025",
    badge: "Delhi ⇄ Jaipur",
    title: "108 Deliveries on Delhi–Jaipur Route",
    description:
      "Completed 108 live passenger orders aboard trains travelling between Delhi and Jaipur — and return trains back to Delhi.",
  },
  {
    year: "2026",
    badge: "Scale & Milestones",
    title: "More Deliveries & 25,000+ Waitlist",
    description:
      "Scaled past 600+ real passenger deliveries, achieved key corridor readiness milestones, and crossed 25,000+ passengers on the waitlist.",
  },
];

export default function AboutPage() {
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);
  const [showCheckPnrModal, setShowCheckPnrModal] = useState(false);

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-emerald-100 selection:text-slate-900">
      <OpenAppModal isOpen={showOpenAppModal} onClose={() => setShowOpenAppModal(false)} />
      <CheckPnrModal isOpen={showCheckPnrModal} onClose={() => setShowCheckPnrModal(false)} />

      <Navbar onOpenPnrModal={() => setShowCheckPnrModal(true)} />

      {/* 1. Hero Section — Generous Top Breathing Clearance Above Built for 23 Million+ */}
      <section className="pt-36 pb-12 sm:pt-44 lg:pt-52 lg:pb-20 relative overflow-hidden bg-gradient-to-b from-[#f3fbf6] via-white to-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-[32px] sm:text-5xl lg:text-[62px] font-black text-[#09090b] tracking-[-0.04em] leading-[1.05] mb-5 max-w-4xl mx-auto">
            Built for the{" "}
            <span className="text-[#16a34a] font-serif italic font-bold">
              23 Million+ Passengers
            </span>{" "}
            Who Ride Trains Every Day
          </h1>

          <p className="text-sm sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            How a forgotten mobile charger on an Indian train sparked a mission to deliver everyday essentials{" "}
            <strong className="font-black text-[#09090b]">right to your train seat</strong> — and soon onboard moving trains.
          </p>
        </div>
      </section>

      {/* 2. How RailQuick Started — Kartik Guleria Origin Story */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-5"
            >
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#15803d]">
                How RailQuick Started
              </p>
              <h2 className="text-[28px] sm:text-4xl lg:text-[42px] font-black text-[#09090b] tracking-[-0.035em] leading-[1.1]">
                It Started With a Forgotten Charger on a Train Journey
              </h2>

              <div className="space-y-4 text-sm sm:text-base lg:text-[17px] text-slate-600 leading-[1.78] font-medium">
                <p>
                  During an overnight train journey, founder{" "}
                  <strong className="font-black text-[#09090b]">Kartik Guleria</strong>{" "}
                  realized he had forgotten his{" "}
                  <strong className="font-black text-[#09090b]">phone charger</strong> along with several daily travel essentials in his luggage rush. Out on the rails, even basic items like a genuine cable, clean water, or urgent medicines felt impossible to find inside the coach.
                </p>
                <p>
                  When a train briefly halts for 2–5 minutes, stepping onto an unfamiliar platform brings constant stress —{" "}
                  <strong className="font-black text-[#09090b]">
                    worrying the train might pull out while you&rsquo;re searching a stall or leaving bags unattended inside the berth
                  </strong>.
                </p>
                <p>
                  Over{" "}
                  <strong className="font-black text-[#15803d]">23 million passengers travel every single day</strong>{" "}
                  across Indian Railways facing that exact struggle. Alongside co-founders Harshit Sinha and Avni Porwal,{" "}
                  <strong className="font-black text-[#09090b]">RailQuick Private Limited</strong> was born so travellers can stay comfortable in their seats while essentials come right to them at printed MRP.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/test-phase">
                  <OpenAppPillButton icon="arrow" label="Explore Test Phases" size="md" surface="light" />
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    className="rounded-[15px] sm:rounded-[18px] px-7 h-[48px] sm:h-[50px] font-bold text-sm border-2 border-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    Get in Touch
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right Clean Metrics Panel */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-5"
            >
              <div className="bg-[#f4fbf7] rounded-[28px] p-5 sm:p-7 border border-emerald-100/90 shadow-[0_14px_38px_rgba(15,23,42,0.05)]">
                <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-100/70">
                    <div className="text-2xl sm:text-3xl font-black text-[#15803d]">108 + 600+</div>
                    <div className="text-[11px] sm:text-xs font-extrabold text-slate-600 uppercase tracking-wider mt-1">
                      Pilot &amp; Route Deliveries
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-100/70">
                    <div className="text-2xl sm:text-3xl font-black text-[#09090b]">25K+</div>
                    <div className="text-[11px] sm:text-xs font-extrabold text-slate-600 uppercase tracking-wider mt-1">
                      Customer Waitlist
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-100/70">
                    <div className="text-2xl sm:text-3xl font-black text-[#09090b]">23M+</div>
                    <div className="text-[11px] sm:text-xs font-extrabold text-slate-600 uppercase tracking-wider mt-1">
                      Daily Rail Riders
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-100/70">
                    <div className="text-lg sm:text-xl font-black text-[#16a34a] leading-tight">
                      Delhi Hubs
                    </div>
                    <div className="text-[11px] sm:text-xs font-extrabold text-slate-600 uppercase tracking-wider mt-1">
                      NDLS &amp; ANVT Live
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision Architectural Section (Including Moving Running Train Delivery) */}
      <section className="py-14 sm:py-22 bg-white border-y border-slate-100 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(#dcfce7_1px,transparent_1px)] [background-size:26px_26px] opacity-40 pointer-events-none"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ecfdf5] border border-emerald-200/90 text-[10.5px] font-black uppercase tracking-[0.2em] text-[#15803d] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
              <span>Direction &amp; Purpose</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-[#09090b] tracking-[-0.035em] leading-tight">
              Our{" "}
              <span className="text-[#16a34a] font-serif italic font-bold">
                Mission &amp; Vision
              </span>
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 font-medium">
              Built for short railway halts today — and seamless moving-train convenience tomorrow.
            </p>
          </div>

          {/* Harmonious Split Architectural Bento Card */}
          <div className="rounded-[28px] bg-white border border-emerald-200/80 shadow-[0_18px_50px_rgba(15,23,42,0.06)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-emerald-100">
              {/* Mission Pane */}
              <div className="p-6 sm:p-10 bg-gradient-to-br from-[#f4fbf7] via-white to-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-[#15803d] text-[11px] font-black uppercase tracking-widest">
                      <Target className="w-3.5 h-3.5" /> 01 &bull; Our Mission
                    </span>
                    <span className="text-[11px] font-extrabold text-emerald-700 bg-white px-2.5 py-1 rounded-full border border-emerald-100">
                      Zero Platform Rush
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-[28px] font-black tracking-tight text-[#09090b] leading-[1.2] mb-4">
                    Essential Delivery at Halts &mdash; and{" "}
                    <span className="text-[#15803d]">Inside Running Trains</span>
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-[1.78] font-medium">
                    Our mission is to eliminate the panic of leaving your berth or overpaying on trains. Today we sync uniformed runners to exact coaches during station halts at{" "}
                    <strong className="font-black text-[#09090b]">100% printed MRP</strong> &mdash; and we are actively building the operations network to{" "}
                    <strong className="font-black text-[#15803d]">
                      deliver directly even onboard moving, running trains
                    </strong>{" "}
                    across India.
                  </p>
                </div>
                <div className="mt-7 pt-5 border-t border-emerald-100/80 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white border border-emerald-100 px-3.5 py-2.5">
                    <div className="text-xs font-black text-[#09090b]">Coach-Door Handoff</div>
                    <div className="text-[11px] font-semibold text-slate-500">During scheduled halts</div>
                  </div>
                  <div className="rounded-xl bg-white border border-emerald-100 px-3.5 py-2.5">
                    <div className="text-xs font-black text-[#15803d]">Onboard Running Trains</div>
                    <div className="text-[11px] font-semibold text-slate-500">Moving coach roadmap</div>
                  </div>
                </div>
              </div>

              {/* Vision Pane */}
              <div className="p-6 sm:p-10 bg-white flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[#09090b] text-[11px] font-black uppercase tracking-widest">
                      <Compass className="w-3.5 h-3.5 text-[#16a34a]" /> 02 &bull; Our Vision
                    </span>
                    <span className="text-[11px] font-extrabold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
                      100% Retail MRP
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-[28px] font-black tracking-tight text-[#09090b] leading-[1.2] mb-4">
                    Every Indian Train Journey Equipped Like Home
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-[1.78] font-medium">
                    We envision a rail network where forgetting a phone charger, needing sudden OTC relief at night, or craving sealed water and travel comfort is never a journey crisis &mdash; because every passenger across India has{" "}
                    <strong className="font-black text-[#09090b]">
                      trusted instant access right from their train seat
                    </strong>.
                  </p>
                </div>
                <div className="mt-7 pt-5 border-t border-slate-100 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 px-3.5 py-2.5">
                    <div className="text-xs font-black text-[#09090b]">23M+ Daily Travellers</div>
                    <div className="text-[11px] font-semibold text-slate-500">Served across corridors</div>
                  </div>
                  <div className="rounded-xl bg-slate-50/90 border border-slate-200/70 px-3.5 py-2.5">
                    <div className="text-xs font-black text-[#15803d]">Tamper-Sealed Kraft Packs</div>
                    <div className="text-[11px] font-semibold text-slate-500">Verified MRP billing</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Compact Values Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-6 sm:mt-8">
            {values.map((value) => (
              <div
                key={value.title}
                className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/85 hover:border-emerald-200 shadow-2xs transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16a34a] flex items-center justify-center mb-3.5 border border-emerald-100">
                  <value.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-black text-[#09090b] mb-1.5">{value.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive 5-Stop Rail-Route Milestones Timeline */}
      <section className="py-14 sm:py-22 bg-[#fafcf9] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200/90 text-[10.5px] font-black uppercase tracking-[0.2em] text-[#15803d] mb-3 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
              <span>Journey So Far</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#09090b] tracking-[-0.035em] leading-tight">
              From a Forgotten Charger to{" "}
              <span className="text-[#16a34a] font-serif italic font-bold">
                25,000+ Waitlisted
              </span>
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 font-medium">
              10 days of live platform trials, 108 Delhi–Jaipur deliveries in 2025, and scaling across Indian Railways in 2026.
            </p>
          </div>

          {/* Desktop 5-Stop Connected Railway Line Timeline */}
          <div className="hidden lg:block relative">
            <div
              aria-hidden="true"
              className="absolute top-[26px] left-[9%] right-[9%] h-[3px] rounded-full bg-gradient-to-r from-emerald-200 via-[#16a34a] to-emerald-800"
            />
            <div className="grid grid-cols-5 gap-4 relative z-10">
              {milestones.map((m, idx) => (
                <motion.div
                  key={m.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="flex flex-col items-center text-center group"
                >
                  {/* Station Node Ring */}
                  <div className="relative w-13 h-13 rounded-full bg-white border-[3px] border-[#16a34a] shadow-[0_6px_18px_rgba(22,163,74,0.18)] flex items-center justify-center mb-4 group-hover:scale-108 transition-transform">
                    <span className="text-xs font-black text-[#15803d]">{m.year}</span>
                  </div>

                  {/* Station Stop Card */}
                  <div className="w-full h-full rounded-[22px] bg-white border border-slate-200/90 group-hover:border-emerald-300 shadow-[0_10px_28px_rgba(15,23,42,0.04)] p-4.5 text-left flex flex-col justify-between transition-all">
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-2.5">
                        <span className="text-[9.5px] font-black uppercase tracking-[0.14em] text-[#15803d] bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                          0{idx + 1} · {m.badge}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-black text-[#09090b] mb-1.5 leading-snug">
                        {m.title}
                      </h3>
                      <p className="text-[12.5px] text-slate-600 leading-relaxed font-medium">
                        {m.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Mobile & Tablet Vertical Connected Rail-Track Timeline */}
          <div className="lg:hidden relative pl-7 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-[2.5px] before:rounded-full before:bg-gradient-to-b before:from-emerald-300 before:via-[#16a34a] before:to-emerald-700">
            {milestones.map((m, idx) => (
              <div key={m.title} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-4 w-4 h-4 rounded-full bg-white border-[3px] border-[#16a34a] shadow-xs"
                />
                <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#16a34a] text-white text-[11px] font-black">
                      {m.year}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#15803d]">
                      Stop 0{idx + 1} · {m.badge}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-black text-[#09090b] mb-1 leading-snug">
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {m.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Leadership & Team */}
      <section className="py-12 sm:py-22 bg-[#f8faf8] rounded-t-[28px] sm:rounded-t-[44px]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-emerald-200 text-[#15803d] text-[11px] sm:text-xs font-black uppercase tracking-wider mb-3">
              Leadership &amp; Execution Team
            </span>
            <h2 className="text-2xl sm:text-5xl font-black text-[#09090b] mb-2.5 tracking-tight">
              Meet the Builders
            </h2>
            <p className="text-xs sm:text-lg text-slate-600 font-medium max-w-xl mx-auto leading-relaxed">
              The team solving everyday passenger logistics across Indian Railways stations and moving coaches.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-7">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 lg:p-6 border border-slate-200 hover:border-emerald-300 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                {member.isMoreCard ? (
                  <div className="flex flex-col items-center justify-between h-full py-1 sm:py-2 text-center">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#0e1b13] via-[#13291b] to-[#166534] text-white flex flex-col items-center justify-center border border-emerald-500/40 shadow-md mb-2.5 sm:mb-4">
                      <span className="text-xl sm:text-3xl font-black text-white leading-none">+5</span>
                      <span className="text-[9px] sm:text-[10.5px] font-extrabold uppercase tracking-widest text-[#86efac] mt-1">
                        Team
                      </span>
                    </div>

                    <div className="space-y-1 sm:space-y-1.5 w-full">
                      <h3 className="text-[14.5px] sm:text-xl font-black text-[#09090b] leading-tight">
                        {member.name}
                      </h3>
                      <p className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-[#15803d]">
                        {member.role}
                      </p>
                      <p className="text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed pt-1 line-clamp-3 sm:line-clamp-none">
                        {member.description}
                      </p>
                    </div>

                    <div className="w-full pt-2.5 sm:pt-3.5 mt-2.5 sm:mt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[9.5px] sm:text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <Users className="w-3.5 h-3.5 text-[#16a34a]" />
                      <span>Active Execution Unit</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center h-full">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 lg:w-32 lg:h-32 mx-auto rounded-xl sm:rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 mb-2.5 sm:mb-4 shrink-0">
                      <img
                        src={member.image}
                        alt={member.name}
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <h3 className="text-[14px] sm:text-xl font-black text-[#09090b] tracking-tight leading-tight">
                      {member.name}
                    </h3>
                    <p className="text-[9.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#15803d] mt-1">
                      {member.role}
                    </p>
                    <p className="text-[10px] sm:text-xs text-slate-500 font-semibold mt-0.5 mb-2 leading-tight">
                      {member.tagline}
                    </p>
                    <p className="text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed mb-3 sm:mb-5 line-clamp-3 sm:line-clamp-none">
                      {member.description}
                    </p>

                    {member.linkedin && (
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-1.5 sm:py-2.5 px-2.5 sm:px-4 bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 hover:border-slate-900 rounded-lg sm:rounded-xl font-bold text-[10.5px] sm:text-xs flex items-center justify-center gap-1.5 sm:gap-2 transition-all mt-auto"
                      >
                        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.761 0 5-2.239 5-5v-14c0-2.761-2.239-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                        </svg>
                        <span>LinkedIn</span>
                      </a>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CTA */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-5xl font-black text-[#09090b] mb-4 tracking-tight">
            Join us on this journey
          </h2>
          <p className="text-base sm:text-xl text-slate-600 mb-8 max-w-xl mx-auto font-medium">
            Be part of making Indian rail travel comfortable, connected, and stress-free right from your berth.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <OpenAppPillButton
              onClick={() => setShowOpenAppModal(true)}
              label="Join Waitlist"
            />
            <Link
              href="/contact"
              className="group relative inline-flex items-center gap-2.5 px-6 h-[50px] sm:h-[54px] rounded-full bg-white hover:bg-[#f0fdf4] text-[#09090b] font-black text-sm sm:text-[15.5px] tracking-tight border-[1.5px] border-emerald-200 border-b-[4px] border-b-[#16a34a] active:border-b-[1.5px] active:translate-y-[2.5px] shadow-[0_8px_18px_rgba(22,163,74,0.12)] transition-all duration-100"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4 text-[#16a34a] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
