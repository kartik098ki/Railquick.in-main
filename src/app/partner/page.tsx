"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import TopSuccessBanner from "@/components/TopSuccessBanner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Building2,
  Globe,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  Train,
  User,
} from "lucide-react";

const ROLE_CHIPS = [
  "Founder / CEO",
  "Partnerships / BD",
  "Sales / Distribution",
  "Brand Marketing",
] as const;

const CATEGORY_CHIPS = [
  "Snacks & Munchies",
  "Drinks & Water",
  "Hygiene & Personal Care",
  "Chargers & Tech",
  "OTC Care & First-Aid",
  "Comfort & Sleep",
  "Baby Care",
  "City Specials / Sweets",
] as const;

const STATION_CHIPS = [
  "ANVT (Live Now)",
  "NDLS / NZM / DLI",
  "Delhi NCR All Stations",
  "Mumbai / West",
  "Pan-India Rollout",
] as const;

const PACK_CHIPS = [
  "Single-serve / Travel packs",
  "Standard Retail MRP packs",
  "Combos / Sampling kits",
] as const;

const CAPACITY_CHIPS = [
  "Ready to start immediately",
  "Sampling / Pilot first",
  "1,000+ units / month",
  "5,000+ units / month",
] as const;

function sanitizePhoneInput(val: string): string {
  let digits = val.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
}

