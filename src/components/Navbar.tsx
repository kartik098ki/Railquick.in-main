"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import Logo from "@/components/Logo";
import TicketPnrButton from "@/components/TicketPnrButton";
import CheckPnrModal from "@/components/CheckPnrModal";

interface NavbarProps {
  onOpenPnrModal?: () => void;
  transparentHero?: boolean;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Cities", href: "/cities" },
  { label: "Live Train", href: "/check-train" },
  { label: "Contact Us", href: "/contact" },
];

export default function Navbar({ onOpenPnrModal, transparentHero = false }: NavbarProps) {
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [internalModalOpen, setInternalModalOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setHeaderScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleOpenPnr = () => {
    if (onOpenPnrModal) {
      onOpenPnrModal();
    } else {
      setInternalModalOpen(true);
    }
  };

  return (
    <>
      <CheckPnrModal
        isOpen={!onOpenPnrModal && internalModalOpen}
        onClose={() => setInternalModalOpen(false)}
      />

      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          transparentHero && !headerScrolled
            ? "bg-gradient-to-b from-black/45 via-black/15 to-transparent border-transparent shadow-none"
            : headerScrolled
            ? "bg-white/98 backdrop-blur-xl border-b border-emerald-100 shadow-sm"
            : "bg-white/96 backdrop-blur-xl border-b border-slate-100/80 shadow-[0_2px_18px_rgba(15,23,42,0.06)]"
        }`}
      >
        <div className="w-full px-4 md:px-[6%] lg:px-[8%] relative z-30">
          <div className="flex items-center justify-between h-16 sm:h-17 md:h-[74px]">
            {/* Crisp frosted white pill behind RailQuick logo on dark hero photography */}
            <div
              className={`shrink-0 relative z-30 transition-all duration-300 ${
                transparentHero && !headerScrolled
                  ? "bg-white/95 backdrop-blur-xl px-2.5 sm:px-3.5 py-1 rounded-full border border-white shadow-[0_6px_22px_rgba(0,0,0,0.22)]"
                  : ""
              }`}
            >
              <Logo className="h-7 sm:h-8.5 md:h-9.5 w-auto" />
            </div>

            {/* Desktop Nav */}
            <div
              className={`hidden md:flex items-center gap-1 p-1.5 rounded-full border transition-all duration-300 ${
                transparentHero && !headerScrolled
                  ? "bg-white/92 backdrop-blur-xl border-white/85 shadow-[0_6px_24px_rgba(0,0,0,0.18)]"
                  : "bg-slate-50/90 border-slate-200/70"
              }`}
            >
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative px-5 lg:px-6 py-1.5 rounded-full text-xs lg:text-sm font-bold transition-colors duration-200 flex items-center justify-center active:scale-[0.96] ${
                      isActive
                        ? "text-[#15803d]"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(22,163,74,0.14)] border border-emerald-200/80 z-0"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center">
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Check PNR Button */}
            <div className="hidden md:block shrink-0 relative z-30">
              <TicketPnrButton
                onClick={handleOpenPnr}
                size="md"
                variant="amber"
              />
            </div>

            {/* Mobile Check PNR Button */}
            <div className="md:hidden shrink-0 relative z-30">
              <TicketPnrButton
                onClick={handleOpenPnr}
                size="sm"
                variant="amber"
              />
            </div>
          </div>
        </div>

        {/* Mobile Nav Links */}
        <div className="flex px-3.5 pb-2 md:hidden w-full relative z-30">
          <div
            className={`w-full rounded-full p-1 border transition-all duration-300 ${
              transparentHero && !headerScrolled
                ? "bg-white/92 backdrop-blur-xl border-white/85 shadow-md"
                : "bg-slate-50 border-slate-200/75"
            }`}
          >
            <div className="flex items-center justify-between gap-1 w-full">
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative flex-1 px-2 py-1.5 rounded-full text-[11px] sm:text-xs whitespace-nowrap tracking-tight transition-colors duration-200 text-center flex items-center justify-center active:scale-[0.95] ${
                      isActive
                        ? "text-[#15803d] font-extrabold"
                        : "text-slate-600 hover:text-slate-900 font-bold"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-nav-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-2xs border border-emerald-200/80 z-0"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center">
                      <span>{item.label}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
