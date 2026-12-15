"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { MapPin, Loader2, X, Zap, ExternalLink, AlertCircle } from "lucide-react";
import SmartContactInput from "@/components/SmartContactInput";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import { parseEmailOrIndianPhone } from "@/lib/contactInput";

const RAILQUICK_APP_URL = "https://www.railquickapp.com";

interface OpenAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultEmail?: string;
  defaultCity?: string;
}

export default function OpenAppModal({
  isOpen,
  onClose,
  defaultEmail = "",
  defaultCity = "",
}: OpenAppModalProps) {
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "connecting">("form");
  const [progress, setProgress] = useState(0);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRedirectingRef = useRef(false);

  const clearTimers = () => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
  };

  const resetModalState = () => {
    clearTimers();
    setEmail("");
    setCity("");
    setIsSubmitting(false);
    setSubmitError(null);
    setStep("form");
    setProgress(0);
  };

  useEffect(() => {
    if (isOpen) {
      isRedirectingRef.current = false;
      clearTimers();
      setEmail(defaultEmail || "");
      setCity(defaultCity || "");
      setIsSubmitting(false);
      setSubmitError(null);
      setStep("form");
      setProgress(0);
    }
    return () => clearTimers();
  }, [isOpen, defaultEmail, defaultCity]);

  // Guarantee returning from railquickapp.com (bfcache Back button or external app return)
  // always lands cleanly on railquick.in with zero leftover "Opening RailQuick App" modal.
  useEffect(() => {
    const closeAfterRedirectReturn = () => {
      if (isRedirectingRef.current || isOpen || step === "connecting") {
        isRedirectingRef.current = false;
        resetModalState();
        onClose();
      }
    };

    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted || isRedirectingRef.current || step === "connecting") {
        closeAfterRedirectReturn();
      }
    };

    const handlePageHide = () => {
      if (isRedirectingRef.current || step === "connecting") {
        resetModalState();
        onClose();
      }
    };

    const handlePopState = () => {
      closeAfterRedirectReturn();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && isRedirectingRef.current) {
        closeAfterRedirectReturn();
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isOpen, step, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting && step === "form") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, step, onClose]);

  const navigateToRailQuickApp = () => {
    isRedirectingRef.current = true;
    resetModalState();
    onClose();

    const performRedirect = () => {
      try {
        if (window.top && window.top !== window.self) {
          window.top.location.href = RAILQUICK_APP_URL;
          return;
        }
      } catch {
        // Cross-origin frame — fall through to current window navigation
      }
      window.location.assign(RAILQUICK_APP_URL);
    };

    // Yield briefly so React flushes/unmounts the modal cleanly before bfcache snapshot
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        setTimeout(performRedirect, 30);
      });
    } else {
      setTimeout(performRedirect, 30);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const cleanEmail = email.trim();
    const cleanCity = city.trim();

    if (!cleanEmail || !cleanCity) {
      const msg = "Please enter your email or mobile number and your current station or city.";
      setSubmitError(msg);
      toast({
        title: "Required Details",
        description: msg,
        variant: "destructive",
      });
      return;
    }

    const parsed = parseEmailOrIndianPhone(cleanEmail);
    if (!parsed.isValid) {
      const msg = /^\d+$/.test(cleanEmail.replace(/\D/g, ""))
        ? "Please enter a valid 10-digit Indian mobile number."
        : "Please enter a valid email address or 10-digit mobile number.";
      setSubmitError(msg);
      toast({
        title: "Invalid Input",
        description: msg,
        variant: "destructive",
      });
      return;
    }

    const payloadEmail = parsed.isPhone ? `+91${parsed.tenDigitPhone}` : parsed.raw;

    setIsSubmitting(true);
    const controller = new AbortController();
    const fetchTimeout = setTimeout(() => controller.abort(), 9000);

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: payloadEmail, city: cleanCity }),
        signal: controller.signal,
      });

      const resData = await response.json().catch(() => ({}));

      if (!response.ok || resData.success !== true) {
        const serverMsg =
          resData.message ||
          resData.error ||
          "Could not save your details to Supabase. Please check your connection and try again.";
        setSubmitError(serverMsg);
        toast({
          title: response.status >= 500 ? "Database Error" : "Unable to Continue",
          description: serverMsg,
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      // Confirmed saved in Supabase -> animate cleanly and redirect directly to railquickapp.com
      clearTimers();
      setStep("connecting");
      setProgress(25);
      setIsSubmitting(false);

      let currentProgress = 25;
      progressTimerRef.current = setInterval(() => {
        currentProgress = Math.min(100, currentProgress + 25);
        setProgress(currentProgress);

        if (currentProgress >= 100) {
          clearTimers();
          redirectTimerRef.current = setTimeout(() => {
            navigateToRailQuickApp();
          }, 180);
        }
      }, 90);
    } catch (err: any) {
      const networkMsg =
        err?.name === "AbortError"
          ? "Request timed out while saving to Supabase. Please try again."
          : "Could not reach RailQuick servers to save your details. Please try again.";
      setSubmitError(networkMsg);
      toast({
        title: "Connection Error",
        description: networkMsg,
        variant: "destructive",
      });
      setIsSubmitting(false);
    } finally {
      clearTimeout(fetchTimeout);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isSubmitting) onClose();
            }}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-3xl p-6 pb-8 sm:p-8 shadow-2xl border border-emerald-100 z-10 overflow-y-auto max-h-[90vh]"
          >
            {/* Mobile Bottom Sheet Drag Indicator */}
            <div className="sm:hidden w-11 h-1.5 rounded-full bg-slate-300/90 mx-auto -mt-2 mb-4" />
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {step === "form" ? (
              <>
                <div className="text-center mb-5">
                  <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#f4fbf7] border border-emerald-200/90 shadow-2xs mx-auto mb-3.5">
                    <img
                      src="/images/logo-full.png"
                      alt="RailQuick"
                      className="h-7 w-auto object-contain"
                    />
                    <span className="w-6 h-6 rounded-full bg-[#16a34a] flex items-center justify-center shadow-2xs">
                      <Zap className="w-3.5 h-3.5 text-white fill-white" />
                    </span>
                  </div>
                  <h3 className="text-[25px] sm:text-[27px] font-black text-[#09090b] tracking-[-0.03em] leading-tight">
                    Open{" "}
                    <span className="text-[#16a34a] font-serif italic font-bold">
                      RailQuick
                    </span>{" "}
                    App
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-1.5 font-semibold whitespace-nowrap">
                    Enter your details to open RailQuick.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block pl-1">
                      Email Address or Mobile
                    </label>
                    <SmartContactInput
                      value={email}
                      onChange={(val) => {
                        setEmail(val);
                        if (submitError) setSubmitError(null);
                      }}
                      disabled={isSubmitting}
                      required
                      placeholder="name@example.com or 10-digit mobile"
                      variant="modal"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block pl-1">
                      Current Station / City
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Enter station or city"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          if (submitError) setSubmitError(null);
                        }}
                        disabled={isSubmitting}
                        className="w-full h-13 pl-12 pr-4 bg-slate-50/70 border border-slate-200 rounded-2xl focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-all text-slate-900 placeholder-slate-400 outline-none text-base font-semibold shadow-2xs"
                      />
                    </div>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="flex justify-center pt-1">
                    <OpenAppPillButton
                      type="submit"
                      disabled={isSubmitting}
                      isLoading={isSubmitting}
                      loadingLabel="Saving..."
                      label="Open App"
                      size="md"
                      surface="light"
                      className="w-auto sm:w-full"
                    />
                  </div>
                </form>
              </>
            ) : (
              <div className="py-6 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-emerald-50 rounded-full border border-emerald-200 text-emerald-600 flex items-center justify-center mb-5 relative">
                  <div className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping opacity-35" />
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-1.5">Opening RailQuick App</h3>
                <p className="text-xs text-slate-600 font-semibold">
                  Saved in RailQuick! Redirecting you to railquickapp.com...
                </p>

                <div className="flex flex-col items-center mt-5 w-full">
                  <div className="flex justify-between text-xs text-slate-400 font-bold w-56 mb-1.5">
                    <span>
                      {progress < 50
                        ? "Saved to database..."
                        : progress < 100
                        ? "Connecting to app..."
                        : "Launching app..."}
                    </span>
                    <span className="text-emerald-600 font-black">{progress}%</span>
                  </div>
                  <div className="w-56 bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200/50">
                    <motion.div
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.08 }}
                      className="bg-gradient-to-r from-emerald-600 via-green-500 to-teal-400 h-full rounded-full"
                    />
                  </div>
                </div>

                <a
                  href={RAILQUICK_APP_URL}
                  target="_top"
                  rel="noopener noreferrer"
                  onClick={() => {
                    isRedirectingRef.current = true;
                    setTimeout(() => {
                      resetModalState();
                      onClose();
                    }, 0);
                  }}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-extrabold tracking-tight shadow-md transition-colors"
                >
                  <span>Continue to RailQuick App</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
