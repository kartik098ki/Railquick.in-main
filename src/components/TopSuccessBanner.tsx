"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";

interface TopSuccessBannerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  badge?: string;
  highlightDetail?: string;
  actionLabel?: string;
  autoHideMs?: number;
}

/**
 * Compact centered mini confirmation card on a whisper-light frosted tint
 * (zero heavy dark backdrop or oversized modal framing).
 */
export default function TopSuccessBanner({
  open,
  onClose,
  title,
  message,
  badge,
  highlightDetail,
  actionLabel = "Got It",
  autoHideMs = 8000,
}: TopSuccessBannerProps) {
  useEffect(() => {
    if (!open || !autoHideMs) return;
    const timer = setTimeout(onClose, autoHideMs);
    return () => clearTimeout(timer);
  }, [open, autoHideMs, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[260] flex items-center justify-center p-4 bg-white/45 backdrop-blur-xs"
        >
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ scale: 0.92, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[300px] sm:max-w-[324px] w-full bg-white rounded-3xl border border-emerald-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.14),0_2px_0_rgba(22,163,74,0.08)] p-5 text-center"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close popup"
              className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white flex items-center justify-center mx-auto mb-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_14px_rgba(22,163,74,0.22)]">
              <CheckCircle2 className="w-5.5 h-5.5 stroke-[2.6]" />
            </div>

            {badge && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#15803d] text-[10px] font-black uppercase tracking-wider mb-2">
                {badge}
              </span>
            )}

            <h4 className="text-lg font-black text-slate-900 tracking-tight leading-tight">
              {title}
            </h4>

            <p className="text-xs sm:text-[13px] text-slate-600 font-medium leading-relaxed mt-1.5 px-1">
              {message}
            </p>

            {highlightDetail && (
              <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-[#f4fbf7] border border-emerald-200/80 text-[11px] font-bold text-[#15803d] break-all">
                {highlightDetail}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full h-10 rounded-xl bg-gradient-to-b from-white via-white to-[#f1fdf5] hover:to-[#e5faed] text-[#09120c] font-black text-xs border border-emerald-300/90 border-b-[3px] border-b-[#15803d] active:border-b-[1px] active:translate-y-[1.5px] shadow-2xs transition-all cursor-pointer"
            >
              {actionLabel}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
