"use client";

import { useEffect, useRef, useState } from "react";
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
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Megaphone,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Train,
  User,
} from "lucide-react";

const PARTNERSHIP_OPTIONS = [
  {
    value: "List Brand / Sell Products",
    label: "List Brand",
    subtitle: "Sell at berths",
    icon: Package,
  },
  {
    value: "App Sponsorship & Ads",
    label: "App Ads",
    subtitle: "Sponsor in-app",
    icon: Megaphone,
  },
  {
    value: "Both (List Products + App Ads)",
    label: "Both",
    subtitle: "Sell + Ads",
    icon: Layers,
  },
] as const;

const ROLE_CHIPS = [
  "Founder / CEO",
  "Partnerships / BD",
  "Sales / Distribution",
  "Brand Marketing",
] as const;

const POPULAR_CITY_CHIPS = [
  "Delhi NCR",
  "Mumbai",
  "Bengaluru",
  "Jaipur",
  "Lucknow",
  "Ahmedabad",
  "Hyderabad",
] as const;

const CATEGORY_CHIPS = [
  "Snacks & Munchies",
  "Water & Beverages",
  "Tea, Coffee & Cafe",
  "Ready-to-Eat / Breakfast",
  "Personal Hygiene & Wipes",
  "OTC Meds & First-Aid",
  "Chargers, Cables & Earbuds",
  "Travel Comfort & Sleep",
  "Baby & Family Care",
  "Sweets & Regional Gifting",
  "Books & Stationery",
  "Fintech / App / Lifestyle",
] as const;

const AD_FORMAT_CHIPS = [
  "Homepage Featured Banner",
  "Category Spotlight",
  "PNR & Live Train Card",
  "Order Tracker Screen",
  "Booking Screen Banner",
  "Sampling / Combo Inserts",
] as const;

const PACK_CHIPS = [
  "Single-serve / Travel packs",
  "Pocket ₹10–₹50 Trial packs",
  "Standard Retail MRP packs",
  "Combos / Sampling kits",
  "Bulk / Box packs",
] as const;

const CAPACITY_CHIPS = [
  "Ready to start immediately",
  "Sampling / Pilot first",
  "1,000+ units / month",
  "5,000+ units / month",
  "10,000+ units / month",
] as const;

const SPONSORSHIP_PLAN_CHIPS = [
  "Ready to launch immediately",
  "Monthly App Sponsorship",
  "Peak Season / Route Takeover",
  "Sampling + In-App Ads",
] as const;

const EMAIL_TYPO_MAP: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmai.com": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "outlok.com": "outlook.com",
  "hotmal.com": "hotmail.com",
};

interface CityVerificationState {
  status: "idle" | "checking" | "valid" | "invalid";
  checkedValue: string;
  display: string;
  message: string;
  suggestions: string[];
}

function sanitizePhoneInput(val: string): string {
  let digits = val.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
}

function getEmailTypoSuggestion(email: string): string | null {
  const clean = email.trim();
  const atIdx = clean.lastIndexOf("@");
  if (atIdx <= 0) return null;
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1).toLowerCase();
  const fix = EMAIL_TYPO_MAP[domain];
  return fix ? `${local}@${fix}` : null;
}

