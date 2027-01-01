"use client";

import Link from "next/link";
import Footer from "@/components/Footer";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Clock,
  Copy,
  Headphones,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageSquareWarning,
  Plus,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
} from "lucide-react";
import SmartContactInput from "@/components/SmartContactInput";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import TopSuccessBanner from "@/components/TopSuccessBanner";
import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import Navbar from "@/components/Navbar";
import { parseEmailOrIndianPhone } from "@/lib/contactInput";

const TOPIC_OPTIONS = [
  {
    id: "Complaint",
    label: "Complaint",
    sub: "Order or delay help",
    icon: MessageSquareWarning,
  },
  {
    id: "Contact Support",
    label: "Support Help",
    sub: "Routes & order queries",
    icon: Headphones,
  },
  {
    id: "Contact Founder",
    label: "Founder Note",
    sub: "Reach Kartik & team",
    icon: UserCheck,
  },
  {
    id: "Brand & Ads Partner",
    label: "Brand / Ads",
    sub: "List brand or sponsor",
    icon: Building2,
  },
  {
    id: "Vendor Partnership",
    label: "Vendor Store",
    sub: "Kiosks & station shops",
    icon: Store,
  },
  {
    id: "Feedback & Ideas",
    label: "Ideas & Team",
    sub: "Features or hiring",
    icon: Sparkles,
  },
] as const;

const SUB_REASON_OPTIONS: Record<string, string[]> = {
  Complaint: [
    "App is not working",
    "Order delayed at halt",
    "Missing / wrong item",
    "Payment / Refund issue",
    "Other complaint",
  ],
  "Contact Support": [
    "Station availability",
    "PNR / Live train help",
    "Order delivery timing",
    "General inquiry",
  ],
  "Contact Founder": [
    "Strategic partnership",
    "Railways / Pilot corridor",
    "Media or Investor note",
    "Direct feedback",
  ],
  "Brand & Ads Partner": [
    "List brand products on trains",
    "Sponsor / advertise in RailQuick App",
    "Product sampling campaign",
    "Other brand inquiry",
  ],
  "Vendor Partnership": [
    "How to fill vendor form",
    "Platform vendor / Stall",
    "Packed food & water supply",
    "OTC pharmacy partner",
    "City special items",
  ],
  "Feedback & Ideas": [
    "Feature Request",
    "New Station Suggestion",
    "Product / Item Idea",
    "Join RailQuick Team",
    "App Experience",
  ],
};

const CONTACT_API = "/api/contact";

async function submitContactForm(data: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch(CONTACT_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    const resData = await response.json().catch(() => ({}));
    if (response.ok && resData.success === true) {
      return { ok: true };
    }
    return {
      ok: false,
      error: resData.message || resData.error || "Could not save your message. Please try again.",
    };
  } catch {
    return {
      ok: false,
      error: "Could not reach RailQuick servers right now. Please check your connection and try again.",
    };
  }
}

