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
  Layers,
  Mail,
  MapPin,
  Megaphone,
  Package,
  ShieldCheck,
  Train,
  User,
} from "lucide-react";

const PARTNERSHIP_OPTIONS = [
  {
    value: "List Brand / Sell Products",
    label: "List & Sell Products",
    subtitle: "Onboard SKUs for train passenger delivery",
    icon: Package,
  },
  {
    value: "App Sponsorship & Ads",
    label: "App Sponsorship & Ads",
    subtitle: "Run sponsored placements inside RailQuick App",
    icon: Megaphone,
  },
  {
    value: "Both (List Products + App Ads)",
    label: "Both (List + App Ads)",
    subtitle: "Sell products on trains + in-app ads",
    icon: Layers,
  },
] as const;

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
  "Lifestyle / Consumer Brand",
] as const;

const AD_FORMAT_CHIPS = [
  "Homepage Featured Banner",
  "Category Spotlight",
  "PNR & Live Train Card",
  "Order Tracker Screen",
  "Sampling / Combo Inserts",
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

const SPONSORSHIP_PLAN_CHIPS = [
  "Ready to launch immediately",
  "Monthly App Sponsorship",
  "Peak Season / Route Takeover",
  "Sampling + In-App Ads",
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
    partnershipType: string;
  } | null>(null);

  const [partnershipType, setPartnershipType] = useState<string>("List Brand / Sell Products");
  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [designation, setDesignation] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);
  const [selectedAdFormats, setSelectedAdFormats] = useState<string[]>([]);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [selectedStations, setSelectedStations] = useState<string[]>(["ANVT (Live Now)"]);
  const [monthlyCapacity, setMonthlyCapacity] = useState("Ready to start immediately");
  const [gstin, setGstin] = useState("");
  const [notes, setNotes] = useState("");

  const wantsListing = partnershipType !== "App Sponsorship & Ads";
  const wantsSponsorship = partnershipType !== "List Brand / Sell Products";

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
        setStepError(
          wantsSponsorship && !wantsListing
            ? "Please select at least one brand industry or category."
            : "Please select at least one product category."
        );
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
          partnershipType,
          brandName: brandName.trim(),
          contactName: contactName.trim(),
          designation: designation.trim(),
          phone,
          whatsapp: whatsapp.length === 10 ? whatsapp : phone,
          email: email.trim(),
          city: city.trim(),
          websiteUrl: websiteUrl.trim(),
          categories: selectedCategories.join(", "),
          packFormats: wantsListing ? selectedPacks.join(", ") : "",
          adFormats: wantsSponsorship ? selectedAdFormats.join(", ") : "",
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
          partnershipType,
        });
        setShowSuccess(true);
        setPartnershipType("List Brand / Sell Products");
        setBrandName("");
        setContactName("");
        setDesignation("");
        setPhone("");
        setWhatsapp("");
        setEmail("");
        setCity("");
        setSelectedCategories([]);
        setSelectedPacks([]);
        setSelectedAdFormats([]);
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
            Sell your products to train passengers OR run high-impact sponsorships and ads inside the RailQuick App across Indian Railways.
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
                    <Megaphone className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">List Products &amp; Run App Ads</p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Sell single-serve or MRP packs for passenger delivery, OR sponsor banners, PNR screens, and spotlights inside the RailQuick App.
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
                      ? "How do you want to partner?"
                      : step === 2
                      ? "Where should we call & email?"
                      : step === 3
                      ? wantsSponsorship && !wantsListing
                        ? "Sponsorship & ad preferences"
                        : wantsSponsorship
                        ? "Products & app ad preferences"
                        : "What products do you offer?"
                      : "Rollout & final details"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                    {step === 1
                      ? "Choose product listing, RailQuick App sponsorship / ads, or both."
                      : step === 2
                      ? "So our team can call and send onboarding details."
                      : step === 3
                      ? wantsSponsorship && !wantsListing
                        ? "Select your category and where you'd like to advertise in our app."
                        : "Pick categories, pack formats, or sponsorship options for your brand."
                      : `${brandName || "Your Brand"} · ${partnershipType}`}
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
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                          Partnership Goal *
                        </label>
                        <div className="grid sm:grid-cols-3 gap-2.5">
                          {PARTNERSHIP_OPTIONS.map((opt) => {
                            const Icon = opt.icon;
                            const active = partnershipType === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setPartnershipType(opt.value);
                                  if (opt.value === "App Sponsorship & Ads") {
                                    setMonthlyCapacity("Ready to launch immediately");
                                  } else {
                                    setMonthlyCapacity("Ready to start immediately");
                                  }
                                  if (stepError) setStepError(null);
                                }}
                                className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                                  active
                                    ? "bg-emerald-50/80 border-[#16a34a] ring-1 ring-[#16a34a] shadow-2xs"
                                    : "bg-slate-50/70 border-slate-200 hover:border-emerald-300 hover:bg-white"
                                }`}
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <span
                                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                      active
                                        ? "bg-[#16a34a] text-white"
                                        : "bg-white border border-slate-200 text-slate-600"
                                    }`}
                                  >
                                    <Icon className="w-3.5 h-3.5" />
                                  </span>
                                  <span className="text-xs font-black text-slate-900 leading-tight">
                                    {opt.label}
                                  </span>
                                </div>
                                <p className="text-[11px] font-medium text-slate-600 leading-snug">
                                  {opt.subtitle}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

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
                          {wantsSponsorship && !wantsListing
                            ? "Brand Industry / Category * (Select one or more)"
                            : "Product Categories * (Select one or more)"}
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

                      {wantsListing && (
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
                      )}

                      {wantsSponsorship && (
                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                            App Ad &amp; Sponsorship Placements
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {AD_FORMAT_CHIPS.map((slot) => {
                              const active = selectedAdFormats.includes(slot);
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => toggleItem(selectedAdFormats, setSelectedAdFormats, slot)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                    active
                                      ? "bg-slate-900 text-white border-slate-900"
                                      : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"
                                  }`}
                                >
                                  {slot}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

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
                          {wantsSponsorship && !wantsListing ? "Campaign Timeline & Plan" : "Supply Readiness"}
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {(wantsSponsorship && !wantsListing ? SPONSORSHIP_PLAN_CHIPS : CAPACITY_CHIPS).map((cap) => {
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
                          {wantsSponsorship && !wantsListing
                            ? "Campaign Goals / Ad Brief (Optional)"
                            : wantsSponsorship
                            ? "Key Products & Sponsorship Goals (Optional)"
                            : "Key Products / MRP Range (Optional)"}
                        </label>
                        <Textarea
                          rows={3}
                          placeholder={
                            wantsSponsorship && !wantsListing
                              ? "Share target audience, campaign dates, preferred app screens, or sponsorship goals..."
                              : wantsSponsorship
                              ? "List hero SKUs, MRP price points (e.g. ₹20–₹199), plus app ad / sponsorship goals..."
                              : "List your hero SKUs, MRP price points (e.g. ₹20–₹199), or any note for our team..."
                          }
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
        title="Partner Request Received!"
        badge={submittedInfo?.partnerId || "Onboarded"}
        message={
          submittedInfo?.partnershipType === "App Sponsorship & Ads"
            ? `Thanks for registering ${submittedInfo?.brandName || "your brand"} for RailQuick App Sponsorship & Ads. Our partnerships team will call you shortly.`
            : submittedInfo?.partnershipType === "Both (List Products + App Ads)"
            ? `Thanks for registering ${submittedInfo?.brandName || "your brand"} to list products & run app ads on RailQuick. Our team will call you shortly.`
            : `Thanks for registering ${submittedInfo?.brandName || "your brand"}. Our team will call you shortly to onboard your SKUs.`
        }
        highlightDetail={submittedInfo?.phone ? `Callback to: ${submittedInfo.phone}` : undefined}
        actionLabel="Done"
      />
    </div>
  );
}
