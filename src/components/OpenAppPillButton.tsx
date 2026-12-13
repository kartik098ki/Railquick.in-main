"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Loader2, Send, Ticket, Train, Zap } from "lucide-react";

interface OpenAppPillButtonProps {
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  isLoading?: boolean;
  loadingLabel?: string;
  label?: string;
  icon?: "zap" | "train" | "ticket" | "arrow" | "send" | "check";
  clicked?: boolean;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  surface?: "dark" | "light";
  className?: string;
}

/** Static-anchored tactile keycap CTA with crisp emerald icon badge, rich bevel, and press depression. */
export default function OpenAppPillButton({
  onClick,
  type = "button",
  disabled = false,
  isLoading = false,
  loadingLabel = "Checking...",
  label = "Open App",
  icon = "zap",
  clicked = false,
  size = "lg",
  fullWidth = false,
  surface = "dark",
  className = "",
}: OpenAppPillButtonProps) {
  const isSmall = size === "sm";
  const isCompact = size === "md";

  const iconDims = isSmall ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-4 h-4";

  const IconEl =
    isLoading ? (
      <Loader2 className={`${iconDims} animate-spin text-white stroke-[2.4]`} />
    ) : icon === "train" ? (
      <Train className={`${iconDims} text-white stroke-[2.2]`} />
    ) : icon === "ticket" ? (
      <Ticket className={`${iconDims} text-white stroke-[2.2]`} />
    ) : icon === "arrow" ? (
      <ArrowRight className={`${iconDims} text-white stroke-[2.5] group-hover:translate-x-0.5 transition-transform`} />
    ) : icon === "send" ? (
      <Send className={`${iconDims} text-white stroke-[2.3]`} />
    ) : icon === "check" ? (
      <Check className={`${iconDims} text-white stroke-[2.8]`} />
    ) : (
      <Zap className={`${iconDims} fill-white stroke-[2.2]`} />
    );

  const shadowCls =
    surface === "light"
      ? "shadow-[0_10px_22px_rgba(22,163,74,0.14),0_2px_0_rgba(21,128,61,0.12),inset_0_2px_0_rgba(255,255,255,1)] active:shadow-[0_4px_10px_rgba(22,163,74,0.14)]"
      : "shadow-[0_14px_30px_rgba(0,0,0,0.22),0_2px_0_rgba(21,128,61,0.16),inset_0_2px_0_rgba(255,255,255,1)] active:shadow-[0_4px_10px_rgba(0,0,0,0.18)]";

  return (
    <motion.button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      animate={clicked ? { y: 4, scale: 0.97 } : { y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 30 }}
      whileHover={disabled || isLoading ? undefined : { y: -1 }}
      whileTap={disabled || isLoading ? undefined : { y: 4, scale: 0.97 }}
      className={`group relative inline-flex items-center justify-center ${
        fullWidth ? "w-full" : ""
      } rounded-[15px] sm:rounded-[18px] bg-gradient-to-b from-white via-white to-[#f1fdf5] hover:to-[#e5faed] disabled:opacity-60 disabled:cursor-not-allowed text-[#09120c] font-black tracking-[-0.02em] border border-emerald-300/80 border-b-[5px] sm:border-b-[6px] border-b-[#15803d] ${shadowCls} active:border-b-[1px] transition-[background,border-bottom-width,box-shadow] duration-75 cursor-pointer select-none ${
        isSmall
          ? "h-[40px] sm:h-[46px] pl-1.5 sm:pl-2 pr-3.5 sm:pr-4.5 gap-1.5 sm:gap-2 text-[12.5px] sm:text-[14px]"
          : isCompact
          ? "h-[48px] sm:h-[50px] pl-2 pr-5 gap-2.5 text-[14px] sm:text-[15px]"
          : "h-[50px] sm:h-[54px] pl-2.5 pr-5.5 sm:pr-6 gap-2.5 text-[15px] sm:text-[16px]"
      } ${className}`}
    >
      <span
        className={`relative z-10 rounded-[10px] sm:rounded-[12px] bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_6px_rgba(22,163,74,0.28)] shrink-0 ${
          isSmall
            ? "w-6.5 h-6.5 sm:w-7.5 sm:h-7.5"
            : isCompact
            ? "w-7.5 h-7.5"
            : "w-8.5 h-8.5 sm:w-9 sm:h-9"
        }`}
      >
        {IconEl}
      </span>
      <span className="relative z-10 whitespace-nowrap font-black">
        {isLoading ? loadingLabel : label}
      </span>
    </motion.button>
  );
}