function validateWebsiteInput(val: string): { valid: boolean; message: string } {
  const clean = val.trim();
  if (!clean) return { valid: true, message: "" };
  if (clean.startsWith("@") && clean.length >= 3 && !/\s/.test(clean)) {
    return { valid: true, message: `Social handle recognized (${clean})` };
  }
  if (/^(https?:\/\/)?[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/.test(clean)) {
    return { valid: true, message: "Valid brand website / store URL" };
  }
  return {
    valid: false,
    message: `"${clean}" does not look like a valid URL or @handle (e.g. yourbrand.com or @yourbrand).`,
  };
}

function isMeaningfulText(val: string): boolean {
  const clean = val.trim();
  if (clean.length < 2) return false;
  if (!/[a-zA-Z]/.test(clean)) return false;
  if (/^([a-zA-Z])\1{3,}$/i.test(clean.replace(/\s+/g, ""))) return false;
  return true;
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

  const [cityState, setCityState] = useState<CityVerificationState>({
    status: "idle",
    checkedValue: "",
    display: "",
    message: "",
    suggestions: [],
  });
  const latestCityReqRef = useRef(0);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState("");

  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);
  const [showCustomPack, setShowCustomPack] = useState(false);
  const [customPack, setCustomPack] = useState("");

  const [selectedAdFormats, setSelectedAdFormats] = useState<string[]>([]);
  const [showCustomAdFormat, setShowCustomAdFormat] = useState(false);
  const [customAdFormat, setCustomAdFormat] = useState("");

  const [websiteUrl, setWebsiteUrl] = useState("");
  const [monthlyCapacity, setMonthlyCapacity] = useState("Ready to start immediately");
  const [useCustomReadiness, setUseCustomReadiness] = useState(false);
  const [customReadiness, setCustomReadiness] = useState("");
  const [gstin, setGstin] = useState("");
  const [notes, setNotes] = useState("");

  const wantsListing = partnershipType !== "App Sponsorship & Ads";
  const wantsSponsorship = partnershipType !== "List Brand / Sell Products";

  const verifyCityValue = async (rawCity: string): Promise<CityVerificationState> => {
    const clean = rawCity.trim();
    if (clean.length < 2) {
      const next: CityVerificationState = {
        status: clean ? "invalid" : "idle",
        checkedValue: clean,
        display: "",
        message: clean ? "Please enter at least 2 characters for your city name." : "",
        suggestions: [],
      };
      setCityState(next);
      return next;
    }

    const reqId = ++latestCityReqRef.current;
    setCityState({
      status: "checking",
      checkedValue: clean,
      display: "",
      message: "Checking if city exists...",
      suggestions: [],
    });

    try {
      const res = await fetch(`/api/partner?city=${encodeURIComponent(clean)}`, {
        method: "GET",
      });
      const data = await res.json().catch(() => ({}));
      if (reqId !== latestCityReqRef.current) {
        return cityState;
      }

      if (res.ok && data.exists) {
        const next: CityVerificationState = {
          status: "valid",
          checkedValue: clean,
          display: data.display || clean,
          message: data.message || `Verified city: ${data.display || clean}`,
          suggestions: [],
        };
        setCityState(next);
        return next;
      }

      const next: CityVerificationState = {
        status: "invalid",
        checkedValue: clean,
        display: "",
        message:
          data.message ||
          `"${clean}" could not be found as a recognized city. Check spelling or pick a suggestion.`,
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
      };
      setCityState(next);
      return next;
    } catch {
      const fallbackValid = /^[a-zA-Z][a-zA-Z\s.,-]{2,}$/.test(clean);
      const next: CityVerificationState = {
        status: fallbackValid ? "valid" : "invalid",
        checkedValue: clean,
        display: fallbackValid ? clean : "",
        message: fallbackValid ? `City noted: ${clean}` : "Please enter a valid city name.",
        suggestions: [],
      };
      setCityState(next);
      return next;
    }
  };

  useEffect(() => {
    if (step !== 2) return;
    const trimmed = city.trim();
    if (!trimmed) {
      setCityState({ status: "idle", checkedValue: "", display: "", message: "", suggestions: [] });
      return;
    }
    if (trimmed === cityState.checkedValue && cityState.status !== "idle") {
      return;
    }
    const timer = setTimeout(() => {
      void verifyCityValue(trimmed);
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, step]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setStepError(null);
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setStepError(null);
    setSlideDir(next >= step ? 1 : -1);
    setStep(next);
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!isMeaningfulText(brandName)) {
        setStepError("Please enter a valid brand or company name (not numbers or single characters).");
        return;
      }
      if (!isMeaningfulText(contactName)) {
        setStepError("Please enter a valid contact person name.");
        return;
      }
      goToStep(2);
      return;
    }

    if (step === 2) {
      if (phone.length !== 10 || !/^[6-9]\d{9}$/.test(phone)) {
        setStepError("Please enter a valid 10-digit Indian mobile number starting with 6–9.");
        return;
      }
      if (/^(\d)\1{9}$/.test(phone)) {
        setStepError("This looks like a repeated placeholder number. Enter your real 10-digit mobile number.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setStepError("Please enter a valid work email address.");
        return;
      }
      if (!city.trim()) {
        setStepError("Please enter your city / headquarters.");
        return;
      }

      const trimmedCity = city.trim();
      let currentCityCheck = cityState;
      if (cityState.checkedValue !== trimmedCity || cityState.status === "idle" || cityState.status === "checking") {
        currentCityCheck = await verifyCityValue(trimmedCity);
      }

      if (currentCityCheck.status !== "valid") {
        setStepError(currentCityCheck.message || "Please enter a verified real city name to continue.");
        return;
      }

      goToStep(3);
      return;
    }

    if (step === 3) {
      const mergedCategories = [
        ...selectedCategories,
        ...(showCustomCategory && customCategory.trim() ? [customCategory.trim()] : []),
      ];
      if (mergedCategories.length === 0) {
        setStepError(
          wantsSponsorship && !wantsListing
            ? "Please select or add at least one brand category."
            : "Please select or add at least one product category."
        );
        return;
      }
      const websiteCheck = validateWebsiteInput(websiteUrl);
      if (!websiteCheck.valid) {
        setStepError(websiteCheck.message);
        return;
      }
      goToStep(4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStepError(null);

    if (useCustomReadiness && !customReadiness.trim()) {
      setStepError("Please enter your custom supply readiness / timeline or pick a preset above.");
      return;
    }

    setIsSubmitting(true);

    const finalCategories = [
      ...selectedCategories,
      ...(showCustomCategory && customCategory.trim() ? [customCategory.trim()] : []),
    ].join(", ");

    const finalPacks = wantsListing
      ? [
          ...selectedPacks,
          ...(showCustomPack && customPack.trim() ? [customPack.trim()] : []),
        ].join(", ")
      : "";

    const finalAdFormats = wantsSponsorship
      ? [
          ...selectedAdFormats,
          ...(showCustomAdFormat && customAdFormat.trim() ? [customAdFormat.trim()] : []),
        ].join(", ")
      : "";

    const finalReadiness =
      useCustomReadiness && customReadiness.trim() ? customReadiness.trim() : monthlyCapacity;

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
          city: cityState.display || city.trim(),
          websiteUrl: websiteUrl.trim(),
          categories: finalCategories,
          packFormats: finalPacks,
          adFormats: finalAdFormats,
          monthlyCapacity: finalReadiness,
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
        setCityState({ status: "idle", checkedValue: "", display: "", message: "", suggestions: [] });
        setSelectedCategories([]);
        setShowCustomCategory(false);
        setCustomCategory("");
        setSelectedPacks([]);
        setShowCustomPack(false);
        setCustomPack("");
        setSelectedAdFormats([]);
        setShowCustomAdFormat(false);
        setCustomAdFormat("");
        setWebsiteUrl("");
        setMonthlyCapacity("Ready to start immediately");
        setUseCustomReadiness(false);
        setCustomReadiness("");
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

  const emailTypoFix = getEmailTypoSuggestion(email);
  const websiteStatus = validateWebsiteInput(websiteUrl);

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-emerald-100 selection:text-slate-950">
      <OpenAppModal isOpen={showOpenAppModal} onClose={() => setShowOpenAppModal(false)} />
      <CheckPnrModal isOpen={showCheckPnrModal} onClose={() => setShowCheckPnrModal(false)} />

      <Navbar onOpenPnrModal={() => setShowCheckPnrModal(true)} />

      {/* Clean Hero Header */}
      <section className="pt-[122px] pb-7 sm:pt-[148px] sm:pb-11 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[640px] h-[640px] bg-gradient-to-br from-emerald-100/45 to-teal-100/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center z-10 space-y-3.5 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 sm:px-4 sm:py-1.5 bg-emerald-50 rounded-full border border-emerald-200/80 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-black text-emerald-900 uppercase tracking-wider">
              Brand &amp; Advertising Partnerships
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Partner with <span className="text-[#16a34a]">RailQuick</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Sell your products directly at passenger coach doors OR sponsor high-visibility banners and discovery screens inside the RailQuick App.
          </p>
        </div>
      </section>

      {/* Main Conversational Onboarding + Why Brands Join */}
      <section
        id="partner-form"
        className="pt-6 sm:pt-12 pb-16 sm:pb-20 bg-gradient-to-b from-[#f3faf6] via-[#f8fbfa] to-white border-t border-emerald-200/80 rounded-t-[28px] sm:rounded-t-[44px] shadow-[0_-10px_30px_rgba(22,163,74,0.05)] relative z-10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* Left: Upgraded Why Brands Join RailQuick */}
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
              <div className="space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#15803d]">
                  Why Brands Join RailQuick
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                  Own the Railway Journey From Seat Order to App Screen
                </h2>
              </div>

              {/* Crisp 3-Metric Proof Strip */}
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200/70 px-2.5 py-2.5 text-center">
                  <p className="text-sm sm:text-base font-black text-slate-900">1.50L+</p>
                  <p className="text-[10px] font-bold text-emerald-800 leading-tight mt-0.5">Waitlist Demand</p>
                </div>
                <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200/70 px-2 py-2.5 text-center">
                  <p className="text-xs sm:text-sm font-black text-slate-900 leading-tight pt-0.5">Sales + Ads</p>
                  <p className="text-[10px] font-bold text-emerald-800 leading-tight mt-1">Dual Brand Growth</p>
                </div>
                <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200/70 px-2.5 py-2.5 text-center">
                  <p className="text-sm sm:text-base font-black text-slate-900">Pan-India</p>
                  <p className="text-[10px] font-bold text-emerald-800 leading-tight mt-0.5">Rail Corridors</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-white border border-emerald-200/80 text-[#15803d] flex items-center justify-center shrink-0 shadow-2xs">
                    <Train className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Direct Berth &amp; Coach Sales</p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      Passengers order snacks, water, OTC meds, wipes, chargers &amp; sleep kits right inside moving trains without rushing onto platforms.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-white border border-emerald-200/80 text-[#15803d] flex items-center justify-center shrink-0 shadow-2xs">
                    <Megaphone className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">High-Intent App Sponsorships</p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      Feature your brand across homepage cards, PNR status lookups, live train trackers, and order confirmation screens.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-white border border-emerald-200/80 text-[#15803d] flex items-center justify-center shrink-0 shadow-2xs">
                    <Sparkles className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Travel-Pack Trial &amp; Sampling</p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      Put pocket trial packs or free product inserts inside real orders during 3–18 hour intercity train journeys.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-white border border-emerald-200/80 text-[#15803d] flex items-center justify-center shrink-0 shadow-2xs">
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">Direct Onboarding &amp; Support</p>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      Share your brand goals in 4 simple steps — our partnerships team calls you directly to finalize launch &amp; placements.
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

          {/* Right: Clean Mobile-Optimized 4-Step Brand Card */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="bg-white rounded-3xl sm:rounded-[2.2rem] border border-slate-200/90 shadow-[0_12px_40px_-10px_rgba(15,23,42,0.07)] p-5 sm:p-8 lg:p-9 relative overflow-hidden">
              {/* Clean Single-Row Top Step Bar */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#15803d]">
                  Step {step} of 4
                </span>
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => goToStep((step - 1) as 1 | 2 | 3 | 4)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-slate-400">60-sec form</span>
                )}
              </div>

              {/* Clean thin progress track */}
              <div className="w-full h-1.5 bg-slate-100 rounded-full mb-5 overflow-hidden">
                <div
                  className="h-full bg-[#16a34a] rounded-full transition-all duration-300"
                  style={{ width: `${(step / 4) * 100}%` }}
                />
              </div>

              <div className="mb-5">
                <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                  {step === 1
                    ? "How do you want to partner?"
                    : step === 2
                    ? "Contact & City Verification"
                    : step === 3
                    ? wantsSponsorship && !wantsListing
                      ? "Category & Ad Placements"
                      : wantsSponsorship
                      ? "Products, Packs & App Ads"
                      : "Product Categories & Packs"
                    : "Readiness & Final Details"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  {step === 1
                    ? "Select product listing, app sponsorship/ads, or both."
                    : step === 2
                    ? "We verify your city and contact number for fast onboarding."
                    : step === 3
                    ? "Pick presets or add your own custom categories and formats."
                    : `${brandName || "Your Brand"} · ${partnershipType}`}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  if (step < 4) {
                    e.preventDefault();
                    void handleNext();
                  } else {
                    void handleSubmit(e);
                  }
                }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {step === 1 && (
                    <motion.div
                      key="partner-step-1"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      {/* Compact 3-Option Partnership Selector */}
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-0.5">
                          Partnership Goal *
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {PARTNERSHIP_OPTIONS.map((opt) => {
                            const Icon = opt.icon;
                            const active = partnershipType === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setPartnershipType(opt.value);
                                  setUseCustomReadiness(false);
                                  if (opt.value === "App Sponsorship & Ads") {
                                    setMonthlyCapacity("Ready to launch immediately");
                                  } else {
                                    setMonthlyCapacity("Ready to start immediately");
                                  }
                                  if (stepError) setStepError(null);
                                }}
                                className={`text-left px-2 py-2 sm:px-3 sm:py-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-center gap-0.5 ${
                                  active
                                    ? "bg-emerald-50/85 border-[#16a34a] ring-1 ring-[#16a34a] shadow-2xs"
                                    : "bg-slate-50/75 border-slate-200 hover:border-emerald-300 hover:bg-white"
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                      active
                                        ? "bg-[#16a34a] text-white"
                                        : "bg-white border border-slate-200 text-slate-600"
                                    }`}
                                  >
                                    <Icon className="w-3 h-3" />
                                  </span>
                                  <span className="text-[11px] sm:text-xs font-black text-slate-900 whitespace-nowrap leading-tight">
                                    {opt.label}
                                  </span>
                                </div>
                                <p className="text-[10px] font-medium text-slate-500 leading-tight whitespace-nowrap truncate pl-0.5">
                                  {opt.subtitle}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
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
                            className="pl-10 h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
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
                            className="pl-10 h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          Your Role (Optional)
                        </label>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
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

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-0.5">{stepError}</p>}

                      <div className="pt-1">
                        <OpenAppPillButton
                          type="submit"
                          icon="arrow"
                          label="Continue"
                          size="md"
                          surface="light"
                          className="w-full"
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="partner-step-2"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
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
                              className="pl-[72px] h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold font-mono"
                            />
                          </div>
                          {phone.length > 0 && phone.length === 10 && /^[6-9]\d{9}$/.test(phone) && !/^(\d)\1{9}$/.test(phone) && (
                            <p className="mt-1 text-[11px] font-semibold text-emerald-700 flex items-center gap-1 pl-0.5">
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                              Valid Indian mobile number
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                            WhatsApp (If different)
                          </label>
                          <Input
                            type="tel"
                            inputMode="tel"
                            maxLength={14}
                            placeholder="Same as call number"
                            value={whatsapp}
                            onChange={(e) => setWhatsapp(sanitizePhoneInput(e.target.value))}
                            className="h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold font-mono"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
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
                            className="pl-10 h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                        {emailTypoFix && (
                          <div className="mt-1.5 flex items-center gap-2 text-[11px] font-semibold text-amber-700 pl-0.5">
                            <span>Did you mean</span>
                            <button
                              type="button"
                              onClick={() => setEmail(emailTypoFix)}
                              className="underline font-bold text-amber-900 hover:text-emerald-700 cursor-pointer"
                            >
                              {emailTypoFix}
                            </button>
                            <span>?</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          City / HQ * (Verified live)
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="text"
                            placeholder="Type city e.g. Delhi NCR, Mumbai, Jaipur, Indore"
                            value={city}
                            onChange={(e) => {
                              setCity(e.target.value);
                              if (stepError) setStepError(null);
                            }}
                            onBlur={() => {
                              if (city.trim().length >= 2 && city.trim() !== cityState.checkedValue) {
                                void verifyCityValue(city);
                              }
                            }}
                            className="pl-10 pr-9 h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                          {cityState.status === "checking" && (
                            <Loader2 className="w-4 h-4 text-emerald-600 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                          )}
                          {cityState.status === "valid" && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-3.5 top-1/2 -translate-y-1/2" />
                          )}
                          {cityState.status === "invalid" && (
                            <AlertCircle className="w-4 h-4 text-amber-600 absolute right-3.5 top-1/2 -translate-y-1/2" />
                          )}
                        </div>

                        {/* Live City Verification Feedback */}
                        {cityState.status === "checking" && (
                          <p className="mt-1.5 text-[11px] font-semibold text-slate-500 pl-0.5">
                            Checking if &ldquo;{city.trim()}&rdquo; exists...
                          </p>
                        )}

                        {cityState.status === "valid" && (
                          <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                            <span>Exists: {cityState.display}</span>
                          </div>
                        )}

                        {cityState.status === "invalid" && (
                          <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200/90 space-y-1.5">
                            <p className="text-[11px] font-bold text-amber-900 flex items-start gap-1.5 leading-snug">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                              <span>{cityState.message}</span>
                            </p>
                            {cityState.suggestions.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pl-5">
                                {cityState.suggestions.map((sug) => (
                                  <button
                                    key={sug}
                                    type="button"
                                    onClick={() => {
                                      setCity(sug);
                                      void verifyCityValue(sug);
                                      setStepError(null);
                                    }}
                                    className="px-2.5 py-1 rounded-full bg-white border border-amber-300 text-[11px] font-extrabold text-slate-800 hover:border-emerald-500 hover:text-emerald-700 cursor-pointer"
                                  >
                                    Use {sug}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Quick City Tap Chips */}
                        {cityState.status !== "valid" && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {POPULAR_CITY_CHIPS.map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => {
                                  setCity(c);
                                  void verifyCityValue(c);
                                  if (stepError) setStepError(null);
                                }}
                                className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 transition-colors cursor-pointer"
                              >
                                {c}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-0.5">{stepError}</p>}

                      <div className="pt-1">
                        <OpenAppPillButton
                          type="submit"
                          icon="arrow"
                          label="Continue"
                          size="md"
                          surface="light"
                          className="w-full"
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="partner-step-3"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      {/* Expanded Categories + Other / etc. */}
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-0.5">
                          {wantsSponsorship && !wantsListing
                            ? "Brand Industry / Category * (Select or add etc.)"
                            : "Product Categories * (Select or add etc.)"}
                        </label>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {CATEGORY_CHIPS.map((cat) => {
                            const active = selectedCategories.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                                  active
                                    ? "bg-[#16a34a] text-white border-[#15803d] shadow-xs"
                                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40"
                                }`}
                              >
                                {cat}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => {
                              setShowCustomCategory(!showCustomCategory);
                              if (stepError) setStepError(null);
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                              showCustomCategory
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-emerald-700 border-dashed border-emerald-400 hover:bg-emerald-50"
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>Other / etc.</span>
                          </button>
                        </div>

                        {showCustomCategory && (
                          <div className="mt-2.5">
                            <Input
                              type="text"
                              placeholder="Enter extra category (e.g. Grooming, Pet Care, Regional Drinks...)"
                              value={customCategory}
                              onChange={(e) => {
                                setCustomCategory(e.target.value);
                                if (stepError) setStepError(null);
                              }}
                              className="h-10 rounded-xl bg-slate-50 focus:bg-white border-slate-200 text-xs sm:text-sm font-semibold"
                            />
                          </div>
                        )}
                      </div>

                      {/* Pack Formats + Other / etc. */}
                      {wantsListing && (
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-0.5">
                            Pack Formats Available (Select or add extra)
                          </label>
                          <div className="flex flex-wrap gap-1.5 sm:gap-2">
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
                            <button
                              type="button"
                              onClick={() => setShowCustomPack(!showCustomPack)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                showCustomPack
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white text-slate-700 border-dashed border-slate-300 hover:border-emerald-400"
                              }`}
                            >
                              <Plus className="w-3 h-3" />
                              <span>Other / etc.</span>
                            </button>
                          </div>

                          {showCustomPack && (
                            <div className="mt-2.5">
                              <Input
                                type="text"
                                placeholder="Specify extra pack format (e.g. Tin 250ml, Sachet strips, Gift hamper)"
                                value={customPack}
                                onChange={(e) => setCustomPack(e.target.value)}
                                className="h-10 rounded-xl bg-slate-50 focus:bg-white border-slate-200 text-xs sm:text-sm font-semibold"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* App Ad Placements + Other / etc. */}
                      {wantsSponsorship && (
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-0.5">
                            App Ad &amp; Sponsorship Placements (Select or add extra)
                          </label>
                          <div className="flex flex-wrap gap-1.5 sm:gap-2">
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
                            <button
                              type="button"
                              onClick={() => setShowCustomAdFormat(!showCustomAdFormat)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                                showCustomAdFormat
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white text-slate-700 border-dashed border-slate-300 hover:border-emerald-400"
                              }`}
                            >
                              <Plus className="w-3 h-3" />
                              <span>Other / etc.</span>
                            </button>
                          </div>

                          {showCustomAdFormat && (
                            <div className="mt-2.5">
                              <Input
                                type="text"
                                placeholder="Specify custom placement (e.g. App push alert, Co-branded sleeve, Coupon)"
                                value={customAdFormat}
                                onChange={(e) => setCustomAdFormat(e.target.value)}
                                className="h-10 rounded-xl bg-slate-50 focus:bg-white border-slate-200 text-xs sm:text-sm font-semibold"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          Brand Website / Social / Store Link (Optional)
                        </label>
                        <div className="relative">
                          <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <Input
                            type="text"
                            placeholder="https://yourbrand.com or @instagram"
                            value={websiteUrl}
                            onChange={(e) => {
                              setWebsiteUrl(e.target.value);
                              if (stepError) setStepError(null);
                            }}
                            className="pl-10 h-11 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-50/70 focus:bg-white border-slate-200 text-sm font-semibold"
                          />
                        </div>
                        {websiteUrl.trim() && (
                          <p
                            className={`mt-1 text-[11px] font-semibold pl-0.5 flex items-center gap-1 ${
                              websiteStatus.valid ? "text-emerald-700" : "text-amber-700"
                            }`}
                          >
                            {websiteStatus.valid ? (
                              <CheckCircle2 className="w-3 h-3 shrink-0" />
                            ) : (
                              <AlertCircle className="w-3 h-3 shrink-0" />
                            )}
                            <span>{websiteStatus.message}</span>
                          </p>
                        )}
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-0.5">{stepError}</p>}

                      <div className="pt-1">
                        <OpenAppPillButton
                          type="submit"
                          icon="arrow"
                          label="Continue"
                          size="md"
                          surface="light"
                          className="w-full"
                        />
                      </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="partner-step-4"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      {/* Supply / Campaign Readiness + Other / etc. (target_stations removed as requested) */}
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-0.5">
                          {wantsSponsorship && !wantsListing
                            ? "Campaign Readiness & Timeline (Select or add etc.)"
                            : "Supplier Readiness & Monthly Scale (Select or add etc.)"}
                        </label>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {(wantsSponsorship && !wantsListing ? SPONSORSHIP_PLAN_CHIPS : CAPACITY_CHIPS).map((cap) => {
                            const active = !useCustomReadiness && monthlyCapacity === cap;
                            return (
                              <button
                                key={cap}
                                type="button"
                                onClick={() => {
                                  setUseCustomReadiness(false);
                                  setMonthlyCapacity(cap);
                                  if (stepError) setStepError(null);
                                }}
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
                          <button
                            type="button"
                            onClick={() => {
                              setUseCustomReadiness(true);
                              if (stepError) setStepError(null);
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                              useCustomReadiness
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-slate-700 border-dashed border-slate-300 hover:border-emerald-400"
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>Other / etc.</span>
                          </button>
                        </div>

                        {useCustomReadiness && (
                          <div className="mt-2.5">
                            <Input
                              type="text"
                              placeholder={
                                wantsSponsorship && !wantsListing
                                  ? "e.g. Q2 campaign, Summer holiday peak, monthly retainer..."
                                  : "e.g. Ready stock in Delhi warehouse, 15,000+ units/month..."
                              }
                              value={customReadiness}
                              onChange={(e) => {
                                setCustomReadiness(e.target.value);
                                if (stepError) setStepError(null);
                              }}
                              className="h-10 rounded-xl bg-slate-50 focus:bg-white border-slate-200 text-xs sm:text-sm font-semibold"
                            />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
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
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          {wantsSponsorship && !wantsListing
                            ? "Campaign Goals / Ad Brief (Optional)"
                            : wantsSponsorship
                            ? "Key Products, Sponsorship Brief / Other Info (Optional)"
                            : "Key Products, MRP Range / Other Info (Optional)"}
                        </label>
                        <Textarea
                          rows={3}
                          placeholder={
                            wantsSponsorship && !wantsListing
                              ? "Share target audience, campaign dates, preferred app screens, or anything else..."
                              : wantsSponsorship
                              ? "List hero SKUs, MRP price points (e.g. ₹20–₹199), plus app ad / sponsorship goals..."
                              : "List hero SKUs, MRP price points (e.g. ₹20–₹199), cold-chain needs, or anything else..."
                          }
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full px-4 py-3 text-sm font-semibold bg-slate-50/70 focus:bg-white border-slate-200 rounded-2xl resize-none"
                        />
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-0.5">{stepError}</p>}

                      <div className="pt-1">
                        <OpenAppPillButton
                          type="submit"
                          disabled={isSubmitting}
                          isLoading={isSubmitting}
                          loadingLabel="Submitting..."
                          icon="send"
                          label="Submit Brand Details"
                          size="md"
                          surface="light"
                          className="w-full"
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

      {/* What We Do Showcase — Showing Brands Exactly What RailQuick Does */}
      <section className="py-14 sm:py-20 bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[#16a34a]">
              What RailQuick Does
            </p>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Built for Real Train Journeys —{" "}
              <span className="text-[#16a34a]">From Platform to Berth</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              RailQuick solves the everyday gap for Indian Railways travelers: passengers inside moving trains need water, snacks, OTC medicines, hygiene kits, chargers, and travel comfort without risking missing their train on short stops.
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-100 text-[#15803d] text-xs font-black flex items-center justify-center shrink-0">
                  01
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Live PNR &amp; Train Sync</p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Travelers check PNR status and upcoming stops inside the RailQuick App — high-attention moments where sponsored brand cards shine.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-100 text-[#15803d] text-xs font-black flex items-center justify-center shrink-0">
                  02
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Station &amp; Coach-Door Fulfillment</p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Verified station partners dispatch sealed brand products straight to the passenger&apos;s coach door during halts and active routes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-emerald-100 text-[#15803d] text-xs font-black flex items-center justify-center shrink-0">
                  03
                </span>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">Repeat National Recall</p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Turn rail journeys into new customer acquisition across North, West, and Pan-India corridors with direct sales + in-app ads.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href="#partner-form"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-black transition-colors"
              >
                <span>Apply as a Brand Partner</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/how-railquick-works"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs sm:text-sm font-bold transition-colors"
              >
                <span>See How RailQuick Works</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-12 gap-3 items-stretch">
            <div className="col-span-12 sm:col-span-7 flex flex-col gap-3">
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[16/9] bg-slate-900 relative">
                <img
                  src="/images/running-train-delivery.jpg"
                  alt="RailQuick Coach-Door Train Delivery"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/75 to-transparent pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-xs text-white text-[10px] font-extrabold">
                  Coach-Door Delivery
                </span>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[16/9] bg-slate-900 relative">
                <img
                  src="/images/anvt-station-real.jpg"
                  alt="RailQuick Station Hub & Platform Dispatch Network"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/80 to-transparent pointer-events-none" />
                <span className="absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto px-3 py-1 rounded-full bg-[#16a34a]/95 text-white text-[10px] font-black tracking-wide truncate shadow-xs">
                  Station Hub &amp; Dispatch Network
                </span>
              </div>
            </div>

            <div className="col-span-12 sm:col-span-5 rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[3/4] sm:aspect-auto sm:h-full bg-slate-900 relative">
              <img
                src="/images/partner-app-ads.jpg"
                alt="RailQuick App Ads — Featured Brand Sponsorship Placement Inside Train Seat View"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/75 to-transparent pointer-events-none" />
              <span className="absolute bottom-2.5 left-2.5 right-2.5 text-center px-2.5 py-1 rounded-full bg-slate-900/85 backdrop-blur-xs text-white text-[10px] font-extrabold">
                RailQuick App Ads
              </span>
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
