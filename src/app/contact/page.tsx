"use client";

import Link from "next/link";
import Footer from "@/components/Footer";
import Logo from "@/components/Logo";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Instagram,
  Linkedin,
  Mail,
  ArrowLeft,
  ArrowRight,
  MessageSquareWarning,
  Headphones,
  UserCheck,
  Store,
  Sparkles,
} from "lucide-react";
import SmartContactInput from "@/components/SmartContactInput";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import TopSuccessBanner from "@/components/TopSuccessBanner";
import { parseEmailOrIndianPhone } from "@/lib/contactInput";

const TOPIC_OPTIONS = [
  {
    id: "Complaint",
    label: "Complaint",
    sub: "Order issue, delay, or refund help",
    icon: MessageSquareWarning,
  },
  {
    id: "Contact Support",
    label: "Contact Us",
    sub: "General questions & station availability",
    icon: Headphones,
  },
  {
    id: "Contact Founder",
    label: "Contact Founder",
    sub: "Reach Kartik Guleria & Founding Team",
    icon: UserCheck,
  },
  {
    id: "Vendor Partnership",
    label: "Vendor Partner",
    sub: "Supply snacks, meds or station kiosks",
    icon: Store,
  },
  {
    id: "Feedback & Ideas",
    label: "Feedback & Ideas",
    sub: "Share suggestions or join our mission",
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
    "Delivery pricing & MRP",
    "General inquiry",
  ],
  "Contact Founder": [
    "Strategic partnership",
    "Railways / Pilot corridor",
    "Media or Investor note",
    "Direct feedback",
  ],
  "Vendor Partnership": [
    "How to fill vendor form",
    "Platform vendor / Stall",
    "Packed food & Bisleri supply",
    "OTC pharmacy partner",
    "City special items",
  ],
  "Feedback & Ideas": [
    "Feature Request",
    "New Station Suggestion",
    "Product / Item Idea",
    "Test Phase Feedback",
    "Join RailQuick Team",
    "App Experience",
  ],
};

import OpenAppModal from "@/components/OpenAppModal";
import CheckPnrModal from "@/components/CheckPnrModal";
import TicketPnrButton from "@/components/TicketPnrButton";
import Navbar from "@/components/Navbar";

const CONTACT_API = '/api/contact';

async function submitToSheetDB(data: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch(CONTACT_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    const resData = await response.json().catch(() => ({}));
    if (response.ok && resData.success === true) {
      return { ok: true };
    }
    return {
      ok: false,
      error: resData.message || resData.error || 'Could not save your message to Supabase. Please try again.',
    };
  } catch {
    return {
      ok: false,
      error: 'Could not reach RailQuick servers right now. Please check your connection and try again.',
    };
  }
}

const contactMethods = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    title: 'General Support',
    value: 'contact@railquick.in',
    href: 'mailto:contact@railquick.in',
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'Location',
    value: 'Delhi, India',
    href: '#',
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
];

const founders = [
  {
    name: 'Kartik Guleria',
    image: '/images/kartik.png',
    email: 'kartik@railquick.in',
    linkedin: 'https://www.linkedin.com/in/kartikguleria1/',
    gradient: 'from-blue-600 to-indigo-500',
  },
  {
    name: 'Harshit Sinha',
    image: '/images/harshit.png',
    email: 'sinhah166@gmail.com',
    linkedin: 'https://www.linkedin.com/in/harshit-sinha-3833172a1/',
    gradient: 'from-purple-500 to-pink-400',
  },
  {
    name: 'Avni Porwal',
    image: '/images/avni_latest.jpg',
    email: 'avni@railquick.in',
    linkedin: 'https://www.linkedin.com/in/avni-porwal-1974a5379/',
    gradient: 'from-orange-500 to-amber-400',
  },
];

