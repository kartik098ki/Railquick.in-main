"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  Cookie,
  ArrowLeft,
  ShieldCheck,
  Settings,
  BarChart3,
  Lock,
  RefreshCw,
  Mail,
  CheckCircle2,
} from "lucide-react";

export default function CookiesPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-100 selection:text-slate-900">
      <Navbar />

      {/* Header / Hero */}
      <section className="pt-36 sm:pt-40 pb-12 sm:pb-16 relative overflow-hidden bg-gradient-to-b from-emerald-50/40 via-slate-50/50 to-white text-slate-900 border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative text-center">
          <div className="mb-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-800 transition-colors text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
          </div>
          <div className="inline-flex items-center justify-center p-3 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200/60 mb-5 shadow-2xs">
            <Cookie className="w-7 h-7" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 mb-3">
            Cookies Policy
          </h1>
          <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto font-medium">
            Last Updated: <span className="text-slate-900 font-semibold">December 2026</span>
          </p>
        </div>
      </section>

      {/* Main Policy Content */}
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/40 p-6 sm:p-10 lg:p-12 space-y-10 text-slate-700 leading-relaxed">
            <div className="space-y-4">
              <p className="text-base sm:text-lg text-slate-800 font-semibold leading-relaxed">
                This Cookies Policy explains how{" "}
                <strong className="font-black text-slate-900">RailQuick Private Limited</strong>{" "}
                (&ldquo;RailQuick&rdquo;, &ldquo;we&rdquo;, or &ldquo;us&rdquo;) uses cookies, local storage, and similar browser technologies across{" "}
                <Link href="/" className="text-emerald-700 font-bold hover:underline">
                  railquick.in
                </Link>{" "}
                and our passenger / vendor web experience.
              </p>
              <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-sm text-emerald-950 font-medium">
                We use minimal, passenger-first browser storage — strictly to keep PNR searches fast, remember language preferences, prevent spam, and understand site reliability.
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* 1. What Are Cookies */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-slate-900">
                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
                  <Cookie className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  1. What Are Cookies &amp; Local Storage?
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-600">
                Cookies are small text files stored in your browser by websites you visit. Alongside cookies, modern web applications may use{" "}
                <strong className="text-slate-900">localStorage</strong> or{" "}
                <strong className="text-slate-900">sessionStorage</strong> to remember temporary inputs (such as recent train route selections or chosen interface language on the vendor onboarding form) without asking you repeatedly.
              </p>
            </div>

            {/* 2. Categories of Cookies We Use */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-900">
                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
                  <Settings className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  2. Types of Cookies We Use
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                    <Lock className="w-4 h-4 text-[#16a34a]" />
                    <span>Strictly Necessary Cookies</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Essential for core page security, Cloudflare edge protection, rate-limiting protection on PNR lookups, and reliable API communication.
                  </p>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                    <span>Preference &amp; Functional Storage</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Remembers helpful UI state such as selected language (English, Hindi, Hinglish, regional languages) and form step progress so pages load faster.
                  </p>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                    <BarChart3 className="w-4 h-4 text-[#16a34a]" />
                    <span>Performance &amp; Reliability Diagnostics</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Helps us diagnose slow asset loading, measure page speed on mobile networks, and ensure PNR/station routes stay responsive.
                  </p>
                </div>

                <div className="p-5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                    <ShieldCheck className="w-4 h-4 text-[#16a34a]" />
                    <span>No Third-Party Ad Tracking</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    RailQuick never sells browsing history or uses intrusive cross-site advertising trackers against train passengers.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Managing & Disabling Cookies */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                3. How to Manage or Disable Cookies
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                You can view, restrict, or delete cookies anytime inside your browser settings (Chrome, Safari, Firefox, or Edge). Blocking essential security cookies may affect live PNR checks or form submission verification.
              </p>
              <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl text-xs sm:text-sm text-slate-600 space-y-1.5">
                <p><strong className="text-slate-900">Google Chrome:</strong> Settings → Privacy and security → Cookies and other site data</p>
                <p><strong className="text-slate-900">Apple Safari:</strong> Settings → Safari → Advanced / Privacy &amp; Website Data</p>
                <p><strong className="text-slate-900">Microsoft Edge / Firefox:</strong> Settings → Privacy, search, and services / Cookies &amp; Site Data</p>
              </div>
            </div>

            {/* 4. Updates & Contact */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-slate-900">
                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                  4. Updates &amp; Contact Information
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-600">
                We may update this Cookies Policy periodically as RailQuick rolls out new rail features. Please review our full{" "}
                <Link href="/privacy" className="text-emerald-700 font-bold hover:underline">
                  Privacy Policy
                </Link>{" "}
                for complete information about how your data is handled.
              </p>
              <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-5 flex items-center gap-3 text-sm text-slate-700">
                <Mail className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="font-bold text-slate-900">RailQuick Private Limited · Delhi, India</p>
                  <a href="mailto:contact@railquick.in" className="text-emerald-700 font-semibold hover:underline">
                    contact@railquick.in
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
