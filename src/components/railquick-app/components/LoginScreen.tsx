import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { signInWithGoogleOAuth } from '../lib/supabase';
import { LegalPolicySheet } from './LegalPolicySheet';

interface MarqueeCardItem {
  name: string;
  img: string;
  sizeClass: string;
  bgClass: string;
  imgScaleClass?: string;
}

const ROW_1_ITEMS: MarqueeCardItem[] = [
  {
    name: 'Bisleri 1L',
    img: '/products/bisleri-1l.png',
    sizeClass: 'w-[clamp(86px,13.5dvh,118px)] h-[clamp(96px,15.5dvh,138px)]',
    bgClass: 'bg-gradient-to-b from-[#DDE7EC] via-[#E8EFF2] to-[#D4E0E7]',
    imgScaleClass: 'h-[88%] w-[86%]',
  },
  {
    name: "Lay's Magic Masala",
    img: '/products/lays-magic-masala.png',
    sizeClass: 'w-[clamp(106px,16.5dvh,144px)] h-[clamp(90px,14dvh,122px)]',
    bgClass: 'bg-gradient-to-br from-[#EAE6DF] via-[#F2EFEA] to-[#DFD8CE]',
    imgScaleClass: 'h-[88%] w-[88%]',
  },
  {
    name: 'Dolo 650mg',
    img: '/products/dolo-650.png',
    sizeClass: 'w-[clamp(98px,15.5dvh,134px)] h-[clamp(96px,15dvh,134px)]',
    bgClass: 'bg-gradient-to-b from-[#DFE7EC] via-[#EDF2F5] to-[#D4DFE6]',
    imgScaleClass: 'h-[86%] w-[88%]',
  },
  {
    name: 'Kurkure Munch',
    img: '/products/kurkure-masala-munch.png',
    sizeClass: 'w-[clamp(92px,14.5dvh,126px)] h-[clamp(98px,15.5dvh,138px)]',
    bgClass: 'bg-gradient-to-br from-[#EFE8DF] via-[#F6F1EA] to-[#E5D9CA]',
    imgScaleClass: 'h-[88%] w-[88%]',
  },
  {
    name: 'Red Bull',
    img: '/products/red-bull.png',
    sizeClass: 'w-[clamp(82px,13dvh,112px)] h-[clamp(94px,14.8dvh,132px)]',
    bgClass: 'bg-gradient-to-b from-[#DCE3EC] via-[#E9EEF4] to-[#D0DAE7]',
    imgScaleClass: 'h-[90%] w-[84%]',
  },
  {
    name: 'Pampers Pants',
    img: '/products/pampers-diapers.png',
    sizeClass: 'w-[clamp(104px,16dvh,142px)] h-[clamp(92px,14.5dvh,128px)]',
    bgClass: 'bg-gradient-to-br from-[#E2ECE9] via-[#EEF5F2] to-[#D4E4DF]',
    imgScaleClass: 'h-[88%] w-[88%]',
  },
];

const ROW_2_ITEMS: MarqueeCardItem[] = [
  {
    name: 'Saridon Strip',
    img: '/products/saridon.png',
    sizeClass: 'w-[clamp(84px,13.2dvh,114px)] h-[clamp(94px,15dvh,132px)]',
    bgClass: 'bg-gradient-to-br from-[#EBE5DE] via-[#F4F0EB] to-[#DFD6CB]',
    imgScaleClass: 'h-[88%] w-[86%]',
  },
  {
    name: 'Maggi Cuppa',
    img: '/products/maggi-cuppa.png',
    sizeClass: 'w-[clamp(100px,15.8dvh,138px)] h-[clamp(102px,16.2dvh,144px)]',
    bgClass: 'bg-gradient-to-b from-[#E5E9EC] via-[#F0F3F5] to-[#D8DFE4]',
    imgScaleClass: 'h-[88%] w-[86%]',
  },
  {
    name: 'Dettol Sanitizer',
    img: '/products/dettol-sanitizer.png',
    sizeClass: 'w-[clamp(96px,15dvh,130px)] h-[clamp(96px,15dvh,134px)]',
    bgClass: 'bg-gradient-to-br from-[#E3ECE6] via-[#EFF5F1] to-[#D4E3DA]',
    imgScaleClass: 'h-[88%] w-[88%]',
  },
  {
    name: 'Strepsils',
    img: '/products/strepsils-orange.png',
    sizeClass: 'w-[clamp(98px,15.4dvh,134px)] h-[clamp(100px,15.8dvh,140px)]',
    bgClass: 'bg-gradient-to-br from-[#EFE7DD] via-[#F6F1EA] to-[#E6D9CA]',
    imgScaleClass: 'h-[86%] w-[88%]',
  },
  {
    name: 'Dairy Milk',
    img: '/products/dairy-milk.png',
    sizeClass: 'w-[clamp(86px,13.6dvh,118px)] h-[clamp(98px,15.5dvh,138px)]',
    bgClass: 'bg-gradient-to-b from-[#E4E1EB] via-[#EFEDF4] to-[#D7D2E3]',
    imgScaleClass: 'h-[90%] w-[86%]',
  },
  {
    name: 'boAt USB-C',
    img: '/products/boat-usbc.png',
    sizeClass: 'w-[clamp(94px,14.8dvh,128px)] h-[clamp(94px,14.8dvh,130px)]',
    bgClass: 'bg-gradient-to-b from-[#E3E7EC] via-[#EFF2F5] to-[#D5DCE3]',
    imgScaleClass: 'h-[88%] w-[88%]',
  },
];