const FOUNDERS = [
  {
    name: "Kartik Guleria",
    role: "Founder & CEO",
    image: "/images/kartik.png",
    email: "kartik@railquick.in",
    linkedin: "https://www.linkedin.com/in/kartikguleria1/",
    gradient: "from-emerald-600 to-teal-500",
  },
  {
    name: "Harshit Sinha",
    role: "Co-Founder · Operations",
    image: "/images/harshit.png",
    email: "sinhah166@gmail.com",
    linkedin: "https://www.linkedin.com/in/harshit-sinha-3833172a1/",
    gradient: "from-slate-700 to-slate-500",
  },
  {
    name: "Avni Porwal",
    role: "Co-Founder · CMO",
    image: "/images/avni_latest.jpg",
    email: "avni@railquick.in",
    linkedin: "https://www.linkedin.com/in/avni-porwal-1974a5379/",
    gradient: "from-emerald-500 to-lime-500",
  },
] as const;

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    topic: "",
    subReason: "",
    orderRef: "",
    inquiry: "",
  });
  const [showCustomReason, setShowCustomReason] = useState(false);
  const [customReason, setCustomReason] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [submittedSnapshot, setSubmittedSnapshot] = useState<{
    name: string;
    email: string;
    topic: string;
    subReason: string;
  } | null>(null);
  const [contactStep, setContactStep] = useState<1 | 2 | 3 | 4>(1);
  const [slideDir, setSlideDir] = useState(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);
  const [showCheckPnrModal, setShowCheckPnrModal] = useState(false);

  const handleCopySupportEmail = async () => {
    try {
      await navigator.clipboard.writeText("contact@railquick.in");
      setCopiedEmail(true);
      toast({
        title: "Email Copied",
        description: "contact@railquick.in copied to clipboard.",
      });
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard blocked on non-HTTPS context
    }
  };

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setStepError(null);
    setSlideDir(next >= contactStep ? 1 : -1);
    setContactStep(next);
  };

  const handleStepNext = () => {
    if (contactStep === 1) {
      const cleanName = formData.name.trim();
      if (cleanName.length < 2 || !/[a-zA-Z]/.test(cleanName)) {
        setStepError("Please enter your full name to continue.");
        return;
      }
      goToStep(2);
      return;
    }

    if (contactStep === 2) {
      const cleanContact = formData.email.trim();
      const parsed = parseEmailOrIndianPhone(cleanContact);
      if (!parsed.isValid) {
        setStepError(
          /^\d+$/.test(cleanContact)
            ? "Please enter a valid 10-digit Indian mobile number."
            : "Please enter a valid email address or 10-digit Indian mobile number."
        );
        return;
      }
      goToStep(3);
      return;
    }

    if (contactStep === 3) {
      if (!formData.topic) {
        setStepError("Please select what you are reaching out for.");
        return;
      }
      goToStep(4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.inquiry.trim()) {
      setStepError("Please write your message before sending.");
      return;
    }

    setStepError(null);
    setIsSubmitting(true);
    try {
      const parsed = parseEmailOrIndianPhone(formData.email);
      const contactTag = parsed.isPhone
        ? `Phone: ${parsed.displayLabel}`
        : `Email: ${parsed.displayLabel}`;
      const chosenReason = showCustomReason && customReason.trim() ? customReason.trim() : formData.subReason;
      const enrichedInquiry = [
        `[${formData.topic || "General Contact"}${chosenReason ? ` — ${chosenReason}` : ""}] ${contactTag}`,
        formData.orderRef.trim() ? `Order / PNR: ${formData.orderRef.trim()}` : null,
        formData.inquiry.trim(),
      ]
        .filter(Boolean)
        .join("\n");

      const snap = {
        name: formData.name.trim(),
        email: parsed.displayLabel,
        rawContact: formData.email.trim(),
        topic: formData.topic || "General Contact",
        subReason: chosenReason,
      };

      const result = await submitContactForm({
        name: snap.name,
        email: snap.rawContact,
        inquiry: enrichedInquiry,
        topic: snap.topic,
        subReason: snap.subReason,
        orderRef: formData.orderRef.trim(),
        rawMessage: formData.inquiry.trim(),
      });
      if (result.ok) {
        setSubmittedSnapshot(snap);
        setFormData({ name: "", email: "", topic: "", subReason: "", orderRef: "", inquiry: "" });
        setShowCustomReason(false);
        setCustomReason("");
        setContactStep(1);
        setShowSuccessOverlay(true);
      } else {
        const msg = result.error || "Failed to save your message. Please try again.";
        setStepError(msg);
        toast({ title: "Message Not Sent", description: msg, variant: "destructive" });
      }
    } catch {
      const msg = "Could not reach RailQuick servers. Please try again.";
      setStepError(msg);
      toast({ title: "Error", description: msg, variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-emerald-100 selection:text-slate-950">
      <OpenAppModal isOpen={showOpenAppModal} onClose={() => setShowOpenAppModal(false)} />
      <CheckPnrModal isOpen={showCheckPnrModal} onClose={() => setShowCheckPnrModal(false)} />

      <Navbar onOpenPnrModal={() => setShowCheckPnrModal(true)} />

      {/* Clean Emerald Hero Header */}
      <section className="pt-[124px] pb-7 sm:pt-[152px] sm:pb-11 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[640px] h-[640px] bg-gradient-to-br from-emerald-100/45 to-teal-100/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center z-10 space-y-3.5 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 sm:px-4 sm:py-1.5 bg-emerald-50 rounded-full border border-emerald-200/80 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-black text-emerald-900 uppercase tracking-wider">
              Support, Partnerships &amp; Founder Desk
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            Contact <span className="text-[#16a34a]">RailQuick</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            Have an order question, passenger suggestion, or business partnership query? Message our team directly or connect with our founders below.
          </p>
        </div>
      </section>

      {/* Main Content — Sculpted Rounded Surface */}
      <section className="pt-6 sm:pt-12 pb-20 sm:pb-24 bg-gradient-to-b from-[#f3faf6] via-[#f8fbfa] to-white border-t border-emerald-200/80 rounded-t-[28px] sm:rounded-t-[44px] shadow-[0_-10px_30px_rgba(22,163,74,0.05)] relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-7 lg:gap-12 items-start">
          {/* Left Column (Desktop First / Mobile Second): Contact Cards + Meet Founders */}
          <div className="order-2 lg:order-1 lg:col-span-5 space-y-5">
            {/* Direct Support & Response Card */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-black uppercase tracking-wider text-[#15803d]">
                  Direct Channels
                </p>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                  <Clock className="w-3 h-3 text-[#16a34a]" />
                  Fast team reply
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 hover:border-emerald-300 transition-colors">
                  <a href="mailto:contact@railquick.in" className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200/80 text-[#15803d] flex items-center justify-center shrink-0 shadow-2xs">
                      <Mail className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                        Official Email
                      </p>
                      <p className="text-sm font-black text-slate-900 truncate">
                        contact@railquick.in
                      </p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopySupportEmail()}
                    aria-label="Copy contact@railquick.in"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-[11px] font-bold text-slate-700 shrink-0 cursor-pointer transition-colors"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#16a34a]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200/80 text-[#15803d] flex items-center justify-center shrink-0 shadow-2xs">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                      Headquarters
                    </p>
                    <p className="text-sm font-black text-slate-900">Delhi NCR, India</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Founder Access — Clean Stacked Rows on Both Mobile & Desktop */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-[#15803d]">
                  Founder Access
                </p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Direct outreach to the leadership team
                </p>
              </div>

              <div className="space-y-3">
                {FOUNDERS.map((founder) => (
                  <div
                    key={founder.name}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/75 border border-slate-100 hover:border-emerald-200 transition-colors"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${founder.gradient} p-0.5 shrink-0`}
                    >
                      <div className="w-full h-full rounded-[14px] overflow-hidden bg-white">
                        <img
                          src={founder.image}
                          alt={founder.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-slate-900 truncate">
                        {founder.name}
                      </p>
                      <p className="text-[11px] font-bold text-[#15803d] truncate">
                        {founder.role}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`mailto:${founder.email}`}
                        aria-label={`Email ${founder.name}`}
                        className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-slate-600 hover:text-[#16a34a] flex items-center justify-center transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={founder.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${founder.name} on LinkedIn`}
                        className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[#0077b5] text-[#0077b5] flex items-center justify-center transition-colors"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Follow Card */}
            <div className="flex items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200/90 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
                <span className="text-xs font-extrabold text-slate-800">Follow RailQuick</span>
              </div>
              <div className="flex gap-2">
                <a
                  href="https://www.linkedin.com/company/railquick/?viewAsMember=true"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RailQuick LinkedIn"
                  className="w-9 h-9 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/railquick/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="RailQuick Instagram"
                  className="w-9 h-9 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop Second / Mobile First): Clean Multi-Step Inbox + Partner Strip */}
          <div className="order-1 lg:order-2 lg:col-span-7 space-y-5">
            <div className="bg-white rounded-3xl sm:rounded-[2.2rem] border border-slate-200/90 shadow-[0_12px_40px_-10px_rgba(15,23,42,0.07)] p-5 sm:p-8 lg:p-9 relative overflow-hidden">
              {/* Clean Single-Row Top Step Bar */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#15803d]">
                  Step {contactStep} of 4
                </span>
                {contactStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => goToStep((contactStep - 1) as 1 | 2 | 3 | 4)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-slate-400">Direct Team Inbox</span>
                )}
              </div>

              {/* Clean Progress Track */}
              <div className="w-full h-1.5 bg-slate-100 rounded-full mb-5 overflow-hidden">
                <div
                  className="h-full bg-[#16a34a] rounded-full transition-all duration-300"
                  style={{ width: `${(contactStep / 4) * 100}%` }}
                />
              </div>

              <div className="mb-5">
                <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                  {contactStep === 1
                    ? "What's your name?"
                    : contactStep === 2
                    ? "Where can we reply?"
                    : contactStep === 3
                    ? "What is this regarding?"
                    : formData.topic === "Complaint"
                    ? "Share your complaint"
                    : formData.topic === "Contact Founder"
                    ? "Message for our Founder"
                    : "Write your message"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  {contactStep === 1
                    ? "Our founders and support team read every message directly."
                    : contactStep === 2
                    ? "Enter your email address or 10-digit Indian mobile number."
                    : contactStep === 3
                    ? "Choose a topic so your inquiry goes straight to the right team."
                    : `${formData.name || "Guest"} · ${formData.topic || "General Contact"}`}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  if (contactStep < 4) {
                    e.preventDefault();
                    handleStepNext();
                  } else {
                    void handleSubmit(e);
                  }
                }}
                className="overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {contactStep === 1 && (
                    <motion.div
                      key="contact-step-1"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          Your Full Name *
                        </label>
                        <Input
                          type="text"
                          placeholder="Enter full name"
                          value={formData.name}
                          onChange={(e) => {
                            setFormData({ ...formData, name: e.target.value });
                            if (stepError) setStepError(null);
                          }}
                          className="w-full h-11 sm:h-12 px-4 text-sm font-semibold bg-slate-50/70 focus:bg-white border-slate-200 focus:border-[#16a34a] rounded-xl sm:rounded-2xl transition-all"
                        />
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

                  {contactStep === 2 && (
                    <motion.div
                      key="contact-step-2"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          Email Address or Mobile Number *
                        </label>
                        <SmartContactInput
                          id="contact-unified-input"
                          variant="modal"
                          value={formData.email}
                          onChange={(val) => {
                            setFormData({ ...formData, email: val });
                            if (stepError) setStepError(null);
                          }}
                          placeholder="name@example.com or 98765 43210"
                        />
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

                  {contactStep === 3 && (
                    <motion.div
                      key="contact-step-3"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-3"
                    >
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {TOPIC_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const isSelected = formData.topic === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, topic: opt.id, subReason: "" });
                                setShowCustomReason(false);
                                setCustomReason("");
                                goToStep(4);
                              }}
                              className={`group p-3 rounded-2xl border text-left transition-all flex flex-col gap-1 cursor-pointer ${
                                isSelected
                                  ? "bg-emerald-50/85 border-[#16a34a] ring-1 ring-[#16a34a] shadow-2xs"
                                  : "bg-slate-50/75 border-slate-200 hover:border-emerald-300 hover:bg-white"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? "bg-[#16a34a] text-white"
                                      : "bg-white border border-slate-200 text-slate-600 group-hover:text-[#16a34a]"
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-xs font-black text-slate-900 leading-tight">
                                  {opt.label}
                                </span>
                              </div>
                              <span className="text-[10.5px] font-medium text-slate-500 leading-tight">
                                {opt.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-0.5">{stepError}</p>}
                    </motion.div>
                  )}

                  {contactStep === 4 && (
                    <motion.div
                      key="contact-step-4"
                      initial={{ opacity: 0, x: slideDir > 0 ? 24 : -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: slideDir > 0 ? -24 : 24 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-0.5">
                          Select Specific Topic (Or Add Custom)
                        </label>
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {(SUB_REASON_OPTIONS[formData.topic] || SUB_REASON_OPTIONS["Contact Support"]).map((chip) => {
                            const activeChip = !showCustomReason && formData.subReason === chip;
                            return (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => {
                                  setShowCustomReason(false);
                                  setFormData({ ...formData, subReason: chip });
                                  if (stepError) setStepError(null);
                                }}
                                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                                  activeChip
                                    ? "bg-[#16a34a] text-white border-[#15803d] shadow-xs"
                                    : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40"
                                }`}
                              >
                                {chip}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => {
                              setShowCustomReason(true);
                              if (stepError) setStepError(null);
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                              showCustomReason
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-emerald-700 border-dashed border-emerald-400 hover:bg-emerald-50"
                            }`}
                          >
                            <Plus className="w-3 h-3" />
                            <span>Other / etc.</span>
                          </button>
                        </div>

                        {showCustomReason && (
                          <div className="mt-2.5">
                            <Input
                              type="text"
                              placeholder="Enter your specific subject..."
                              value={customReason}
                              onChange={(e) => setCustomReason(e.target.value)}
                              className="h-10 rounded-xl bg-slate-50 focus:bg-white border-slate-200 text-xs sm:text-sm font-semibold"
                            />
                          </div>
                        )}
                      </div>

                      {formData.topic === "Complaint" && (
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                            Order / PNR Reference (Optional)
                          </label>
                          <Input
                            type="text"
                            placeholder="e.g. #RQ-4829 or 10-digit PNR"
                            value={formData.orderRef}
                            onChange={(e) => setFormData({ ...formData, orderRef: e.target.value })}
                            className="w-full h-11 px-4 text-sm font-semibold bg-slate-50/70 focus:bg-white border-slate-200 rounded-xl transition-all"
                          />
                        </div>
                      )}

                      {formData.topic === "Brand & Ads Partner" && (
                        <div className="rounded-2xl bg-[#f4fbf7] border border-emerald-200/90 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-black text-[#15803d]">
                              Want to onboard your brand or run app ads right away?
                            </p>
                            <p className="text-[11.5px] text-slate-600 font-medium mt-0.5">
                              Use our dedicated Partner form for faster brand listing &amp; sponsorship setup.
                            </p>
                          </div>
                          <Link
                            href="/partner"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#09120c] font-black text-xs border border-emerald-300 border-b-[3px] border-b-[#15803d] shadow-2xs transition-all shrink-0"
                          >
                            <span>Open Brand Form</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#16a34a]" />
                          </Link>
                        </div>
                      )}

                      {formData.topic === "Vendor Partnership" && (
                        <div className="rounded-2xl bg-[#f4fbf7] border border-emerald-200/90 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-black text-[#15803d]">
                              Want to become an official vendor right away?
                            </p>
                            <p className="text-[11.5px] text-slate-600 font-medium mt-0.5">
                              Fill our quick vendor onboarding form or leave a query below.
                            </p>
                          </div>
                          <Link
                            href="/vendor"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#09120c] font-black text-xs border border-emerald-300 border-b-[3px] border-b-[#15803d] shadow-2xs transition-all shrink-0"
                          >
                            <span>Fill the Form</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#16a34a]" />
                          </Link>
                        </div>
                      )}

                      {formData.topic === "Feedback & Ideas" && (
                        <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 px-3.5 py-2.5 text-[11.5px] text-slate-600 font-medium">
                          <strong className="font-black text-slate-900">
                            {formData.subReason === "Feature Request" ? "Feature Request:" : "Product & Station Ideas:"}
                          </strong>{" "}
                          Tell us what feature, essential item, or station launch you want next — our product team reads every note.
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-0.5">
                          {formData.topic === "Complaint"
                            ? "Describe your complaint *"
                            : formData.topic === "Contact Founder"
                            ? "Message for Kartik Guleria *"
                            : formData.topic === "Brand & Ads Partner"
                            ? "Brand / Campaign Details *"
                            : formData.topic === "Vendor Partnership"
                            ? "Your Shop / Station Inquiry *"
                            : "Your Message *"}
                        </label>
                        <Textarea
                          placeholder={
                            formData.topic === "Complaint"
                              ? "Tell us what went wrong so we can resolve it fast..."
                              : formData.topic === "Brand & Ads Partner"
                              ? "Share brand name, products or in-app sponsorship goals..."
                              : formData.topic === "Vendor Partnership"
                              ? "Share your station, stall name, or categories..."
                              : "Write your message here..."
                          }
                          value={formData.inquiry}
                          onChange={(e) => {
                            setFormData({ ...formData, inquiry: e.target.value });
                            if (stepError) setStepError(null);
                          }}
                          rows={4}
                          className="w-full px-4 py-3 text-sm font-semibold bg-slate-50/70 focus:bg-white border-slate-200 focus:border-[#16a34a] rounded-2xl resize-none transition-all"
                        />
                      </div>

                      {stepError && <p className="text-xs font-bold text-rose-600 pl-0.5">{stepError}</p>}

                      <div className="pt-1">
                        <OpenAppPillButton
                          type="submit"
                          disabled={isSubmitting}
                          isLoading={isSubmitting}
                          loadingLabel="Sending Message..."
                          icon="send"
                          label="Send Message"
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

            {/* Dual Business Partner Strip — Vendors & Brands */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-7 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-block py-0.5 px-3 rounded-full bg-white/10 border border-white/15 text-emerald-300 font-extrabold text-[10px] mb-2 tracking-widest uppercase">
                    Grow With RailQuick
                  </span>
                  <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                    Onboard Your Brand or Station Store
                  </h3>
                  <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-md font-medium leading-relaxed">
                    List D2C/FMCG products, sponsor ads in the RailQuick App, or supply from a station store.
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                  <Link
                    href="/partner"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-black transition-colors whitespace-nowrap"
                  >
                    <span>Partner with RailQuick</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/vendor"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <span>Become a Vendor</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Warm Red Heart Note Below Contact */}
        <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-slate-200/70 text-center max-w-6xl mx-auto px-4">
          <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-red-50/80 border border-red-200/70 shadow-2xs">
            <span className="text-red-500 text-sm sm:text-base animate-pulse drop-shadow-[0_0_6px_rgba(239,68,68,0.4)]">
              ❤️
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-700">
              Crafted with love in India · Comfort right at your seat.
            </span>
          </div>
        </div>
      </section>

      <Footer />

      <TopSuccessBanner
        open={showSuccessOverlay}
        onClose={() => setShowSuccessOverlay(false)}
        title={`Thanks${submittedSnapshot?.name ? `, ${submittedSnapshot.name}` : ""}!`}
        badge="Sent"
        message={`We received your ${submittedSnapshot?.subReason || submittedSnapshot?.topic || "message"} and will reach out shortly.`}
        highlightDetail={submittedSnapshot?.email ? `Updates to: ${submittedSnapshot.email}` : undefined}
        actionLabel="Done"
      />
    </div>
  );
}
