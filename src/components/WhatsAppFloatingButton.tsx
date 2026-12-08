"use client";

import React from "react";

export const RAILQUICK_WHATSAPP_URL =
  "https://whatsapp.com/channel/0029VbEAoWw2975E8J4YzC0Y";

export default function WhatsAppFloatingButton() {
  return (
    <a
      href={RAILQUICK_WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Join RailQuick WhatsApp Channel"
      title="Join RailQuick WhatsApp Channel"
      className="group fixed bottom-[70px] right-4 md:bottom-7 md:right-7 z-[95] flex items-center justify-center rounded-full bg-[#1eb948]/22 p-[6px] sm:p-[7px] shadow-[0_8px_28px_rgba(30,185,72,0.28)] backdrop-blur-[2px] hover:bg-[#1eb948]/32 transition-all duration-200 hover:scale-105 active:scale-95"
    >
      <span className="relative flex items-center justify-center w-[48px] h-[48px] sm:w-[54px] sm:h-[54px] rounded-full bg-gradient-to-br from-[#25d366] via-[#1eb948] to-[#129b38] shadow-[0_8px_22px_rgba(22,163,74,0.45)] ring-1 ring-white/40 overflow-hidden">
        {/* Subtle inner shine matching floating green badge reference */}
        <span
          aria-hidden="true"
          className="absolute -bottom-3 -right-3 w-8 h-8 rounded-full bg-black/10 pointer-events-none"
        />
        <svg
          viewBox="0 0 32 32"
          className="relative z-10 w-[26px] h-[26px] sm:w-[29px] sm:h-[29px] fill-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
          aria-hidden="true"
        >
          <path d="M16.004 3.2c-7.058 0-12.8 5.741-12.8 12.8 0 2.256.59 4.46 1.71 6.404L3.09 29.06l6.831-1.792a12.74 12.74 0 0 0 6.083 1.546h.005c7.057 0 12.8-5.742 12.8-12.801 0-3.42-1.331-6.635-3.749-9.053a12.718 12.718 0 0 0-9.056-3.76zm0 23.457h-.004a10.61 10.61 0 0 1-5.41-1.482l-.388-.23-4.054 1.063 1.082-3.952-.253-.402a10.586 10.586 0 0 1-1.624-5.654c0-5.875 4.78-10.656 10.659-10.656 2.847 0 5.522 1.109 7.534 3.122a10.586 10.586 0 0 1 3.118 7.535c0 5.876-4.781 10.656-10.66 10.656zm5.847-7.981c-.32-.16-1.895-.935-2.189-1.042-.293-.107-.507-.16-.72.16-.214.32-.828 1.042-1.015 1.255-.187.214-.374.24-.694.08-.32-.16-1.352-.498-2.576-1.59-.953-.85-1.596-1.9-1.783-2.22-.187-.32-.02-.493.14-.653.144-.144.32-.374.48-.561.16-.187.213-.32.32-.534.107-.213.053-.4-.027-.56-.08-.16-.72-1.735-.987-2.376-.26-.624-.524-.539-.72-.549a12.3 12.3 0 0 0-.614-.011c-.213 0-.56.08-.854.4s-1.121 1.095-1.121 2.67c0 1.575 1.148 3.097 1.308 3.311.16.214 2.259 3.449 5.473 4.837.765.33 1.361.527 1.827.675.768.244 1.467.209 2.02.127.616-.092 1.895-.775 2.162-1.523.267-.748.267-1.389.187-1.523-.08-.133-.294-.213-.614-.373z" />
        </svg>
      </span>
    </a>
  );
}