const ROW_3_ITEMS: MarqueeCardItem[] = [
  {
    name: 'Electral ORS',
    img: '/products/electral-ors.png',
    sizeClass: 'w-[clamp(92px,14.5dvh,126px)] h-[clamp(94px,15dvh,132px)]',
    bgClass: 'bg-gradient-to-br from-[#E3ECE7] via-[#EFF5F2] to-[#D4E2DA]',
    imgScaleClass: 'h-[86%] w-[88%]',
  },
  {
    name: 'Haldiram Bhujia',
    img: '/products/haldiram-aloo-bhujia.png',
    sizeClass: 'w-[clamp(102px,16dvh,140px)] h-[clamp(100px,15.8dvh,142px)]',
    bgClass: 'bg-gradient-to-br from-[#ECE4DA] via-[#F4EFE8] to-[#E2D6C8]',
    imgScaleClass: 'h-[90%] w-[88%]',
  },
  {
    name: 'Paper Boat',
    img: '/products/paper-boat-aamras.png',
    sizeClass: 'w-[clamp(98px,15.4dvh,132px)] h-[clamp(102px,16.2dvh,144px)]',
    bgClass: 'bg-gradient-to-b from-[#EFEAE0] via-[#F7F3EC] to-[#E5DDD0]',
    imgScaleClass: 'h-[90%] w-[86%]',
  },
  {
    name: 'Disprin',
    img: '/products/disprin.png',
    sizeClass: 'w-[clamp(86px,13.5dvh,116px)] h-[clamp(96px,15.2dvh,134px)]',
    bgClass: 'bg-gradient-to-b from-[#DEE6EE] via-[#ECF1F6] to-[#D0DCE8]',
    imgScaleClass: 'h-[88%] w-[84%]',
  },
  {
    name: 'Colgate Kit',
    img: '/products/colgate-travel.png',
    sizeClass: 'w-[clamp(100px,15.8dvh,138px)] h-[clamp(92px,14.5dvh,128px)]',
    bgClass: 'bg-gradient-to-br from-[#E9EAEF] via-[#F3F4F7] to-[#DCDEE6]',
    imgScaleClass: 'h-[86%] w-[90%]',
  },
  {
    name: 'Power Bank',
    img: '/products/powerbank.png',
    sizeClass: 'w-[clamp(88px,13.8dvh,118px)] h-[clamp(98px,15.6dvh,138px)]',
    bgClass: 'bg-gradient-to-b from-[#E5E7EB] via-[#F1F3F5] to-[#D7DBE0]',
    imgScaleClass: 'h-[88%] w-[86%]',
  },
];

function MarqueeTile({ item }: { item: MarqueeCardItem }) {
  return (
    <div
      className={`${item.sizeClass} shrink-0 rounded-[22px] ${item.bgClass} border border-black/[0.04] shadow-[0_6px_18px_rgba(15,23,42,0.07)] flex items-center justify-center p-2 mx-1.5 relative overflow-hidden select-none`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_20%,rgba(255,255,255,0.65),transparent_65%)]" />
      <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[66%] h-2.5 rounded-full bg-black/15 blur-[4px]" />
      <img
        src={item.img}
        alt={item.name}
        loading="eager"
        className={`relative z-10 ${item.imgScaleClass || 'w-[86%] h-[86%]'} object-contain drop-shadow-[0_8px_12px_rgba(15,23,42,0.16)]`}
      />
    </div>
  );
}

