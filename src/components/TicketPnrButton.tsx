"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Train } from "lucide-react";

interface TicketPnrButtonProps {
  onClick?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "amber" | "lite" | "emerald" | "navy";
  showLiveDot?: boolean;
  showNewBadge?: boolean;
  label?: string;
}

export default function TicketPnrButton({
  onClick,
  className = "",
  size = "md",
  variant = "amber",
  showLiveDot = true,
  showNewBadge = false,
  label = "Check PNR",
}: TicketPnrButtonProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onClick) {
      onClick();
    } else {
      router.push("/pnr");
    }
  };

  // Light, authentic railway ticket design
  const themeStyles = {
    amber: {
      bg: "bg-gradient-to-b from-[#fbf6ea] to-[#f3ead6] group-hover:from-[#faf1de] group-hover:to-[#ede0c4] text-slate-900",
      outerRing: "bg-[#dec27c]/75",
      shadow: "shadow-[0_4px_14px_rgba(16,185,129,0.22)] hover:shadow-[0_6px_18px_rgba(16,185,129,0.32)]",
      stubBg: "bg-gradient-to-b from-[#f1dca5] to-[#e4c67e] text-[#5c4014]",
      dashed: "border-[#d4b46a]",
      badgeBg: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
      barcode: "text-[#6b4c1b]/80",
      pulse: "bg-emerald-500",
    },
    lite: {
      bg: "bg-white group-hover:bg-slate-50 text-slate-800",
      outerRing: "bg-slate-200",
      shadow: "shadow-xs hover:shadow-md shadow-emerald-500/15",
      stubBg: "bg-slate-100 text-slate-700",
      dashed: "border-slate-200",
      badgeBg: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      barcode: "text-slate-400",
      pulse: "bg-emerald-500",
    },
    emerald: {
      bg: "bg-emerald-50/95 group-hover:bg-emerald-100/90 text-emerald-950",
      outerRing: "bg-emerald-300/80",
      shadow: "shadow-xs hover:shadow-md shadow-emerald-500/20",
      stubBg: "bg-emerald-100/80 text-emerald-800",
      dashed: "border-emerald-300/60",
      badgeBg: "bg-emerald-100 text-emerald-800 border border-emerald-300/60",
      barcode: "text-emerald-800/50",
      pulse: "bg-emerald-600",
    },
    navy: {
      bg: "bg-slate-900 group-hover:bg-slate-800 text-white",
      outerRing: "bg-amber-400/50",
      shadow: "shadow-md shadow-emerald-500/25",
      stubBg: "bg-white/10 text-amber-300",
      dashed: "border-amber-400/30",
      badgeBg: "bg-amber-400/20 text-amber-300",
      barcode: "text-amber-400/70",
      pulse: "bg-emerald-400",
    },
  }[variant] || {
    bg: "bg-gradient-to-r from-amber-50 via-white to-orange-50 text-slate-900",
    outerRing: "bg-amber-300",
    shadow: "shadow-xs",
    stubBg: "bg-amber-100/60 text-amber-800",
    dashed: "border-amber-300",
    badgeBg: "bg-emerald-50 text-emerald-700",
    barcode: "text-amber-800/60",
    pulse: "bg-emerald-500",
  };

  // Size variations
  const isSm = size === "sm";
  const isLg = size === "lg";

  return (
    <div className="relative inline-block">
      {/* Floating NEW Pill Badge */}
      {showNewBadge && (
        <span className="absolute -top-1.5 right-1.5 z-30 inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-[8px] font-black uppercase tracking-wider text-white shadow-xs border border-white pointer-events-none animate-pulse">
          <span className="w-1 h-1 rounded-full bg-white" />
          NEW
        </span>
      )}

      <button
        onClick={handleClick}
        type="button"
        className={`relative group inline-flex items-center select-none overflow-hidden p-[2px] transition-all duration-300 active:scale-95 hover:-translate-y-0.5 cursor-pointer ${
          isSm
            ? "h-9 rounded-xl text-xs"
            : isLg
            ? "h-12 rounded-2xl text-base"
            : "h-10 sm:h-11 rounded-2xl text-sm"
        } ${themeStyles.outerRing} ${themeStyles.shadow} ${className}`}
        title="Track Indian Railways Live PNR Status"
        aria-label="Check PNR Status"
      >
        {/* Orbiting Green Light Beam Around Button Border */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 w-[260%] aspect-square -translate-x-1/2 -translate-y-1/2 animate-[spin_2.4s_linear_infinite]"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg 275deg, #059669 305deg, #10b981 335deg, #6ee7b7 355deg, transparent 360deg)",
          }}
        />

        {/* Inner Ticket Face */}
        <div
          className={`relative z-10 flex items-center h-full w-full overflow-hidden ${
            isSm ? "rounded-[10px]" : "rounded-[14px]"
          } ${themeStyles.bg}`}
        >
          {/* Authentic Train Ticket Notch Cutouts */}
          <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-slate-50 border-r border-amber-300/40 rounded-full shadow-inner pointer-events-none z-20" />
          <span className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-slate-50 border-l border-amber-300/40 rounded-full shadow-inner pointer-events-none z-20" />

          {/* Ticket Left Stub (Train Icon + Mini Barcode) */}
          <div
            className={`flex items-center justify-center shrink-0 border-r border-dashed ${themeStyles.dashed} ${themeStyles.stubBg} ${
              isSm ? "px-2.5 h-full" : "px-3.5 h-full"
            }`}
          >
            <div className="flex flex-col items-center justify-center gap-0.5">
              <Train className={isSm ? "w-3.5 h-3.5" : isLg ? "w-5 h-5" : "w-4 h-4"} />
              {/* Stylized tiny ticket perforation barcode */}
              <span
                className={`font-mono text-[7px] tracking-tighter leading-none select-none font-black ${themeStyles.barcode}`}
              >
                ||||
              </span>
            </div>
          </div>

          {/* Ticket Body: Label */}
          <div className={`flex items-center gap-1.5 ${isSm ? "px-3" : "px-4"}`}>
            {showLiveDot && (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            )}
            <span className="font-black tracking-tight whitespace-nowrap">
              {label}
            </span>
          </div>

          {/* Glossy ticket foil sheen on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
        </div>
      </button>
    </div>
  );
}
