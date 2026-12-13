"use client";

import React from "react";
import { Mail } from "lucide-react";

interface SmartContactInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  variant?: "modal" | "card" | "compact";
  className?: string;
}

/**
 * Zomato-style unified Email / Mobile input:
 * - Default empty or text containing letters/@ renders Email mode.
 * - As soon as numeric digits are entered, automatically slides in the Indian Tricolor Flag + "+91" prefix
 *   and enforces a strict 10-digit Indian mobile number cap.
 */
export default function SmartContactInput({
  id,
  value,
  onChange,
  disabled = false,
  required = false,
  placeholder = "name@example.com or mobile",
  variant = "modal",
  className = "",
}: SmartContactInputProps) {
  const isMobileMode = value.length > 0 && /^\d+$/.test(value);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    if (!raw) {
      onChange("");
      return;
    }

    // Paste or start with +91 / purely numeric input triggers strict 10-digit Indian mobile mode
    const trimmed = raw.trim();
    const looksLikeIndianPrefixPaste = /^\+91[\s\d-]*$/.test(trimmed);
    const allNumericChars = /^[\d\s()-]+$/.test(trimmed) && /\d/.test(trimmed);

    if (isMobileMode || looksLikeIndianPrefixPaste || allNumericChars) {
      let digits = raw.replace(/\D/g, "");
      if (digits.length > 10 && digits.startsWith("91")) {
        digits = digits.slice(2);
      }
      onChange(digits.slice(0, 10));
      return;
    }

    onChange(raw);
  };

  const heightCls =
    variant === "modal"
      ? "h-13 rounded-2xl text-base font-semibold bg-slate-50/70"
      : "h-11 rounded-xl text-sm font-medium bg-white";

  return (
    <div className={`relative flex items-center ${className}`}>
      {isMobileMode ? (
        <div
          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-1.5 pr-2.5 border-r border-slate-200/90 select-none pointer-events-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 16"
            className="w-5 h-3.5 rounded-[2px] border border-slate-200/80 shrink-0 shadow-2xs"
          >
            <rect width="24" height="5.33" y="0" fill="#FF9933" />
            <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
            <rect width="24" height="5.33" y="10.67" fill="#138808" />
            <circle cx="12" cy="8" r="1.85" fill="none" stroke="#000080" strokeWidth="0.7" />
            <circle cx="12" cy="8" r="0.45" fill="#000080" />
          </svg>
          <span className="text-xs sm:text-[13px] font-black text-slate-900 tracking-tight">
            +91
          </span>
        </div>
      ) : (
        <Mail
          className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none ${
            variant === "modal" ? "w-5 h-5" : "w-4 h-4"
          }`}
        />
      )}

      <input
        id={id}
        type="text"
        inputMode={isMobileMode ? "tel" : "email"}
        maxLength={isMobileMode ? 10 : 254}
        required={required}
        disabled={disabled}
        value={value}
        onChange={handleInputChange}
        placeholder={isMobileMode ? "98765 43210" : placeholder}
        className={`w-full ${heightCls} border border-slate-200 text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all shadow-2xs ${
          isMobileMode ? "pl-[76px] pr-4 tracking-wide font-mono" : variant === "modal" ? "pl-12 pr-4" : "pl-10 pr-4"
        }`}
      />
    </div>
  );
}