export const LoginScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  useEffect(() => {
    const onExchanging = () => {
      setLoading(true);
      setErrorMsg(null);
    };
    const onDone = () => {
      setLoading(false);
    };
    const onAuthErr = (ev: Event) => {
      const msg = (ev as CustomEvent<string>).detail;
      setLoading(false);
      if (msg) setErrorMsg(msg);
    };
    window.addEventListener('railquick:oauth-exchanging', onExchanging);
    window.addEventListener('railquick:oauth-done', onDone);
    window.addEventListener('railquick:oauth-error', onAuthErr);

    // Web safety watchdog: clear spinner if browser popup/redirect stalls
    const webWatchdog = loading
      ? setTimeout(() => setLoading(false), 12000)
      : null;

    return () => {
      window.removeEventListener('railquick:oauth-exchanging', onExchanging);
      window.removeEventListener('railquick:oauth-done', onDone);
      window.removeEventListener('railquick:oauth-error', onAuthErr);
      if (webWatchdog) clearTimeout(webWatchdog);
    };
  }, [loading]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    const { error } = await signInWithGoogleOAuth();
    if (error) {
      setErrorMsg(
        error.message || 'Unable to start Google Sign-In. Please check Supabase Google OAuth configuration.'
      );
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
      className="h-dvh max-h-dvh w-full bg-white flex flex-col justify-between overflow-hidden relative"
    >
      {/* Top 3-Row Staggered Collage Marquee — adapts safely to Android status bar & notch across screen heights */}
      <div className="relative pt-safe-3 pb-4 flex-1 min-h-0 flex flex-col justify-evenly gap-[clamp(8px,1.4dvh,16px)] overflow-hidden bg-gradient-to-b from-[#F5F7F9] via-white to-white">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-white/85 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-white/85 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-white/80 to-transparent z-10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent z-10" />

        <div className="overflow-hidden w-full shrink-0">
          <div className="animate-marquee-ltr items-end">
            {[...ROW_1_ITEMS, ...ROW_1_ITEMS].map((item, idx) => (
              <MarqueeTile key={`r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="overflow-hidden w-full shrink-0">
          <div className="animate-marquee-rtl items-center">
            {[...ROW_2_ITEMS, ...ROW_2_ITEMS].map((item, idx) => (
              <MarqueeTile key={`r2-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="overflow-hidden w-full shrink-0">
          <div className="animate-marquee-ltr-slow items-start">
            {[...ROW_3_ITEMS, ...ROW_3_ITEMS].map((item, idx) => (
              <MarqueeTile key={`r3-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Auth Sheet — always pinned 100% visible above the fold with phone safe-area clearance */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="relative z-20 shrink-0 -mt-3 bg-white rounded-t-[30px] px-5 pt-3.5 pb-safe-5 shadow-[0_-16px_42px_rgba(15,23,42,0.08)] border-t border-slate-100"
      >
        <div aria-hidden="true" className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3" />
        <h1 className="text-center text-[clamp(18px,5vw,23px)] font-black tracking-[-0.03em] text-[#0E2925] leading-[1.15] whitespace-nowrap">
          Need Emergency? RailQuick it.
        </h1>
        <p className="text-center text-[12.5px] text-slate-500 mt-1.5 font-bold tracking-tight">
          Get 1,000+ products at your seat in minutes
        </p>

        {errorMsg && (
          <div className="mt-3 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-700 font-medium">
            {errorMsg}
          </div>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleGoogleLogin}
          disabled={loading}
          className="mt-5 w-full h-[52px] rounded-2xl bg-white border border-slate-200 border-b-[3px] border-b-slate-300/90 shadow-[0_4px_16px_rgba(15,23,42,0.06)] hover:bg-slate-50 active:bg-slate-100 flex items-center justify-center gap-3 text-[15.5px] font-bold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-[#0C831F]" />
              <span>Connecting to Google...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </motion.button>

        <p className="mt-4 text-center text-[11.5px] text-slate-400 leading-relaxed">
          By continuing, you agree to our{' '}
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="underline text-slate-600 font-semibold cursor-pointer"
          >
            Terms
          </button>{' '}
          and{' '}
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="underline text-slate-600 font-semibold cursor-pointer"
          >
            Privacy Policy
          </button>
          .
        </p>
      </motion.div>

      <LegalPolicySheet mode={legalModal} onClose={() => setLegalModal(null)} />
    </motion.div>
  );
};