export default function PartnerPage() {
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);
  const [showCheckPnrModal, setShowCheckPnrModal] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [slideDir, setSlideDir] = useState(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showSuccess, setShowSuccess] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    partnerId: string;
    brandName: string;
    phone: string;
  } | null>(null);

  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [designation, setDesignation] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [selectedStations, setSelectedStations] = useState<string[]>(["ANVT (Live Now)"]);
  const [monthlyCapacity, setMonthlyCapacity] = useState("Ready to start immediately");
  const [gstin, setGstin] = useState("");
  const [notes, setNotes] = useState("");

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setStepError(null);
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setStepError(null);
    setSlideDir(next >= step ? 1 : -1);
    setStep(next);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!brandName.trim()) {
        setStepError("Please enter your brand or company name.");
        return;
      }
      if (!contactName.trim()) {
        setStepError("Please enter your name.");
        return;
      }
      goToStep(2);
      return;
    }

    if (step === 2) {
      if (phone.length !== 10) {
        setStepError("Please enter a valid 10-digit Indian mobile number.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setStepError("Please enter a valid business email address.");
        return;
      }
      if (!city.trim()) {
        setStepError("Please enter your city / headquarters.");
        return;
      }
      goToStep(3);
      return;
    }

    if (step === 3) {
      if (selectedCategories.length === 0) {
        setStepError("Please select at least one product category.");
        return;
      }
      goToStep(4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStepError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: brandName.trim(),
          contactName: contactName.trim(),
          designation: designation.trim(),
          phone,
          whatsapp: whatsapp.length === 10 ? whatsapp : phone,
          email: email.trim(),
          city: city.trim(),
          websiteUrl: websiteUrl.trim(),
          categories: selectedCategories.join(", "),
          packFormats: selectedPacks.join(", "),
          targetStations: selectedStations.join(", ") || "ANVT (Live Now)",
          monthlyCapacity,
          gstin: gstin.trim(),
          notes: notes.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success === true) {
        setSubmittedInfo({
          partnerId: data.partner_id || "RQ-BRD",
          brandName: brandName.trim(),
          phone: `+91 ${phone}`,
        });
        setShowSuccess(true);
        setBrandName("");
        setContactName("");
        setDesignation("");
        setPhone("");
        setWhatsapp("");
        setEmail("");
        setCity("");
        setSelectedCategories([]);
        setSelectedPacks([]);
        setWebsiteUrl("");
        setSelectedStations(["ANVT (Live Now)"]);
        setMonthlyCapacity("Ready to start immediately");
        setGstin("");
        setNotes("");
        setStep(1);
      } else {
        const msg = data.message || "Could not submit brand details. Please try again.";
        setStepError(msg);
        toast({ title: "Submission Failed", description: msg, variant: "destructive" });
      }
    } catch {
      const msg = "Could not reach RailQuick servers. Please check your connection and try again.";
      setStepError(msg);
      toast({ title: "Network Error", description: msg, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-emerald-100 selection:text-slate-950">
      <OpenAppModal isOpen={showOpenAppModal} onClose={() => setShowOpenAppModal(false)} />
      <CheckPnrModal isOpen={showCheckPnrModal} onClose={() => setShowCheckPnrModal(false)} />

      <Navbar onOpenPnrModal={() => setShowCheckPnrModal(true)} />

      {/* Clean Hero Header */}
      <section className="pt-[134px] pb-9 sm:pt-[152px] sm:pb-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[640px] h-[640px] bg-gradient-to-br from-emerald-100/45 to-teal-100/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 rounded-full border border-emerald-200/80 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-xs font-black text-emerald-900 uppercase tracking-wider">
              Brand Onboarding Open
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Partner with <span className="text-[#16a34a]">RailQuick</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Put your brand inside running Indian Railways trains. Onboard your snacks, drinks, hygiene, wellness, comfort, or tech products — we deliver straight to passenger coach doors.
          </p>
        </div>
      </section>

      {/* Main Conversational Multi-Step Onboarding Form */}
      <section className="pt-8 sm:pt-12 pb-24 bg-gradient-to-b from-[#f3faf6] via-[#f8fbfa] to-white border-t border-emerald-200/80 rounded-t-[30px] sm:rounded-t-[44px] shadow-[0_-10px_30px_rgba(22,163,74,0.05)] relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Quick Highlights */}
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-2xs">
              <p className="text-xs font-black uppercase tracking-wider text-[#15803d]">
                Why Brands Join RailQuick
              </p>
              <div className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#15803d] flex items-center justify-center shrink-0">
                    <Train className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Direct Coach-Door Reach</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Live at Anand Vihar Terminal (ANVT) with 1.30L+ passengers on waitlist across major hubs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#15803d] flex items-center justify-center shrink-0">
                    <Package className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Fair Printed MRP + Trial</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Zero clutter — sell single-serve packs, full MRP essentials, or curated journey sampling combos.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#15803d] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Fast Onboarding Call</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Share your details in 4 quick steps — our partnerships team reviews every brand and calls you directly.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-400">
                Local Station Vendor?
              </p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Run a pharmacy, kiosk, or general store near a railway station? Use our vendor store onboarding page instead.
              </p>
              <Link
                href="/vendor"
                className="inline-block text-xs font-black text-emerald-300 hover:text-emerald-200 underline pt-1"
              >
                Go to Become a Vendor →
              </Link>
            </div>
          </div>

          {/* Right: Interactive 4-Step Brand Card */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="bg-white rounded-[2.2rem] border border-slate-200/90 shadow-[0_12px_40px_-10px_rgba(15,23,42,0.07)] p-6 sm:p-8 lg:p-10 relative overflow-hidden">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-[11px] font-black text-emerald-800 uppercase tracking-widest">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                  Brand Partnership Desk
                </span>
                <span className="text-[11px] font-black text-slate-500 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
                  Step {step} of 4
                </span>
              </div>

              {/* Clean thin progress track */}
              <div className="w-full h-1.5 bg-slate-100 rounded-full mb-5 overflow-hidden">
                <div
                  className="h-full bg-[#16a34a] rounded-full transition-all duration-300"
                  style={{ width: `${(step / 4) * 100}%` }}
                />
              </div>

              <div className="flex items-start justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {step === 1
                      ? "Tell us about your brand"
                      : step === 2
                      ? "Where should we call & email?"
                      : step === 3
                      ? "What products do you offer?"
                      : "Station rollout & final details"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                    {step === 1
                      ? "Start with your brand name and point of contact."
                      : step === 2
                      ? "So our team can call and send onboarding details."
                      : step === 3
                      ? "Pick categories your brand supplies for train travelers."
                      : `Brand: ${brandName || "Your Brand"}`}
                  </p>
                </div>

                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => goToStep((step - 1) as 1 | 2 | 3 | 4)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 shrink-0 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  if (step < 4) {
                    e.preventDefault();
                    handleNext();
                  } else {
                    handleSubmit(e);
                  }
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {step === 1 && (
                    <motion.div
                      key="partner-step-1"
                      initial={{ opacity: 0, x: slideDir > 0 ? 28 : -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -28 : 28 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          Brand / Company Name *
                        </label>
                        <div className="relative">
                          <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="text"
                            placeholder="e.g. Paper Boat, Bikaji, boAt, Minimalist"
                            value={brandName}
                            onChange={(e) => {
                              setBrandName(e.target.value);
                              if (stepError) setStepError(null);
                            }}
                            className="pl-10 h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          Contact Person Name *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="text"
                            placeholder="Your full name"
                            value={contactName}
                            onChange={(e) => {
                              setContactName(e.target.value);
                              if (stepError) setStepError(null);
                            }}
                            className="pl-10 h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          Your Role (Optional)
                        </label>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {ROLE_CHIPS.map((role) => {
                            const active = designation === role;
                            return (
                              <button
                                key={role}
                                type="button"
                                onClick={() => setDesignation(active ? "" : role)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                  active
                                    ? "bg-[#16a34a] text-white border-[#15803d]"
                                    : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"
                                }`}
                              >
                                {role}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>}

                      <div className="pt-1 flex justify-center sm:block">
                        <OpenAppPillButton
                          type="submit"
                          icon="arrow"
                          label="Continue"
                          size="md"
                          surface="light"
                          className="w-auto sm:w-full"
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="partner-step-2"
                      initial={{ opacity: 0, x: slideDir > 0 ? 28 : -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -28 : 28 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                            Mobile / Call Number *
                          </label>
                          <div className="relative flex items-center">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 pr-2 border-r border-slate-200 select-none pointer-events-none">
                              <svg viewBox="0 0 24 16" className="w-4.5 h-3 rounded-[2px] border border-slate-200 shrink-0">
                                <rect width="24" height="5.33" y="0" fill="#FF9933" />
                                <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
                                <rect width="24" height="5.33" y="10.67" fill="#138808" />
                              </svg>
                              <span className="text-xs font-black text-slate-900">+91</span>
                            </div>
                            <Input
                              type="tel"
                              inputMode="tel"
                              maxLength={14}
                              placeholder="98765 43210"
                              value={phone}
                              onChange={(e) => {
                                setPhone(sanitizePhoneInput(e.target.value));
                                if (stepError) setStepError(null);
                              }}
                              className="pl-[72px] h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                            WhatsApp (If different)
                          </label>
                          <Input
                            type="tel"
                            inputMode="tel"
                            maxLength={14}
                            placeholder="Same as call number"
                            value={whatsapp}
                            onChange={(e) => setWhatsapp(sanitizePhoneInput(e.target.value))}
                            className="h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          Work Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="email"
                            placeholder="partnerships@yourbrand.com"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (stepError) setStepError(null);
                            }}
                            className="pl-10 h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          City / HQ *
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="text"
                            placeholder="e.g. Delhi NCR, Mumbai, Bengaluru"
                            value={city}
                            onChange={(e) => {
                              setCity(e.target.value);
                              if (stepError) setStepError(null);
                            }}
                            className="pl-10 h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>}

                      <div className="pt-1 flex justify-center sm:block">
                        <OpenAppPillButton
                          type="submit"
                          icon="arrow"
                          label="Continue"
                          size="md"
                          surface="light"
                          className="w-auto sm:w-full"
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="partner-step-3"
                      initial={{ opacity: 0, x: slideDir > 0 ? 28 : -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -28 : 28 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                          Product Categories * (Select one or more)
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {CATEGORY_CHIPS.map((cat) => {
                            const active = selectedCategories.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                                className={`px-3 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                                  active
                                    ? "bg-[#16a34a] text-white border-[#15803d] shadow-xs"
                                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40"
                                }`}
                              >
                                {cat}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                          Pack Formats Available
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {PACK_CHIPS.map((pack) => {
                            const active = selectedPacks.includes(pack);
                            return (
                              <button
                                key={pack}
                                type="button"
                                onClick={() => toggleItem(selectedPacks, setSelectedPacks, pack)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                  active
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                                }`}
                              >
                                {pack}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          Brand Website / Social / Store Link (Optional)
                        </label>
                        <div className="relative">
                          <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="text"
                            placeholder="https://yourbrand.com or Instagram link"
                            value={websiteUrl}
                            onChange={(e) => setWebsiteUrl(e.target.value)}
                            className="pl-10 h-12 rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>}

                      <div className="pt-1 flex justify-center sm:block">
                        <OpenAppPillButton
                          type="submit"
                          icon="arrow"
                          label="Continue"
                          size="md"
                          surface="light"
                          className="w-auto sm:w-full"
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="partner-step-4"
                      initial={{ opacity: 0, x: slideDir > 0 ? 28 : -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -28 : 28 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                          Target Launch Stations
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {STATION_CHIPS.map((st) => {
                            const active = selectedStations.includes(st);
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => toggleItem(selectedStations, setSelectedStations, st)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                  active
                                    ? "bg-[#16a34a] text-white border-[#15803d]"
                                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400"
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                          Supply Readiness
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {CAPACITY_CHIPS.map((cap) => {
                            const active = monthlyCapacity === cap;
                            return (
                              <button
                                key={cap}
                                type="button"
                                onClick={() => setMonthlyCapacity(cap)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                  active
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                                }`}
                              >
                                {cap}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          GSTIN / FSSAI Number (Optional)
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter if ready (or share on onboarding call)"
                          value={gstin}
                          onChange={(e) => setGstin(e.target.value)}
                          className="h-11 rounded-xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                          Key Products / MRP Range (Optional)
                        </label>
                        <Textarea
                          rows={3}
                          placeholder="List your hero SKUs, MRP price points (e.g. ₹20–₹199), or any note for our team..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-4 py-3 text-sm font-semibold bg-slate-50/70 focus:bg-white border-slate-200 rounded-2xl resize-none"
                        />
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>}

                      <div className="pt-1 flex justify-center sm:block">
                        <OpenAppPillButton
                          type="submit"
                          disabled={isSubmitting}
                          isLoading={isSubmitting}
                          loadingLabel="Submitting..."
                          icon="send"
                          label="Submit Brand Details"
                          size="md"
                          surface="light"
                          className="w-auto sm:w-full"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <TopSuccessBanner
        open={showSuccess}
        onClose={() => setShowSuccess(false)}
        title="Brand Details Received!"
        badge={submittedInfo?.partnerId || "Onboarded"}
        message={`Thanks for registering ${submittedInfo?.brandName || "your brand"}. Our team will call you shortly to onboard your SKUs.`}
        highlightDetail={submittedInfo?.phone ? `Callback to: ${submittedInfo.phone}` : undefined}
        actionLabel="Done"
      />
    </div>
  );
}
