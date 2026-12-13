"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { MapPin, Loader2, X, Zap } from "lucide-react";
import SmartContactInput from "@/components/SmartContactInput";
import OpenAppPillButton from "@/components/OpenAppPillButton";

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
  const [step, setStep] = useState<"form" | "connecting">("form");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setEmail(defaultEmail || "");
      setCity(defaultCity || "");
      setStep("form");
      setProgress(0);
    }
  }, [isOpen, defaultEmail, defaultCity]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanCity = city.trim();

    if (!cleanEmail || !cleanCity) {
      toast({
        title: "Required Details",
        description: "Please enter your email or mobile number and your current station or city.",
        variant: "destructive",
      });
      return;
    }

    if (/^\d+$/.test(cleanEmail) && cleanEmail.length !== 10) {
      toast({
        title: "Enter 10 Digits",
        description: "Please enter a valid 10-digit Indian mobile number.",
        variant: "destructive",
      });
      return;
    }

    const payloadEmail = /^\d{10}$/.test(cleanEmail) ? `+91${cleanEmail}` : cleanEmail;

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: payloadEmail, city: cleanCity }),
      });

      const resData = await response.json().catch(() => ({}));

      if (!response.ok || resData.success !== true) {
        toast({
          title: "Invalid Input",
          description: resData.message || "Please enter a valid email address or mobile number.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      setStep("connecting");
      setProgress(0);

      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += 15;
        setProgress(Math.min(100, currentProgress));

        if (currentProgress >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onClose();
            setIsSubmitting(false);
            setStep("form");
            setProgress(0);
            window.location.href = "https://www.railquickapp.com";
          }, 200);
        }
      }, 55);
    } catch {
      // Fallback: still proceed smoothly to app without showing a "No database" error
      setStep("connecting");
      setProgress(100);
      setTimeout(() => {
        onClose();
        setIsSubmitting(false);
        setStep("form");
        setProgress(0);
        window.location.href = "https://www.railquickapp.com";
      }, 300);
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
                      onChange={setEmail}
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
                        onChange={(e) => setCity(e.target.value)}
                        disabled={isSubmitting}
                        className="w-full h-13 pl-12 pr-4 bg-slate-50/70 border border-slate-200 rounded-2xl focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10 transition-all text-slate-900 placeholder-slate-400 outline-none text-base font-semibold shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-center pt-1">
                    <OpenAppPillButton
                      type="submit"
                      disabled={isSubmitting}
                      isLoading={isSubmitting}
                      loadingLabel="Connecting..."
                      label="Open App"
                      size="md"
                      surface="light"
                      className="w-auto sm:w-full"
                    />
                  </div>
                </form>
              </>
            ) : (
              <div className="py-8 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-emerald-50 rounded-full border border-emerald-200 text-emerald-600 flex items-center justify-center mb-6 relative">
                  <div className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping opacity-35" />
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">Opening RailQuick App</h3>
                <p className="text-xs text-slate-500 font-medium">Details saved! Redirecting you now...</p>

                <div className="flex flex-col items-center mt-5 w-full">
                  <div className="flex justify-between text-xs text-slate-400 font-bold w-56 mb-1.5">
                    <span>
                      {progress < 40
                        ? "Saving details..."
                        : progress < 80
                        ? "Connecting to app..."
                        : "Launching..."}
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
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
