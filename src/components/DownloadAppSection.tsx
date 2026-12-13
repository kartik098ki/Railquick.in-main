"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import SmartContactInput from "@/components/SmartContactInput";
import OpenAppPillButton from "@/components/OpenAppPillButton";

interface DownloadAppSectionProps {
  waitlistEmail: string;
  setWaitlistEmail: (v: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onOpenApp: () => void;
}

function AppleIPhoneShowcase({
  compact = false,
  onClick,
}: {
  compact?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="RailQuick Web App — Click to Open App"
      className={`group relative mx-auto block text-center select-none cursor-pointer ${
        compact ? "w-[222px] h-[270px]" : "w-[280px] lg:w-[298px] h-[348px]"
      }`}
    >
      {/* Left Titanium Hardware Side Buttons */}
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-16 w-[3px] h-6 rounded-l-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-26 w-[3px] h-11 rounded-l-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-40 w-[3px] h-11 rounded-l-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />
      {/* Right Titanium Side Power Button */}
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-28 w-[3px] h-14 rounded-r-sm bg-gradient-to-b from-slate-400 to-slate-600"
      />

      {/* Outer Chamfered Titanium Bezel */}
      <div className="w-full h-full rounded-t-[46px] p-[3px] pb-0 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] shadow-[0_24px_55px_rgba(15,23,42,0.18)]">
        <div className="w-full h-full rounded-t-[43px] border-[7px] border-b-0 border-[#09090b] bg-gradient-to-b from-[#f5fcf7] via-white to-[#f0fdf4] relative overflow-hidden flex flex-col justify-between">
          {/* iOS Status Bar + Dynamic Island */}
          <div className="relative z-20 flex items-center justify-between px-5 pt-2.5 pb-1">
            <span className="text-[11px] font-bold tracking-tight text-slate-900">9:41</span>
            <div className="w-[80px] h-[21px] rounded-full bg-[#09090b] flex items-center justify-end pr-2 shadow-inner">
              <span className="w-2.5 h-2.5 rounded-full bg-[#111827] ring-1 ring-slate-700/80 flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-sky-400/75" />
              </span>
            </div>
            <div className="flex items-center gap-1 text-slate-900">
              <svg className="w-3.5 h-2.5 fill-current" viewBox="0 0 16 11">
                <rect x="0.5" y="7" width="2.2" height="3.5" rx="0.6" />
                <rect x="4.2" y="5" width="2.2" height="5.5" rx="0.6" />
                <rect x="7.9" y="2.8" width="2.2" height="7.7" rx="0.6" />
                <rect x="11.6" y="0.5" width="2.2" height="10" rx="0.6" />
              </svg>
              <span className="inline-flex items-center w-[19px] h-[10px] rounded-[3px] border border-slate-900/85 p-[1.2px]">
                <span className="w-full h-full rounded-[1.5px] bg-[#16a34a]" />
              </span>
            </div>
          </div>

          <div className="relative z-10 px-5 flex-1 flex flex-col items-center justify-center">
            <img
              src="/images/logo-full.png"
              alt="RailQuick"
              className={`${compact ? "h-8" : "h-9 lg:h-10"} w-auto object-contain mb-3.5`}
            />

            <p
              className={`${
                compact ? "text-[22px]" : "text-[25px] lg:text-[27px]"
              } font-black tracking-tight text-[#0f172a] leading-[1.06]`}
            >
              RAILQUICK
              <span className="block text-[#16a34a] mt-0.5">ON TRAIN</span>
            </p>

            <p className="text-[10.5px] sm:text-[11px] font-semibold text-slate-500 mt-2.5 max-w-[190px] leading-snug">
              Straight-to-seat delivery &amp;{" "}
              <strong className="font-bold text-slate-700">live PNR tracking</strong>
            </p>

            <span className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0f172a] group-hover:bg-[#16a34a] text-white text-[10.5px] font-extrabold tracking-tight shadow-md transition-colors">
              <span className="w-2 h-2 rounded-full bg-[#22c55e] group-hover:bg-white" />
              Try Web App Now
            </span>
          </div>

          <div className="pb-2 pt-1 flex justify-center">
            <div className="w-24 h-1 rounded-full bg-slate-900/15" />
          </div>
        </div>
      </div>
    </button>
  );
}

export default function DownloadAppSection({
  waitlistEmail,
  setWaitlistEmail,
  isSubmitting,
  onSubmit,
  onOpenApp,
}: DownloadAppSectionProps) {
  return (
    <section
      id="waitlist"
      className="scroll-mt-24 pt-8 pb-16 sm:pt-12 sm:pb-24 bg-white relative overflow-hidden"
    >
      {/* Desktop Clean Architectural Double-Framed Card */}
      <div className="hidden md:block max-w-5xl mx-auto px-6">
        <div className="p-[6px] rounded-[36px] bg-gradient-to-br from-emerald-100/75 via-white to-emerald-100/65 shadow-[0_22px_58px_-14px_rgba(22,163,74,0.14),0_8px_24px_rgba(15,23,42,0.04)] border border-emerald-200/70">
          <div className="rounded-[30px] bg-gradient-to-br from-[#f3fbf6] via-[#f9fdfb] to-[#edf8f1] border border-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] px-10 lg:px-14 pt-10 pb-0 overflow-hidden flex items-center justify-between gap-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg pb-10 text-left"
          >
            <h2 className="text-4xl lg:text-[42px] font-black text-[#0f172a] tracking-[-0.03em] leading-[1.08] mb-3">
              Download the app now!
            </h2>

            <p className="text-[15.5px] text-slate-600 font-medium leading-relaxed mb-6">
              Quick{" "}
              <strong className="font-extrabold text-slate-900">straight-to-seat delivery</strong>{" "}
              &amp;{" "}
              <strong className="font-extrabold text-slate-900">live PNR</strong>.
            </p>

            <form onSubmit={onSubmit} className="flex items-center gap-2.5 max-w-md">
              <SmartContactInput
                id="waitlist-input-desktop"
                value={waitlistEmail}
                onChange={setWaitlistEmail}
                required
                disabled={isSubmitting}
                placeholder="Enter mobile or email"
                variant="card"
                className="flex-1"
              />
              <OpenAppPillButton
                type="submit"
                disabled={isSubmitting}
                isLoading={isSubmitting}
                loadingLabel="Saving..."
                label="Notify Me"
                size="md"
                surface="light"
                className="shrink-0"
              />
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="self-end shrink-0 pt-2"
          >
            <AppleIPhoneShowcase onClick={onOpenApp} />
          </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile Classic Order: Phone Preview on Top -> Headline -> Smart Email/Mobile Form Below */}
      <div className="md:hidden px-4">
        <div className="p-[5px] rounded-[30px] bg-gradient-to-br from-emerald-100/80 via-white to-emerald-100/70 border border-emerald-200/75 shadow-[0_14px_34px_rgba(22,163,74,0.1)]">
          <div className="rounded-[25px] bg-gradient-to-br from-[#f3fbf6] via-[#f9fdfb] to-[#edf8f1] border border-white/95 pt-6 pb-6 px-4 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <div className="mb-5 overflow-hidden flex justify-center relative">
              <AppleIPhoneShowcase compact onClick={onOpenApp} />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#f6fcf8] to-transparent"
              />
            </div>

            <h2 className="text-[26px] font-black text-slate-900 tracking-tight leading-tight mb-2">
              Download the app now!
            </h2>

            <p className="text-[13.5px] text-slate-600 font-medium leading-relaxed max-w-[270px] mx-auto mb-5">
              Quick{" "}
              <strong className="font-extrabold text-slate-900">straight-to-seat delivery</strong>{" "}
              &amp;{" "}
              <strong className="font-extrabold text-slate-900">live PNR</strong>.
            </p>

            <form onSubmit={onSubmit} className="flex flex-col gap-2 max-w-[300px] mx-auto">
              <SmartContactInput
                id="waitlist-input-mobile"
                value={waitlistEmail}
                onChange={setWaitlistEmail}
                required
                disabled={isSubmitting}
                placeholder="Enter mobile or email"
                variant="card"
              />
              <OpenAppPillButton
                type="submit"
                disabled={isSubmitting}
                isLoading={isSubmitting}
                loadingLabel="Saving..."
                label="Notify Me"
                fullWidth
                size="md"
                surface="light"
              />
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