export default function ContactPage() {
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: '',
    subReason: '',
    orderRef: '',
    inquiry: '',
  });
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

  useEffect(() => {
    const handleScroll = () => setHeaderScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setStepError(null);
    setSlideDir(next >= contactStep ? 1 : -1);
    setContactStep(next);
  };

  const handleStepNext = () => {
    if (contactStep === 1) {
      if (!formData.name.trim()) {
        setStepError('Please enter your name to continue.');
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
            ? 'Please enter a valid 10-digit Indian mobile number.'
            : 'Please enter a valid email address or 10-digit mobile number.'
        );
        return;
      }
      goToStep(3);
      return;
    }

    if (contactStep === 3) {
      if (!formData.topic) {
        setStepError('Please select what you are reaching out for.');
        return;
      }
      goToStep(4);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.inquiry.trim()) {
      setStepError('Please write your message before sending.');
      return;
    }

    setStepError(null);
    setIsSubmitting(true);
    try {
      const parsed = parseEmailOrIndianPhone(formData.email);
      const contactTag = parsed.isPhone
        ? `Phone: ${parsed.displayLabel}`
        : `Email: ${parsed.displayLabel}`;
      const enrichedInquiry = [
        `[${formData.topic || 'General Contact'}${formData.subReason ? ` — ${formData.subReason}` : ''}] ${contactTag}`,
        formData.orderRef.trim() ? `Order / PNR: ${formData.orderRef.trim()}` : null,
        formData.inquiry.trim(),
      ]
        .filter(Boolean)
        .join('\n');

      const snap = {
        name: formData.name.trim(),
        email: parsed.displayLabel,
        rawContact: formData.email.trim(),
        topic: formData.topic || 'General Contact',
        subReason: formData.subReason,
      };

      const result = await submitToSheetDB({
        name: snap.name,
        email: snap.rawContact,
        inquiry: enrichedInquiry,
      });
      if (result.ok) {
        setSubmittedSnapshot(snap);
        setFormData({ name: '', email: '', topic: '', subReason: '', orderRef: '', inquiry: '' });
        setContactStep(1);
        setShowSuccessOverlay(true);
      } else {
        const msg = result.error || 'Failed to save your message. Please try again.';
        setStepError(msg);
        toast({ title: 'Message Not Sent', description: msg, variant: 'destructive' });
      }
    } catch {
      const msg = 'Could not reach RailQuick servers. Please try again.';
      setStepError(msg);
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    }
    setIsSubmitting(false);
  };

  const [showCheckPnrModal, setShowCheckPnrModal] = useState(false);

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-blue-100 selection:text-blue-900">
      <OpenAppModal isOpen={showOpenAppModal} onClose={() => setShowOpenAppModal(false)} />
      <CheckPnrModal isOpen={showCheckPnrModal} onClose={() => setShowCheckPnrModal(false)} />

      {/* Unified Navigation */}
      <Navbar onOpenPnrModal={() => setShowCheckPnrModal(true)} />

      {/* Hero */}
      <section className="pt-[138px] pb-9 sm:pt-[156px] sm:pb-12 lg:pt-[172px] lg:pb-14 relative overflow-hidden">
        {/* Abstract Backgrounds */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-br from-blue-100/40 to-indigo-100/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none md:scale-125 md:opacity-70 transition-all duration-1000" />
        <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-purple-100/30 to-pink-100/20 rounded-full blur-3xl -translate-x-1/3 pointer-events-none md:scale-150 md:opacity-50 transition-all duration-1000" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/80 backdrop-blur-sm rounded-full border border-slate-200 shadow-sm mb-4 sm:mb-8 hover:shadow-md transition-shadow cursor-default md:px-6 md:py-2 md:shadow-md md:border-blue-100/50"
          >
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold text-slate-700 md:text-base md:text-slate-800 md:font-bold tracking-wide">We&apos;re here to help</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[31px] sm:text-5xl lg:text-7xl font-black text-slate-900 mb-3 sm:mb-6 tracking-tight px-2 sm:px-4 whitespace-nowrap"
          >
            Contact <span className="text-blue-600">RailQuick</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-sm sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Have a question, feedback, or want to partner with us? Reach out directly or drop us a message below.
          </motion.p>
        </div>
      </section>

      {/* Main Content — Sculpted Rounded Container Transition */}
      <section className="pt-8 sm:pt-12 pb-24 lg:pb-32 bg-gradient-to-b from-[#f3faf6] via-[#f8fbfa] to-white border-t border-emerald-200/80 rounded-t-[30px] sm:rounded-t-[44px] shadow-[0_-10px_30px_rgba(22,163,74,0.05)] relative z-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">

            {/* Left on Desktop / Second on Mobile: Side-by-Side Get In Touch (Left) & Founder Access (Right) on Phone */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-2 lg:order-1 lg:col-span-5 space-y-6 lg:space-y-10"
            >
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-10 items-start">
                {/* Compact Get In Touch (Left Side on Phone View) */}
                <div className="space-y-2.5 lg:space-y-6">
                  <h3 className="text-base sm:text-xl md:text-3xl font-black text-slate-900 tracking-tight">
                    Get in touch
                  </h3>
                  <div className="grid gap-2.5 lg:gap-5">
                    {contactMethods.map((method, index) => (
                      <a
                        key={index}
                        href={method.href}
                        className="group flex flex-col sm:flex-row sm:items-center gap-2 lg:gap-4 p-3 lg:p-6 bg-white rounded-2xl lg:rounded-[1.8rem] border border-slate-200/80 shadow-xs lg:hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] lg:hover:-translate-y-1 hover:border-blue-200 transition-all"
                      >
                        <div className={`w-8 h-8 lg:w-12 lg:h-12 rounded-xl ${method.bg} ${method.color} flex items-center justify-center shrink-0`}>
                          {method.icon}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10.5px] lg:text-sm font-bold text-slate-500 uppercase tracking-wider">
                            {method.title}
                          </p>
                          <p className="text-xs sm:text-sm lg:text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors break-all lg:break-normal">
                            {method.value}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Compact Direct Founder Access (Right Side on Phone View) */}
                <div className="space-y-2.5 lg:space-y-6">
                  <h3 className="text-base sm:text-xl md:text-3xl font-black text-slate-900 tracking-tight">
                    Founder Access
                  </h3>
                  <div className="grid gap-2 lg:gap-4">
                    {founders.map((founder, index) => (
                      <div
                        key={index}
                        className="group relative overflow-hidden flex items-center gap-2.5 lg:gap-5 p-2.5 lg:p-5 bg-white rounded-2xl lg:rounded-[1.8rem] border border-slate-200/80 shadow-xs lg:hover:shadow-[0_18px_40px_rgb(0,0,0,0.09)] lg:hover:-translate-y-1 transition-all"
                      >
                        <div className={`flex-shrink-0 w-9 h-9 lg:w-16 lg:h-16 bg-gradient-to-br ${founder.gradient} rounded-xl lg:rounded-2xl flex items-center justify-center overflow-hidden p-0.5`}>
                          <div className="w-full h-full bg-white rounded-[10px] lg:rounded-[14px] overflow-hidden">
                            <img
                              src={founder.image}
                              alt={founder.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-black text-slate-900 text-[11.5px] lg:text-lg truncate">
                            {founder.name}
                          </p>
                          <div className="flex items-center gap-2 lg:gap-4 mt-0.5 lg:mt-1.5">
                            {founder.email && (
                              <a
                                href={`mailto:${founder.email}`}
                                className="text-[10.5px] lg:text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1"
                              >
                                <Mail className="w-3 h-3 lg:w-4 lg:h-4" />
                                <span className="hidden sm:inline">Email</span>
                              </a>
                            )}
                            {founder.linkedin && (
                              <a
                                href={founder.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10.5px] lg:text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1"
                              >
                                <Linkedin className="w-3 h-3 lg:w-4 lg:h-4 text-[#0077b5]" strokeWidth={2.5} />
                                <span className="hidden sm:inline">LinkedIn</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <h3 className="text-base sm:text-xl font-bold text-slate-900 mb-3 sm:mb-5">Follow Us</h3>
                <div className="flex gap-3">
                  {[
                    {
                      href: 'https://www.linkedin.com/company/railquick/?viewAsMember=true', icon: (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                      )
                    },
                    {
                      href: 'https://www.instagram.com/railquick/', icon: <Instagram className="w-5 h-5" />
                    },
                  ].map((social, i) => (
                    <a
                      key={i}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-11 h-11 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-900 hover:text-white hover:border-slate-900 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right on Desktop / First on Mobile: Send us a message Box */}
            <div className="order-1 lg:order-2 lg:col-span-7 space-y-6 sm:space-y-8">

              {/* Send us a message form card — Multi-Step Sliding Interactive Flow */}
              <div className="bg-gradient-to-br from-white via-slate-50/60 to-white rounded-[2.5rem] border border-slate-200/90 shadow-[0_12px_40px_-10px_rgba(15,23,42,0.06)] p-6 sm:p-8 lg:p-10 pb-6 sm:pb-6 lg:pb-8 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-200/80 rounded-full text-[11px] font-black text-slate-800 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Direct Team Inbox
                  </span>
                  <span className="text-[11px] font-black text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full">
                    Step {contactStep} of 4
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 mb-5">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-0.5">
                      {contactStep === 1
                        ? "What's your name?"
                        : contactStep === 2
                        ? 'Your contact details'
                        : contactStep === 3
                        ? 'What is this regarding?'
                        : formData.topic === 'Complaint'
                        ? 'Share your complaint'
                        : formData.topic === 'Contact Founder'
                        ? 'Message for our Founder'
                        : 'Write your message'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">
                      {contactStep === 1
                        ? 'Our founders and team read every message and respond promptly.'
                        : contactStep === 2
                        ? 'Enter your email address or 10-digit mobile number so we can reply quickly.'
                        : contactStep === 3
                        ? 'Pick a category to route your note to the right person.'
                        : `Category: ${formData.topic || 'General Contact'}`}
                    </p>
                  </div>

                  {contactStep > 1 && (
                    <button
                      type="button"
                      onClick={() => goToStep((contactStep - 1) as 1 | 2 | 3 | 4)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 shrink-0 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    if (contactStep < 4) {
                      e.preventDefault();
                      handleStepNext();
                    } else {
                      handleSubmit(e);
                    }
                  }}
                  className="overflow-hidden"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {contactStep === 1 && (
                      <motion.div
                        key="contact-step-1"
                        initial={{ opacity: 0, x: slideDir > 0 ? 32 : -32 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: slideDir > 0 ? -32 : 32 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                            Your Full Name
                          </label>
                          <Input
                            type="text"
                            placeholder="Enter full name"
                            value={formData.name}
                            onChange={(e) => {
                              setFormData({ ...formData, name: e.target.value });
                              if (stepError) setStepError(null);
                            }}
                            className="w-full h-13 px-4 text-sm font-semibold bg-white border-slate-200/90 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 rounded-2xl transition-all shadow-2xs"
                          />
                        </div>

                        {stepError && (
                          <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>
                        )}

                        <div className="flex justify-center sm:block">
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

                    {contactStep === 2 && (
                      <motion.div
                        key="contact-step-2"
                        initial={{ opacity: 0, x: slideDir > 0 ? 32 : -32 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: slideDir > 0 ? -32 : 32 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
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

                        {stepError && (
                          <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>
                        )}

                        <div className="flex justify-center sm:block">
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

                    {contactStep === 3 && (
                      <motion.div
                        key="contact-step-3"
                        initial={{ opacity: 0, x: slideDir > 0 ? 32 : -32 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: slideDir > 0 ? -32 : 32 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-3"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {TOPIC_OPTIONS.map((opt) => {
                            const Icon = opt.icon;
                            const isSelected = formData.topic === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setFormData({ ...formData, topic: opt.id, subReason: '' });
                                  goToStep(4);
                                }}
                                className={`group px-2.5 py-2.5 rounded-xl border text-left transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
                                  isSelected
                                    ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                                    : 'bg-white border-slate-200/90 hover:border-blue-400 hover:bg-blue-50/30'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                    isSelected
                                      ? 'bg-[#16a34a] text-white'
                                      : 'bg-slate-100 text-slate-700 group-hover:bg-blue-100 group-hover:text-blue-700'
                                  }`}
                                >
                                  <Icon className="w-3.5 h-3.5" />
                                </span>
                                <span className="text-[11px] sm:text-xs font-extrabold text-slate-900 leading-tight whitespace-nowrap">
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {stepError && (
                          <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>
                        )}
                      </motion.div>
                    )}

                    {contactStep === 4 && (
                      <motion.div
                        key="contact-step-4"
                        initial={{ opacity: 0, x: slideDir > 0 ? 32 : -32 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: slideDir > 0 ? -32 : 32 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2 pl-1">
                            Select Specific Issue / Topic
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {(SUB_REASON_OPTIONS[formData.topic] || SUB_REASON_OPTIONS["Contact Support"]).map((chip) => {
                              const activeChip = formData.subReason === chip;
                              return (
                                <button
                                  key={chip}
                                  type="button"
                                  onClick={() => {
                                    setFormData({ ...formData, subReason: chip });
                                    if (stepError) setStepError(null);
                                  }}
                                  className={`px-3.5 py-2 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                                    activeChip
                                      ? 'bg-[#16a34a] text-white border-[#15803d] shadow-xs'
                                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40'
                                  }`}
                                >
                                  {chip}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {formData.topic === 'Complaint' && (
                          <div>
                            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                              Order / PNR Reference (Optional)
                            </label>
                            <Input
                              type="text"
                              placeholder="e.g. #RQ-4829 or 10-digit PNR"
                              value={formData.orderRef}
                              onChange={(e) => setFormData({ ...formData, orderRef: e.target.value })}
                              className="w-full h-11 px-4 text-sm font-semibold bg-white border-slate-200/90 focus:border-slate-900 rounded-xl transition-all shadow-2xs"
                            />
                          </div>
                        )}

                        {formData.topic === 'Vendor Partnership' && (
                          <div className="rounded-2xl bg-[#f4fbf7] border border-emerald-200/90 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-black text-[#15803d]">
                                Want to become an official partner right away?
                              </p>
                              <p className="text-[11.5px] text-slate-600 font-medium mt-0.5">
                                Fill our quick onboarding form and our team will contact you directly, or drop your query below.
                              </p>
                            </div>
                            <Link
                              href="/vendor"
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-b from-white via-white to-[#f1fdf5] hover:to-[#e5faed] text-[#09120c] font-black text-xs border border-emerald-300 border-b-[3px] border-b-[#15803d] active:border-b-[1px] active:translate-y-[1.5px] shadow-2xs transition-all shrink-0"
                            >
                              <span>Fill the Form</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#16a34a]" />
                            </Link>
                          </div>
                        )}

                        {formData.topic === 'Feedback & Ideas' && (
                          <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 px-3.5 py-2.5 text-[11.5px] text-slate-600 font-medium">
                            <strong className="font-black text-slate-900">
                              {formData.subReason === 'Feature Request'
                                ? 'Feature Request:'
                                : 'Product & Station Ideas:'}
                            </strong>{" "}
                            Tell us what feature, essential item, or station launch you want next — our product team reads every submission.
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5 pl-1">
                            {formData.topic === 'Complaint'
                              ? 'Describe your complaint'
                              : formData.topic === 'Contact Founder'
                              ? 'Message for Kartik Guleria'
                              : formData.topic === 'Vendor Partnership'
                              ? 'Your Shop / Station Inquiry'
                              : formData.topic === 'Feedback & Ideas'
                              ? formData.subReason === 'Feature Request'
                                ? 'Describe Your Feature Request'
                                : 'Share Your Idea or Feedback'
                              : 'Your Message'}
                          </label>
                          <Textarea
                            placeholder={
                              formData.topic === 'Complaint'
                                ? 'Tell us what went wrong so we can resolve it fast...'
                                : formData.topic === 'Vendor Partnership'
                                ? 'Share your station, stall name, or categories — or use Fill the Form above...'
                                : formData.topic === 'Feedback & Ideas'
                                ? 'Describe the feature, product, or route improvement you would love...'
                                : 'Write your message here...'
                            }
                            value={formData.inquiry}
                            onChange={(e) => {
                              setFormData({ ...formData, inquiry: e.target.value });
                              if (stepError) setStepError(null);
                            }}
                            rows={4}
                            className="w-full px-4 py-3 text-sm font-semibold bg-white border-slate-200/90 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 rounded-2xl resize-none transition-all shadow-2xs"
                          />
                        </div>

                        {stepError && (
                          <p className="text-xs font-bold text-rose-600 pl-1">{stepError}</p>
                        )}

                        <div className="flex justify-center sm:block">
                          <OpenAppPillButton
                            type="submit"
                            disabled={isSubmitting}
                            isLoading={isSubmitting}
                            loadingLabel="Sending Message..."
                            icon="send"
                            label="Send Message"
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

              {/* Mobile-Only Compact One-Line Vendor CTA Strip */}
              <div className="sm:hidden bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-lg">
                <span className="text-xs font-bold text-slate-100 truncate">
                  Sell on trains &amp; platforms
                </span>
                <Link href="/vendor" className="shrink-0">
                  <span className="inline-flex items-center gap-1.5 h-9 pl-1.5 pr-3 rounded-xl bg-gradient-to-b from-white via-white to-[#f1fdf5] hover:to-[#e5faed] text-[#09120c] font-black text-xs border border-emerald-300/90 border-b-[3px] border-b-[#15803d] active:border-b-[1px] active:translate-y-[1.5px] shadow-xs transition-all">
                    <span className="w-5 h-5 rounded-md bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white flex items-center justify-center">
                      <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                    </span>
                    <span>Become a Vendor</span>
                  </span>
                </Link>
              </div>

              {/* Desktop / Tablet Become a Vendor CTA Box */}
              <div className="hidden sm:block bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 sm:p-10 text-center relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
                
                <div className="relative z-10 flex flex-col items-center">
                  <span className="inline-block py-1 px-3.5 rounded-full bg-white/10 border border-white/15 text-emerald-300 font-bold text-xs mb-3 tracking-widest uppercase">Vendor Network</span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white mb-3 tracking-tight">Sell with RailQuick</h3>
                  <p className="text-slate-300 text-xs sm:text-sm mb-6 max-w-lg mx-auto font-medium leading-relaxed">
                    Join our network of verified vendors and reach thousands of train travelers directly at platforms and running trains.
                  </p>
                  <Link href="/vendor" className="inline-block">
                    <OpenAppPillButton icon="arrow" label="Become a Vendor" size="md" />
                  </Link>
                </div>
              </div>

            </div>
          </div>

          {/* Warm Red Heart Note Below Contact */}
          <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-slate-200/70 text-center">
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-red-50/80 border border-red-200/70 shadow-2xs">
              <span className="text-red-500 text-sm sm:text-base animate-pulse drop-shadow-[0_0_6px_rgba(239,68,68,0.4)]">
                ❤️
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-700">
                Crafted with love in India · Comfort right at your seat.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Top Slide-Down Contact Confirmation Pill (Light, non-blocking) */}
      <TopSuccessBanner
        open={showSuccessOverlay}
        onClose={() => setShowSuccessOverlay(false)}
        title={`Thanks${submittedSnapshot?.name ? `, ${submittedSnapshot.name}` : ""}!`}
        badge="Sent"
        message={`We received your ${submittedSnapshot?.subReason || submittedSnapshot?.topic || "message"} and will reach out shortly.`}
        highlightDetail={submittedSnapshot?.email ? `Updates to: ${submittedSnapshot.email}` : undefined}
        actionLabel="Done"
      />
    </div >
  );
}
