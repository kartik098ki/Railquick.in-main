"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Smartphone } from "lucide-react";

interface DownloadAppSectionProps {
  waitlistEmail: string;
  setWaitlistEmail: (v: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onOpenApp: () => void;
}

function StoreBadgesRow({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 ${compact ? "justify-center" : "justify-start"}`}>
      {/* App Store — Apple First */}
      <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0f172a] text-white border border-slate-700/80 shadow-sm">
        <svg className="w-6 h-6 fill-white shrink-0" viewBox="0 0 24 24">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.08-.52 2.72-1.3z" />
        </svg>
        <div className="text-left leading-none">
          <span className="block text-[9px] font-semibold text-slate-300 uppercase tracking-wider">
            COMING SOON ON
          </span>
          <span className="block text-sm font-bold text-white mt-0.5">App Store</span>
        </div>
      </div>

      {/* Google Play */}
      <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0f172a] text-white border border-slate-700/80 shadow-sm">
        <svg className="w-6 h-6 shrink-0" viewBox="0 0 48 48" fill="none">
          <path d="M7.35 5.43C6.8 6.01 6.5 6.91 6.5 8.08V39.92C6.5 41.09 6.8 41.99 7.35 42.57L7.49 42.7L25.33 24.86V24.44L7.49 5.3L7.35 5.43Z" fill="#3BCCFF" />
          <path d="M31.27 30.8L25.33 24.86V24.14L31.28 18.2L31.41 18.28L38.45 22.28C40.46 23.42 40.46 25.29 38.45 26.44L31.41 30.44L31.27 30.8Z" fill="#FFCE00" />
          <path d="M31.41 30.44L25.33 24.36L7.35 42.34C8.01 43.04 9.11 43.13 10.35 42.43L31.41 30.44Z" fill="#F14336" />
          <path d="M31.41 18.28L10.35 6.29C9.11 5.59 8.01 5.68 7.35 6.38L25.33 24.36L31.41 18.28Z" fill="#00F076" />
        </svg>
        <div className="text-left leading-none">
          <span className="block text-[9px] font-semibold text-slate-300 uppercase tracking-wider">
            COMING SOON ON
          </span>
          <span className="block text-sm font-bold text-white mt-0.5">Google Play</span>
        </div>
      </div>
    </div>
  );
}

function AppleIPhoneComingSoon({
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
      aria-label="RailQuick iOS & Android App Coming Soon — Click to Try Web App Now"
      className={`group relative mx-auto block text-center select-none cursor-pointer ${
        compact ? "w-[228px] h-[276px]" : "w-[292px] lg:w-[314px] h-[368px]"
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
      <div className="w-full h-full rounded-t-[48px] p-[3px] pb-0 bg-gradient-to-b from-[#94a3b8] via-[#475569] to-[#1e293b] shadow-[0_26px_65px_rgba(15,23,42,0.20)]">
        {/* Inner Black OLED Glass Bezel matching Reference Image 3 */}
        <div className="w-full h-full rounded-t-[45px] border-[7px] border-b-0 border-[#09090b] bg-gradient-to-b from-[#f5fcf7] via-white to-[#f0fdf4] relative overflow-hidden flex flex-col justify-between">
          {/* Authentic Apple iOS Status Bar + Dynamic Island */}
          <div className="relative z-20 flex items-center justify-between px-5 pt-2.5 pb-1">
            <span className="text-[11px] font-bold tracking-tight text-slate-900">9:41</span>

            <div className="w-[82px] h-[22px] rounded-full bg-[#09090b] flex items-center justify-end pr-2 shadow-inner">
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

          {/* Centerpiece Exact Match to Reference Image 3: RailQuick Logo + COMING SOON + Try Web App Now */}
          <div className="relative z-10 px-5 flex-1 flex flex-col items-center justify-center">
            <img
              src="/images/logo-full.png"
              alt="RailQuick"
              className={`${compact ? "h-8" : "h-9 lg:h-10"} w-auto object-contain mb-4`}
            />

            <p
              className={`${
                compact ? "text-[26px]" : "text-[30px] lg:text-[32px]"
              } font-black tracking-tight text-[#0f172a] leading-[0.98]`}
            >
              COMING
              <span className="block text-[#16a34a] mt-0.5">SOON</span>
            </p>

            <p className="text-[10.5px] sm:text-[11px] font-semibold text-slate-500 mt-3 max-w-[195px] leading-snug">
              Native apps launching soon on{" "}
              <strong className="font-bold text-slate-700">iPhone &amp; Android</strong>
            </p>

            <span className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0f172a] group-hover:bg-[#16a34a] text-white text-[10.5px] font-extrabold tracking-tight shadow-md transition-colors">
              <span className="w-2 h-2 rounded-full bg-[#22c55e] group-hover:bg-white animate-pulse" />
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
    <section id="waitlist" className="scroll-mt-24 pt-14 pb-20 sm:pt-22 sm:pb-28 bg-white rounded-t-[28px] sm:rounded-t-[44px] relative overflow-hidden">
      {/* Desktop Layout: Exact Match to Reference Image 3 */}
      <div className="hidden md:block max-w-6xl mx-auto px-6">
        <div className="rounded-[34px] bg-[#f4f8f5] border border-emerald-200/75 shadow-[0_14px_44px_rgba(15,23,42,0.055)] px-10 lg:px-16 pt-12 pb-0 overflow-hidden flex items-center justify-between gap-10">
          <div className="max-w-lg pb-12 text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-emerald-200 text-[#15803d] text-[10.5px] font-black uppercase tracking-[0.14em] mb-4 shadow-2xs">
              <Smartphone className="w-3 h-3" /> Mobile App · Coming Soon
            </span>

            <h2 className="text-4xl lg:text-[42px] font-black text-[#0f172a] tracking-[-0.025em] leading-[1.08] mb-3">
              Download the app now!
            </h2>

            <p className="text-[15px] text-slate-600 font-medium leading-relaxed mb-7">
              Seamless{" "}
              <strong className="font-extrabold text-slate-900">coach-side train delivery</strong>{" "}
              &amp;{" "}
              <strong className="font-extrabold text-slate-900">live PNR seat sync</strong> — launching soon on iPhone and Android. Join early access below.
            </p>

            <StoreBadgesRow />

            <form onSubmit={onSubmit} className="mt-7 flex items-center gap-2.5 max-w-md">
              <Input
                type="text"
                placeholder="Enter mobile or email for early access"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                required
                className="flex-1 h-12 px-4 bg-white border border-slate-200 focus:border-[#16a34a] text-slate-900 placeholder:text-slate-400 rounded-xl text-sm shadow-2xs"
              />
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-12 px-6 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-xl font-extrabold text-sm shrink-0 shadow-sm cursor-pointer"
              >
                {isSubmitting ? "Saving..." : "Notify Me"}
              </Button>
            </form>
          </div>

          <div className="self-end shrink-0 pt-2">
            <AppleIPhoneComingSoon onClick={onOpenApp} />
          </div>
        </div>
      </div>

      {/* Mobile Layout: Exact Same iPhone COMING SOON Screen & Action Form */}
      <div className="md:hidden px-4">
        <div className="rounded-[28px] bg-[#f4f8f5] border border-emerald-200/75 pt-7 pb-8 px-5 text-center shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
          <div className="mb-6 border-b border-emerald-100/90 overflow-hidden">
            <AppleIPhoneComingSoon compact onClick={onOpenApp} />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-emerald-200 text-[#15803d] text-[10px] font-black uppercase tracking-[0.14em] mb-3 shadow-2xs">
            <Smartphone className="w-3 h-3" /> Mobile App · Coming Soon
          </span>

          <h2 className="text-[28px] font-black text-slate-900 tracking-tight leading-tight mb-2">
            Download the app now!
          </h2>

          <p className="text-[13px] text-slate-600 font-medium leading-relaxed max-w-[290px] mx-auto mb-5">
            Seamless{" "}
            <strong className="font-extrabold text-slate-900">coach-side train delivery</strong>{" "}
            &amp;{" "}
            <strong className="font-extrabold text-slate-900">live PNR seat sync</strong> — launching soon on iPhone &amp; Android.
          </p>

          <StoreBadgesRow compact />

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-2.5 max-w-xs mx-auto">
            <Input
              type="text"
              placeholder="Enter mobile or email for early access"
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              required
              className="h-11 px-4 bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl text-sm text-center"
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-xl font-extrabold text-sm cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Notify Me"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
