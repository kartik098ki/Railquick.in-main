"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OpenAppModal from "@/components/OpenAppModal";
import OpenAppPillButton from "@/components/OpenAppPillButton";
import { Train, Home, Search, Headphones, MapPin } from "lucide-react";

export default function NotFound() {
  const router = useRouter();
  const [showOpenAppModal, setShowOpenAppModal] = useState(false);

  useEffect(() => {
    router.prefetch("/app");
  }, [router]);

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      <OpenAppModal isOpen={showOpenAppModal} onClose={() => setShowOpenAppModal(false)} />
      <Navbar />

      <main className="flex-1 flex items-center justify-center pt-32 pb-16 sm:pt-40 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-2xl w-full text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#15803d] text-xs font-black uppercase tracking-wider mb-5">
            <Train className="w-3.5 h-3.5" />
            <span>Error 404 · Page Not Found</span>
          </div>

          <h1 className="text-6xl sm:text-8xl font-black text-slate-900 tracking-tight mb-3">
            404
          </h1>

          <h2 className="text-xl sm:text-3xl font-black text-slate-800 tracking-tight mb-3">
            Looks like this train missed its platform.
          </h2>

          <p className="text-slate-500 text-sm sm:text-base leading-relaxed mb-8 max-w-lg mx-auto font-medium">
            The page you tried to open doesn&apos;t exist on RailQuick. Open the app for seat delivery, track your live train or PNR, or message our team directly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto mb-9 text-left">
            <Link
              href="/"
              className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#16a34a] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <Home className="w-5 h-5 text-slate-700 group-hover:text-white" />
              </div>
              <div>
                <div className="text-sm font-black text-slate-900">Homepage</div>
                <div className="text-xs text-slate-500">10-Min Train Delivery</div>
              </div>
            </Link>

            <Link
              href="/check-train"
              className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#16a34a] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <Search className="w-5 h-5 text-slate-700 group-hover:text-white" />
              </div>
              <div>
                <div className="text-sm font-black text-slate-900">Live Train &amp; PNR</div>
                <div className="text-xs text-slate-500">Track Platform &amp; Running Status</div>
              </div>
            </Link>

            <Link
              href="/cities"
              className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#16a34a] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <MapPin className="w-5 h-5 text-slate-700 group-hover:text-white" />
              </div>
              <div>
                <div className="text-sm font-black text-slate-900">Cities &amp; Stations</div>
                <div className="text-xs text-slate-500">Delhi ANVT &amp; Test Corridors</div>
              </div>
            </Link>

            <Link
              href="/contact"
              className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#16a34a] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <Headphones className="w-5 h-5 text-slate-700 group-hover:text-white" />
              </div>
              <div>
                <div className="text-sm font-black text-slate-900">Contact Us</div>
                <div className="text-xs text-slate-500">Support, Complaints &amp; Inquiries</div>
              </div>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <OpenAppPillButton onClick={() => router.push("/app")} size="md" surface="light" />
            <Link
              href="/contact"
              className="inline-flex items-center justify-center h-[52px] sm:h-[56px] px-6 rounded-[18px] bg-white hover:bg-emerald-50 text-slate-900 font-extrabold text-sm border border-slate-200 border-b-[4px] border-b-slate-300 active:translate-y-0.5 transition-all"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
