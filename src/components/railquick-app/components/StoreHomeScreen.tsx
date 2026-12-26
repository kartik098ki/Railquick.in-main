import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronDown,
  User as UserIcon,
  ShoppingBag,
  Droplets,
  Cookie,
  Pill,
  Headphones,
  Sparkles,
  Plus,
  Minus,
  Star,
  Clock,
  ArrowRight,
  TrainFront,
  X,
  CheckCircle2,
  Package,
  Send,
  Loader2,
  MapPin,
  ChevronRight,
  Navigation,
  Lock,
  Heart,
  ShieldCheck,
  Mic,
  ChevronUp,
  RotateCcw,
  Zap,
  Flame,
  ArrowUpRight,
  ArrowLeft,
  Moon,
} from 'lucide-react';
import type {
  AppTheme,
  CartItem,
  CategoryItem,
  FeaturedSpotlightItem,
  JourneyContext,
  OrderRecord,
  ProductItem,
  StoreSettings,
  StoreTab,
  UserLocationInfo,
  UserProfile,
} from '../types';
import { BlinkitOrderTracker } from './BlinkitOrderTracker';
import { useBackHandler } from '../lib/backHandler';
import { apiFetch } from '../lib/api';
import { submitProductSuggestionDirect } from '../lib/analytics';
import type { AnvtCutoffState } from '../lib/anvtTimer';
import { groupItemsForDisplay } from '../lib/orderCategorizer';
import { isCapacitorNative, nativeSpeechRecognition, shouldUseDirectSupabase } from '../lib/supabase';

interface StoreHomeScreenProps {
  theme: AppTheme;
  user: UserProfile;
  journey: JourneyContext;
  storeSettings: StoreSettings;
  anvtCutoff?: AnvtCutoffState;
  categories: CategoryItem[];
  products: ProductItem[];
  spotlights?: FeaturedSpotlightItem[];
  cart: Record<string, CartItem>;
  orders: OrderRecord[];
  activeTab: StoreTab;
  isCheckoutOpen?: boolean;
  onTabChange: (tab: StoreTab) => void;
  onAddToCart: (product: ProductItem) => void;
  onRemoveFromCart: (productId: string) => void;
  onSelectProduct: (product: ProductItem) => void;
  onOpenCart: () => void;
  onOpenAccount: (tab?: 'main' | 'orders' | 'refunds') => void;
  onOpenContact?: () => void;
  onOrderUpdated?: (order: OrderRecord) => void;
  onHeaderColorChange?: (hex: string) => void;
  onSwitchTrain: () => void;
  onUpdateSeat: (coach: string, seat: string) => void;
  externalTrackingOrder?: OrderRecord | null;
  onClearExternalTracking?: () => void;
  userLocation?: UserLocationInfo | null;
  onOpenPnrModal?: () => void;
  onOpenCheckTrain?: (mode?: 'live' | 'coach') => void;
  onRefreshLocation?: () => void;
  onTrackBehavior?: (eventType: string, label: string, meta?: Record<string, unknown>) => void;
}

const ESSENTIALS_TYPING = [
  'iPhone charger',
  'Wireless earbuds',
  'Bisleri water',
  'Kurkure masala',
  'Dolo 650',
  'Electral ORS',
];

interface CampaignBannerSlide {
  id: string;
  topHex: string;
  headerBg: string;
  heroImage?: string;
  hasStarburst?: boolean;
  hasChecks?: boolean;
  layoutType?: 'centered' | 'carnival-grand' | 'split-train' | 'spotlight-care' | 'wave-pharma' | 'wave-relief' | 'cyber-tech' | 'hero-left';
  showcaseAssets?: string[];
  glowHex: string;
  styleVariant: 'carnival' | 'editorial' | 'genuine';
  eyebrow: string;
  badgeClass?: string;
  headlinePrimary: string;
  headlineAccent?: string;
  accentColorClass?: string;
  sub: string;
  ctaText: string;
  ctaClass: string;
  ctaTargetCategory: string;
  floatingPair?: {
    leftMain: string;
    leftSub?: string;
    rightMain: string;
    rightSub?: string;
  };
}

const HOME_ALL_SLIDES: CampaignBannerSlide[] = [
  {
    id: 'railquick-hub',
    topHex: '#0B2466',
    headerBg: 'linear-gradient(155deg, #091E57 0%, #1743B5 54%, #0284C7 100%)',
    layoutType: 'carnival-grand',
    showcaseAssets: [
      '/products/kurkure-masala-munch.png',
      '/products/bisleri-1l.png',
      '/products/lays-magic-masala.png',
      '/products/coca-cola-can.png',
      '/products/good-day.png',
      '/products/dolo-650.png',
    ],
    glowHex: 'rgba(56, 189, 248, 0.36)',
    styleVariant: 'carnival',
    eyebrow: 'EXPRESS SEAT DELIVERY',
    badgeClass: '-rotate-2 bg-[#FDE047] text-[#0A194E]',
    headlinePrimary: 'Train Journey',
    headlineAccent: 'ESSENTIALS',
    accentColorClass: 'text-[#FEF08A]',
    sub: 'delivered right to your seat',
    ctaText: 'Explore essentials',
    ctaClass: 'bg-[#090D16] border border-sky-200/35 text-white',
    ctaTargetCategory: 'all',
  },
  {
    id: 'chilled-drinks-blast',
    topHex: '#880E3E',
    headerBg: 'linear-gradient(155deg, #6E0930 0%, #AD1450 52%, #D41C61 100%)',
    heroImage: '/assets/zq-hero-drinks.jpg',
    glowHex: 'rgba(251, 113, 133, 0.35)',
    styleVariant: 'carnival',
    eyebrow: 'CHILLED TO COACH',
    badgeClass: '-rotate-1 bg-white text-[#880E3E]',
    headlinePrimary: 'Ice-Cold Drinks',
    headlineAccent: '& Mineral Water',
    accentColorClass: 'text-[#FDE047]',
    sub: 'Bisleri 1L, Coca-Cola, Sprite & Red Bull',
    ctaText: 'Cool picks',
    ctaClass: 'bg-[#FDE047] text-[#0F172A]',
    ctaTargetCategory: 'water-drinks',
  },
  {
    id: 'midnight-bites',
    topHex: '#6E0A42',
    headerBg: 'linear-gradient(155deg, #5F0839 0%, #8C0F52 52%, #B51867 100%)',
    heroImage: '/assets/zq-hero-deals.jpg',
    glowHex: 'rgba(244, 114, 182, 0.35)',
    styleVariant: 'carnival',
    eyebrow: 'STARTING AT ₹20',
    badgeClass: '-rotate-1 bg-white text-[#7A0A47]',
    headlinePrimary: 'Crispy Bites',
    headlineAccent: 'Big Savings',
    accentColorClass: 'text-[#FDE047]',
    sub: "Kurkure, Lay's, biscuits & choco",
    ctaText: 'Order now',
    ctaClass: 'bg-[#090D16] border border-white/25 text-white',
    ctaTargetCategory: 'snacks',
  },
  {
    id: 'pharmacy-247',
    topHex: '#064E3B',
    headerBg: 'linear-gradient(155deg, #043B2C 0%, #065F46 52%, #059669 100%)',
    layoutType: 'wave-relief',
    showcaseAssets: [
      '/products/dolo-650.png',
      '/products/saridon.png',
      '/products/electral-ors.png',
      '/products/vicks-vaporub.png',
    ],
    glowHex: 'rgba(16, 185, 129, 0.28)',
    styleVariant: 'genuine',
    eyebrow: '24/7 SEAT CARE',
    badgeClass: 'bg-[#D9F94C] text-[#042F2E]',
    headlinePrimary: 'Quick Relief',
    headlineAccent: '& Hydration',
    accentColorClass: 'text-[#FEF08A]',
    sub: 'Electral ORS, Dolo 650, wipes & rubs',
    ctaText: 'Shop care',
    ctaClass: 'bg-[#D9F94C] text-[#042F2E]',
    ctaTargetCategory: 'medicines',
  },
  {
    id: 'rose-berry-cravings',
    topHex: '#4A1D12',
    headerBg: 'linear-gradient(150deg, #3A150D 0%, #6D2919 54%, #8E3722 100%)',
    hasChecks: true,
    glowHex: 'rgba(251, 191, 36, 0.30)',
    styleVariant: 'carnival',
    eyebrow: 'SWEET BERTH CRAVINGS',
    badgeClass: 'rotate-1 bg-[#FDE68A] text-[#3A150D]',
    headlinePrimary: 'Chocolates',
    headlineAccent: '& Bakery Treats',
    accentColorClass: 'text-[#FEF08A]',
    sub: 'Dairy Milk, Perk, Bourbon cookies & sweets',
    ctaText: 'Treat yourself',
    ctaClass: 'bg-[#090D16] border border-white/25 text-white',
    ctaTargetCategory: 'sweets-treats',
    floatingPair: {
      leftMain: '/products/dairy-milk.png',
      leftSub: '/products/perk.png',
      rightMain: '/products/soan-papdi.png',
      rightSub: '/products/bourbon.png',
    },
  },
];

// Strictly category-pure scenic banners — ZERO assets shared with HOME_ALL_SLIDES!
const CATEGORY_SLIDES_MAP: Record<string, CampaignBannerSlide[]> = {
  'water-drinks': [
    {
      id: 'water-studio',
      topHex: '#073566',
      headerBg: 'linear-gradient(150deg, #05264A 0%, #0A4D8C 52%, #0284C7 100%)',
      layoutType: 'wave-pharma',
      showcaseAssets: [
        '/products/coca-cola-can.png',
        '/products/sprite-can.png',
        '/products/red-bull.png',
        '/products/amul-kool.png',
      ],
      glowHex: 'rgba(56, 189, 248, 0.34)',
      styleVariant: 'genuine',
      eyebrow: 'CHILLED COLD DRINKS',
      headlinePrimary: 'Ice-Cold',
      headlineAccent: 'sodas & fizz',
      sub: 'Coca-Cola, Sprite, Red Bull & cold coffees',
      ctaText: 'Shop drinks',
      ctaClass: 'bg-[#FDE047] text-[#0F172A]',
      ctaTargetCategory: 'water-drinks',
    },
  ],
  snacks: [
    {
      id: 'snacks-crunch',
      topHex: '#6F3609',
      headerBg: 'linear-gradient(155deg, #5A2B07 0%, #8C4710 52%, #B55E15 100%)',
      heroImage: '/assets/rq-hero-snacks.jpg',
      glowHex: 'rgba(251, 191, 36, 0.28)',
      styleVariant: 'editorial',
      eyebrow: 'CRUNCHY CRAVINGS',
      headlinePrimary: 'REIMAGINE',
      headlineAccent: 'train snacks',
      sub: "Kurkure, Lay's, biscuits & dark choco",
      ctaText: 'Order snacks',
      ctaClass: 'bg-[#FEF3C7] text-[#451A03]',
      ctaTargetCategory: 'snacks',
    },
  ],
  medicines: [
    {
      id: 'meds-genuine',
      topHex: '#064E3B',
      headerBg: 'linear-gradient(155deg, #043B2C 0%, #065F46 54%, #059669 100%)',
      layoutType: 'wave-pharma',
      showcaseAssets: [
        '/products/dolo-650.png',
        '/products/digene.png',
        '/products/electral-ors.png',
        '/products/strepsils-orange.png',
      ],
      glowHex: 'rgba(16, 185, 129, 0.30)',
      styleVariant: 'genuine',
      eyebrow: '100% GENUINE OTC PHARMACY',
      headlinePrimary: 'OTC Relief',
      headlineAccent: 'Medicines',
      sub: 'Fever, headache, acidity & ORS care',
      ctaText: '24/7 Care',
      ctaClass: 'bg-[#D9F94C] text-[#052E16]',
      ctaTargetCategory: 'medicines',
    },
  ],
  'hygiene-baby': [
    {
      id: 'hygiene-care',
      topHex: '#0F4B41',
      headerBg: 'linear-gradient(155deg, #0C3D35 0%, #146356 54%, #1B7D6D 100%)',
      heroImage: '/assets/rq-header-wellness.jpg',
      glowHex: 'rgba(94, 234, 212, 0.26)',
      styleVariant: 'editorial',
      eyebrow: 'DAILY SEAT HYGIENE',
      headlinePrimary: 'CLEAN &',
      headlineAccent: 'fresh rides',
      sub: '2-ply napkins, Dettol & wet wipes',
      ctaText: 'Shop care',
      ctaClass: 'bg-white text-[#0F172A]',
      ctaTargetCategory: 'hygiene-baby',
    },
  ],
  electronics: [
    {
      id: 'tech-essentials',
      topHex: '#050B1F',
      headerBg: 'linear-gradient(140deg, #030714 0%, #0B1B4B 52%, #133185 100%)',
      layoutType: 'cyber-tech',
      showcaseAssets: ['/products/tws-earbuds.png', '/products/iphone-20w-charger.png'],
      glowHex: 'rgba(56, 189, 248, 0.34)',
      styleVariant: 'editorial',
      eyebrow: 'TRAVEL TECH & CHARGERS',
      headlinePrimary: 'STAY CHARGED',
      headlineAccent: '& wire-free',
      sub: 'Wireless earbuds, 20W iPhone chargers & power banks',
      ctaText: 'Shop tech',
      ctaClass: 'bg-white text-[#0F172A]',
      ctaTargetCategory: 'electronics',
    },
  ],
  'sleep-comfort': [
    {
      id: 'sleep-berth-care',
      topHex: '#0F152B',
      headerBg: 'linear-gradient(145deg, #0D1226 0%, #1C2548 56%, #283566 100%)',
      heroImage: '/assets/rq-header-sleep.jpg',
      layoutType: 'hero-left',
      glowHex: 'rgba(129, 140, 248, 0.34)',
      styleVariant: 'editorial',
      eyebrow: 'OVERNIGHT BERTH COMFORT',
      headlinePrimary: 'SLEEP SAFE',
      headlineAccent: '& wake fresh',
      sub: 'Neck pillows, 3D masks, berth sheets & locks',
      ctaText: 'Shop comfort',
      ctaClass: 'bg-[#D9F94C] text-[#0F172A]',
      ctaTargetCategory: 'sleep-comfort',
    },
  ],
  'sweets-treats': [
    {
      id: 'sweets-treat-drop',
      topHex: '#4A1D12',
      headerBg: 'linear-gradient(150deg, #3A150D 0%, #6D2919 54%, #8E3722 100%)',
      hasChecks: true,
      glowHex: 'rgba(251, 191, 36, 0.30)',
      styleVariant: 'editorial',
      eyebrow: 'SWEET SEAT CRAVINGS',
      headlinePrimary: 'CHOCOLATES',
      headlineAccent: '& bakery treats',
      sub: 'Dairy Milk, Perk, Bourbon cookies & sweets',
      ctaText: 'Shop treats',
      ctaClass: 'bg-[#FEF3C7] text-[#451A03]',
      ctaTargetCategory: 'sweets-treats',
      floatingPair: {
        leftMain: '/products/dairy-milk.png',
        leftSub: '/products/perk.png',
        rightMain: '/products/soan-papdi.png',
        rightSub: '/products/bourbon.png',
      },
    },
  ],
};

// Isolated typing input for Search Pill + Live Voice Status Placeholder
const TypingSearchField: React.FC<{
  inputRef?: React.RefObject<HTMLInputElement | null>;
  isClosedYellow: boolean;
  searchQuery: string;
  isListening?: boolean;
  voiceLiveText?: string;
  voiceStatusNote?: string | null;
  onFocus?: () => void;
  onBlur?: () => void;
  onChange: (val: string) => void;
}> = React.memo(
  ({
    inputRef,
    isClosedYellow,
    searchQuery,
    isListening = false,
    voiceLiveText = '',
    voiceStatusNote = null,
    onFocus,
    onBlur,
    onChange,
  }) => {
    const [typedText, setTypedText] = useState('');

    useEffect(() => {
      const phrases = ESSENTIALS_TYPING;
      let phraseIdx = 0;
      let charIdx = 0;
      let deleting = false;
      let pauseTicks = 0;

      setTypedText('');
      const timer = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        const current = phrases[phraseIdx];
        if (pauseTicks > 0) {
          pauseTicks -= 1;
          return;
        }
        if (!deleting) {
          charIdx += 1;
          setTypedText(current.slice(0, charIdx));
          if (charIdx >= current.length) {
            deleting = true;
            pauseTicks = 18;
          }
        } else {
          charIdx -= 1;
          setTypedText(current.slice(0, charIdx));
          if (charIdx <= 0) {
            deleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            pauseTicks = 4;
          }
        }
      }, 75);

      return () => clearInterval(timer);
    }, []);

    return (
      <input
        ref={inputRef}
        value={isListening && voiceLiveText && !searchQuery ? voiceLiveText : searchQuery}
        onFocus={onFocus}
        onBlur={onBlur}
        onChange={(e) => onChange(e.target.value)}
        placeholder={voiceStatusNote || `Search "${typedText || 'Bisleri 1L'}"`}
        className={`w-full min-w-0 bg-transparent text-[13.5px] font-semibold focus:outline-none ${
          isClosedYellow
            ? 'text-[#1A1607] placeholder:text-[#6B571A]'
            : 'text-slate-900 placeholder:text-slate-500'
        }`}
      />
    );
  }
);

interface SubTileItem {
  id: string;
  label: string;
  regex: string;
  image: string;
  subImage?: string;
}

const ESSENTIALS_CATEGORY_THEMES: Record<
  string,
  {
    topHex: string;
    bgGradient: string;
    heroImage?: string;
    pageLightBg: string;
    pageDarkBg: string;
    tileLightBg: string;
    tileDarkBg: string;
    accentText: string;
    badge: string;
    titleLine1: string;
    titleLine2: string;
    badgeColor: string;
    podiumImages?: string[];
    subTiles?: SubTileItem[];
  }
> = {
  all: {
    topHex: '#0A4723',
    bgGradient: 'from-[#0A4723] via-[#0F6933]',
    pageLightBg: '#FFFFFF',
    pageDarkBg: '#0C0F14',
    tileLightBg: '#F4F7FA',
    tileDarkBg: '#171C26',
    accentText: 'text-[#0C831F]',
    badge: 'STATION ESSENTIALS',
    titleLine1: 'SNACKS, DRINKS',
    titleLine2: '& TRAVEL CARE',
    badgeColor: 'text-[#F8CB46]',
  },
  'water-drinks': {
    topHex: '#073566',
    bgGradient: 'from-[#073566] via-[#0A4D8C]',
    pageLightBg: '#EFF8FF',
    pageDarkBg: '#061523',
    tileLightBg: '#DCEFFF',
    tileDarkBg: '#0D263C',
    accentText: 'text-[#0284C7]',
    badge: 'CHILLED COLD DRINKS',
    titleLine1: 'ICED SODAS',
    titleLine2: '& BEVERAGES',
    badgeColor: 'text-[#BAE6FD]',
    podiumImages: ['/products/coca-cola-can.png', '/products/sprite-can.png', '/products/red-bull.png'],
    subTiles: [
      { id: 'cola', label: 'Fizzy Cold Drinks', regex: 'coca|sprite|thums|cola', image: '/products/coca-cola-can.png', subImage: '/products/thums-up-can.png' },
      { id: 'water', label: 'Mineral Water', regex: 'bisleri|water', image: '/products/bisleri-1l.png' },
      { id: 'juices', label: 'Fruit Juices & Coolers', regex: 'aamras|tropicana|jaljeera', image: '/products/paper-boat-aamras.png', subImage: '/products/tropicana-orange.png' },
      { id: 'dairy', label: 'Shakes & Lassi', regex: 'amul|lassi|milk|kool', image: '/products/amul-lassi.png', subImage: '/products/amul-kool.png' },
      { id: 'energy', label: 'Energy Boost', regex: 'red bull', image: '/products/red-bull.png' },
    ],
  },
  snacks: {
    topHex: '#591127',
    bgGradient: 'from-[#591127] via-[#8F1B3F]',
    heroImage: '/assets/rq-header-snacks.jpg',
    pageLightBg: '#FFF7ED',
    pageDarkBg: '#190E08',
    tileLightBg: '#FFEDD5',
    tileDarkBg: '#331B0E',
    accentText: 'text-[#EA580C]',
    badge: 'CRUNCHY CRAVINGS',
    titleLine1: 'CHIPS, BHUJIA',
    titleLine2: '& CUP NOODLES',
    badgeColor: 'text-[#FEF08A]',
    podiumImages: ['/products/kurkure-masala-munch.png', '/products/lays-magic-masala.png', '/products/good-day.png'],
    subTiles: [
      { id: 'chips', label: 'Chips & Kurkure', regex: 'lays|kurkure|doritos', image: '/products/kurkure-masala-munch.png', subImage: '/products/lays-magic-masala.png' },
      { id: 'namkeen', label: 'Desi Namkeen', regex: 'bhujia', image: '/products/haldiram-aloo-bhujia.png' },
      { id: 'noodles', label: 'Hot Cup Noodles', regex: 'maggi', image: '/products/maggi-cuppa.png' },
      { id: 'biscuits', label: 'Tea-Time Biscuits', regex: 'good day|bourbon', image: '/products/good-day.png', subImage: '/products/bourbon.png' },
      { id: 'combos', label: 'Train Combo Packs', regex: 'combo|trio|soan', image: '/products/doritos.png', subImage: '/products/soan-papdi.png' },
    ],
  },
  medicines: {
    topHex: '#064E3B',
    bgGradient: 'from-[#064E3B] via-[#059669]',
    pageLightBg: '#ECFDF5',
    pageDarkBg: '#061B14',
    tileLightBg: '#D1FAE5',
    tileDarkBg: '#0B2E23',
    accentText: 'text-[#059669]',
    badge: '24/7 OTC PHARMACY',
    titleLine1: 'OTC MEDICINES',
    titleLine2: '& TRAVEL RELIEF',
    badgeColor: 'text-[#6EE7B7]',
    podiumImages: ['/products/dolo-650.png', '/products/electral-ors.png', '/products/vicks-vaporub.png'],
    subTiles: [
      { id: 'fever', label: 'Fever & Cold Relief', regex: 'dolo|paracetamol|vicks|strepsil|nasoclear', image: '/products/dolo-650.png', subImage: '/products/vicks-vaporub.png' },
      { id: 'pain', label: 'Headache & First Aid', regex: 'saridon|disprin|band-aid', image: '/products/saridon.png', subImage: '/products/band-aid.png' },
      { id: 'stomach', label: 'Acidity & Gas Care', regex: 'eno|digene|fizz', image: '/products/eno-fruit-salt.png', subImage: '/products/digene.png' },
      { id: 'ors', label: 'ORS & Fever Kits', regex: 'electral|ors|kit', image: '/products/electral-ors.png' },
    ],
  },
  'hygiene-baby': {
    topHex: '#12463D',
    bgGradient: 'from-[#12463D] via-[#1C6458]',
    heroImage: '/assets/rq-header-wellness.jpg',
    pageLightBg: '#F4FBF9',
    pageDarkBg: '#1A0B14',
    tileLightBg: '#FCE7F3',
    tileDarkBg: '#341326',
    accentText: 'text-[#0F766E]',
    badge: 'CARE & HYGIENE',
    titleLine1: 'TOILET MIST,',
    titleLine2: 'NAPKINS & WIPES',
    badgeColor: 'text-[#FBCFE8]',
    podiumImages: ['/products/paper-napkins.png', '/products/toilet-sanitizer.png', '/products/dettol-sanitizer.png'],
    subTiles: [
      { id: 'toilet', label: 'Seat Sanitizers', regex: 'toilet|seatguard|surface', image: '/products/toilet-sanitizer.png' },
      { id: 'napkins', label: 'Paper Napkins', regex: 'napkin', image: '/products/paper-napkins.png' },
      { id: 'sanitize', label: 'Hand Hygiene & Wipes', regex: 'dettol|wipe|duo', image: '/products/dettol-sanitizer.png', subImage: '/products/wet-wipes.png' },
      { id: 'personal', label: 'Personal & Baby Care', regex: 'whisper|pampers|pad|diaper', image: '/products/whisper-pads.png', subImage: '/products/pampers-diapers.png' },
    ],
  },
  electronics: {
    topHex: '#092B5B',
    bgGradient: 'from-[#092B5B] via-[#124A91]',
    pageLightBg: '#F1F5F9',
    pageDarkBg: '#0B1120',
    tileLightBg: '#E2E8F0',
    tileDarkBg: '#1E293B',
    accentText: 'text-[#2563EB]',
    badge: 'TRAVEL TECH & POWER',
    titleLine1: 'EARBUDS, IPHONE',
    titleLine2: 'CHARGERS & CABLES',
    badgeColor: 'text-[#CBD5E1]',
    podiumImages: ['/products/tws-earbuds.png', '/products/iphone-20w-charger.png', '/products/dual-fast-charger.png'],
    subTiles: [
      { id: 'earbuds', label: 'Wireless Earbuds', regex: 'tws|earbuds|earphone|audio', image: '/products/tws-earbuds.png', subImage: '/products/earphones.png' },
      { id: 'iphone', label: 'iPhone & Fast Chargers', regex: 'iphone|lightning|20w|charger|adapter|dual', image: '/products/iphone-20w-charger.png', subImage: '/products/dual-fast-charger.png' },
      { id: 'power', label: 'Powerbanks & Cables', regex: 'powerbank|boat|usb|cable', image: '/products/powerbank.png', subImage: '/products/boat-usbc.png' },
      { id: 'alltech', label: 'All Berth Tech', regex: 'power|usb|earphone|earbuds|tws|iphone|charger', image: '/products/dual-fast-charger.png' },
    ],
  },
  'sleep-comfort': {
    topHex: '#10152B',
    bgGradient: 'from-[#10152B] via-[#1C2548]',
    heroImage: '/assets/rq-header-sleep.jpg',
    pageLightBg: '#F3F4FA',
    pageDarkBg: '#0D1020',
    tileLightBg: '#E0E7FF',
    tileDarkBg: '#1E2440',
    accentText: 'text-[#4338CA]',
    badge: 'BERTH SLEEP & SAFETY',
    titleLine1: 'PILLOWS, MASKS',
    titleLine2: '& CLEAN BERTH KITS',
    badgeColor: 'text-[#C7D2FE]',
    podiumImages: ['/products/neck-pillow.png', '/products/eye-mask-earplugs.png', '/products/bedsheet-liner.png'],
    subTiles: [
      { id: 'pillows', label: 'Pillows & Eye Masks', regex: 'pillow|neck|mask|earplug', image: '/products/neck-pillow.png', subImage: '/products/eye-mask-earplugs.png' },
      { id: 'linen', label: 'Clean Berth Linen', regex: 'sheet|linen|liner', image: '/products/bedsheet-liner.png' },
      { id: 'locks', label: 'Berth Security Locks', regex: 'lock|padlock|cable', image: '/products/luggage-lock.png' },
      { id: 'night', label: 'Repellent & Dental', regex: 'odomos|repellent|colgate|dental', image: '/products/odomos-spray.png', subImage: '/products/colgate-travel.png' },
    ],
  },
  'sweets-treats': {
    topHex: '#5B1A33',
    bgGradient: 'from-[#5B1A33] via-[#861F47]',
    pageLightBg: '#FDF6F0',
    pageDarkBg: '#180E12',
    tileLightBg: '#FCE8EF',
    tileDarkBg: '#321620',
    accentText: 'text-[#BE185D]',
    badge: 'CHOCOLATES & TREATS',
    titleLine1: 'CHOCOLATES, WAFERS',
    titleLine2: '& DESI MITHAI',
    badgeColor: 'text-[#FEF08A]',
    podiumImages: ['/products/dairy-milk.png', '/products/crispbreak-wafer.png', '/products/soan-papdi.png'],
    subTiles: [
      { id: 'choco', label: 'Chocolates & Wafers', regex: 'dairy milk|perk|crispbreak|wafer', image: '/products/dairy-milk.png', subImage: '/products/crispbreak-wafer.png' },
      { id: 'cookies', label: 'Cream Biscuits', regex: 'bourbon|good day', image: '/products/bourbon.png', subImage: '/products/good-day.png' },
      { id: 'mithai', label: 'Indian Sweets', regex: 'soan', image: '/products/soan-papdi.png' },
      { id: 'alltreats', label: 'Share Treat Duos', regex: 'duo|pack|sweet', image: '/products/perk.png' },
    ],
  },
};

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Cookie':
      return <Cookie className={className} />;
    case 'Pill':
      return <Pill className={className} />;
    case 'Headphones':
      return <Headphones className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Moon':
      return <Moon className={className} />;
    default:
      return <ShoppingBag className={className} />;
  }
}

export const StoreHomeScreen: React.FC<StoreHomeScreenProps> = ({
  theme,
  user,
  journey,
  storeSettings,
  anvtCutoff,
  categories,
  products,
  spotlights = [],
  cart,
  orders,
  activeTab,
  isCheckoutOpen = false,
  onTabChange,
  onAddToCart,
  onRemoveFromCart,
  onSelectProduct,
  onOpenCart,
  onOpenAccount,
  onOpenContact,
  onOrderUpdated,
  onHeaderColorChange,
  onSwitchTrain,
  onUpdateSeat,
  externalTrackingOrder,
  onClearExternalTracking,
  userLocation,
  onOpenPnrModal,
  onOpenCheckTrain,
  onRefreshLocation,
  onTrackBehavior,
}) => {
  const storeClosed = storeSettings.is_open === false;
  const hasVerifiedServiceablePnr = Boolean(
    journey.sourceType === 'pnr' &&
    journey.isPnrVerified &&
    journey.serviceability?.isArrivingAtAnvt
  );
  // Show Home's unavailable yellow UI only once a serviceable PNR is entered/verified
  const showHomeClosedUi = storeClosed && hasVerifiedServiceablePnr;
  const isCutoffLocked = Boolean(anvtCutoff?.isOrderingClosed);
  // Keep browse & Add-to-Cart enabled when store is temporarily unavailable; lock final checkout in CartSheet
  const isPortalLocked = isCutoffLocked;
  const isDark = theme === 'dark';
  const [footerSuggestion, setFooterSuggestion] = useState('');
  const [footerSuggestSending, setFooterSuggestSending] = useState(false);
  const [footerSuggestSaved, setFooterSuggestSaved] = useState(false);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [catSlideIdx, setCatSlideIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubTileId, setSelectedSubTileId] = useState<string | null>(null);
  const [featuredCollection, setFeaturedCollection] = useState<{
    categoryId: string;
    title: string;
    tile: SubTileItem;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [homeFilter, setHomeFilter] = useState<'all' | 'under-30' | 'bestsellers' | 'cold-drinks' | 'snacks' | 'care'>('all');
  const [voicePhase, setVoicePhase] = useState<'idle' | 'listening' | 'transitioning' | 'typing'>('idle');
  const [voiceLiveTranscript, setVoiceLiveTranscript] = useState('');
  const [voiceStatusNote, setVoiceStatusNote] = useState<string | null>(null);
  const [voiceShowTapHelper, setVoiceShowTapHelper] = useState(false);
  const isListening = voicePhase === 'listening';
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const overlaySearchInputRef = useRef<HTMLInputElement | null>(null);
  const voiceRecRef = useRef<any>(null);
  const voiceStopRequestedRef = useRef(false);
  const voiceCompletedRef = useRef(false);
  const voiceRestartCountRef = useRef(0);
  const voiceSessionStartRef = useRef(0);
  const voiceLiveTranscriptRef = useRef('');
  const voiceSilenceTimerRef = useRef<number | null>(null);
  const voiceMaxSessionTimerRef = useRef<number | null>(null);
  const voiceTransitionTimerRef = useRef<number | null>(null);
  const voiceTypeTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [voiceMode, setVoiceMode] = useState<'speech' | 'cloud-audio' | 'transcribing'>('speech');
  const [cloudSttAvailable, setCloudSttAvailable] = useState(false);

  useEffect(() => {
    if (shouldUseDirectSupabase()) return;
    fetch('/api/app/voice/capabilities')
      .then((r) => r.json())
      .then((j) => {
        if (j?.cloudSttAvailable) setCloudSttAvailable(true);
      })
      .catch(() => {});
  }, []);
  const [expandedOrderIds, setExpandedOrderIds] = useState<Record<string, boolean>>({});
  const heroTouchStartX = useRef<number | null>(null);
  const [heroDragX, setHeroDragX] = useState(0);

  const selectCategoryClean = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedSubTileId(null);
    setFeaturedCollection(null);
    setCatSlideIdx(0);
    if (catId !== 'all') {
      onTrackBehavior?.('category_view', catId, { category_id: catId });
    }
  };

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2 || voicePhase === 'typing' || voicePhase === 'listening') return;
    const timer = window.setTimeout(() => {
      const hitsCount = matchingQueryProducts('all', null).length;
      onTrackBehavior?.('search_typed', q, {
        query: q,
        results_count: hitsCount,
        zero_results: hitsCount === 0,
      });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [searchQuery, voicePhase, products]);

  const clearVoiceTimers = () => {
    if (voiceSilenceTimerRef.current) {
      window.clearTimeout(voiceSilenceTimerRef.current);
      voiceSilenceTimerRef.current = null;
    }
    if (voiceMaxSessionTimerRef.current) {
      window.clearTimeout(voiceMaxSessionTimerRef.current);
      voiceMaxSessionTimerRef.current = null;
    }
    if (voiceTransitionTimerRef.current) {
      window.clearTimeout(voiceTransitionTimerRef.current);
      voiceTransitionTimerRef.current = null;
    }
    if (voiceTypeTimerRef.current) {
      window.clearInterval(voiceTypeTimerRef.current);
      voiceTypeTimerRef.current = null;
    }
  };

  const normalizeSpokenText = (raw: string) => {
    const devanagariMap: Record<string, string> = {
      पानी: 'Bisleri water',
      बिस्लेरी: 'Bisleri',
      बिसलेरी: 'Bisleri',
      कुरकुरे: 'Kurkure',
      चिप्स: 'Lays chips',
      लेज: 'Lays chips',
      डोलो: 'Dolo 650',
      दोलो: 'Dolo 650',
      दवा: 'Medicine',
      दवाई: 'Medicine',
      पैरासिटामोल: 'Paracetamol',
      ओआरएस: 'Electral ORS',
      बिस्कुट: 'Good Day biscuit',
      नैपकिन: 'Paper napkins',
      चार्जर: 'Powerbank',
      पावरबैंक: 'Powerbank',
      इयरफोन: 'Earphones',
      कोल्डड्रिंक: 'Cold drink',
      कोक: 'Coca-Cola',
      स्प्राइट: 'Sprite',
      विक्स: 'Vicks',
    };
    let text = raw.replace(/[.,!?।]+/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [hi, en] of Object.entries(devanagariMap)) {
      if (text.includes(hi)) {
        text = text.replace(new RegExp(hi, 'g'), en);
      }
    }
    const lower = text.toLowerCase();
    const aliasRules: Array<[RegExp, string]> = [
      [/\b(paani|pani|mineral water|drinking water|water bottle)\b/i, 'Bisleri'],
      [/\b(coke|coca cola|thanda|cold drink)\b/i, 'Coca-Cola'],
      [/\b(thums up|thumbs up|thunder)\b/i, 'Thunder Cola'],
      [/\b(curd cure|kurkurey|kurkure)\b/i, 'Kurkure'],
      [/\b(lays|potato chips|chips)\b/i, "Lay's"],
      [/\b(dolo|fever tablet|paracetamol|sar dard)\b/i, 'Dolo 650'],
      [/\b(ors|electral|dehydration)\b/i, 'Electral ORS'],
      [/\b(toilet|seat sanitizer|toilet spray|seat guard)\b/i, 'SeatGuard'],
      [/\b(eye mask|sleep mask|earplug|ear plug)\b/i, 'Eye Mask'],
      [/\b(bedsheet|bed sheet|berth sheet|pillow cover|liner)\b/i, 'Clean Berth'],
      [/\b(neck pillow|pillow)\b/i, 'Neck Pillow'],
      [/\b(luggage lock|chain lock|padlock|number lock)\b/i, 'Luggage Lock'],
      [/\b(earbuds|airpods|airdopes|ear phones|earphones|tws)\b/i, 'Earbuds'],
      [/\b(iphone charger|apple charger|lightning cable)\b/i, 'iPhone Charger'],
      [/\b(charger|fast charger|cable)\b/i, 'Charger'],
      [/\b(napkin|tissue|paper napkin)\b/i, 'Paper Napkins'],
      [/\b(kitkat|wafer|crispbreak|chocolate)\b/i, 'CrispBreak'],
      [/\b(biscuit|cookies|good day|bourbon)\b/i, 'Good Day'],
    ];
    for (const [pattern, mapped] of aliasRules) {
      if (pattern.test(lower)) {
        return mapped;
      }
    }
    return text.replace(/\s+/g, ' ').trim();
  };

  const stopCloudRecordingStreams = () => {
    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch {}
      mediaRecorderRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch {}
      mediaStreamRef.current = null;
    }
    audioChunksRef.current = [];
  };

  const stopVoiceSession = (resetPhase = true) => {
    voiceStopRequestedRef.current = true;
    const prevRec = voiceRecRef.current;
    voiceRecRef.current = null;
    if (prevRec) {
      prevRec.onresult = null;
      prevRec.onerror = null;
      prevRec.onend = null;
      try {
        prevRec.stop?.();
      } catch {}
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = null;
    }
    stopCloudRecordingStreams();
    clearVoiceTimers();
    voiceLiveTranscriptRef.current = '';
    setVoiceLiveTranscript('');
    setVoiceShowTapHelper(false);
    setVoiceMode('speech');
    if (resetPhase) {
      setVoicePhase('idle');
    }
  };

  useEffect(() => {
    return () => stopVoiceSession(true);
  }, []);

  const cancelVoiceAutoType = () => {
    if (voiceTypeTimerRef.current) {
      window.clearInterval(voiceTypeTimerRef.current);
      voiceTypeTimerRef.current = null;
    }
    if (voiceTransitionTimerRef.current) {
      window.clearTimeout(voiceTransitionTimerRef.current);
      voiceTransitionTimerRef.current = null;
    }
    setVoicePhase((prev) => (prev === 'typing' || prev === 'transitioning' ? 'idle' : prev));
  };

  const transitionAndAutoTypeVoice = (spokenRaw: string) => {
    if (voiceCompletedRef.current) return;
    const finalPhrase = normalizeSpokenText(spokenRaw);
    if (!finalPhrase) return;
    voiceCompletedRef.current = true;
    voiceStopRequestedRef.current = true;
    try {
      voiceRecRef.current?.stop?.();
    } catch {}
    clearVoiceTimers();
    voiceRecRef.current = null;

    setVoiceStatusNote(null);
    setVoiceShowTapHelper(false);
    setVoicePhase('transitioning');
    onTrackBehavior?.('voice_search', finalPhrase, { transcript: finalPhrase });

    // Close Google-style listening prompt -> smoothly glide into Search Bar -> auto-type word by word!
    voiceTransitionTimerRef.current = window.setTimeout(() => {
      voiceTransitionTimerRef.current = null;
      setVoiceLiveTranscript('');
      voiceLiveTranscriptRef.current = '';
      setSearchQuery('');
      setSearchOpen(true);
      setVoicePhase('typing');
      window.setTimeout(() => {
        overlaySearchInputRef.current?.focus();
      }, 60);

      voiceTransitionTimerRef.current = window.setTimeout(() => {
        voiceTransitionTimerRef.current = null;
        let idx = 0;
        const charDelay = Math.max(22, Math.min(36, Math.floor(380 / Math.max(1, finalPhrase.length))));
        voiceTypeTimerRef.current = window.setInterval(() => {
          idx += 1;
          setSearchQuery(finalPhrase.slice(0, idx));
          if (idx >= finalPhrase.length) {
            if (voiceTypeTimerRef.current) {
              window.clearInterval(voiceTypeTimerRef.current);
              voiceTypeTimerRef.current = null;
            }
            setVoicePhase('idle');
          }
        }, charDelay);
      }, 100);
    }, 170);
  };

  const startCloudAudioRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (voiceStopRequestedRef.current || voiceCompletedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      setVoiceMode('cloud-audio');
      setVoicePhase('listening');
      setVoiceStatusNote('Speak now... auto-searches when you finish');

      // Lightweight Web Audio silence detector so hands-free speech stops naturally after ~950ms pause
      let audioCtx: AudioContext | null = null;
      let vadTimer: number | null = null;
      try {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        if (Ctx) {
          audioCtx = new Ctx();
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          const buf = new Uint8Array(analyser.frequencyBinCount);
          let spokeOnce = false;
          let silentSince = 0;
          const startedAt = Date.now();
          vadTimer = window.setInterval(() => {
            if (recorder.state !== 'recording') return;
            analyser.getByteTimeDomainData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i += 1) {
              const v = (buf[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / buf.length);
            if (rms > 0.018) {
              spokeOnce = true;
              silentSince = 0;
            } else if (spokeOnce && Date.now() - startedAt > 900) {
              if (!silentSince) silentSince = Date.now();
              if (Date.now() - silentSince >= 950) {
                try {
                  recorder.stop();
                } catch {}
              }
            }
          }, 90);
        }
      } catch {}

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        if (vadTimer) window.clearInterval(vadTimer);
        if (audioCtx) audioCtx.close().catch(() => {});
        const chunks = [...audioChunksRef.current];
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        if (voiceStopRequestedRef.current || voiceCompletedRef.current || chunks.length === 0) return;
        setVoiceMode('transcribing');
        setVoiceStatusNote('Converting speech to text...');
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          if (blob.size < 250) {
            stopVoiceSession(true);
            setSearchOpen(true);
            setVoiceStatusNote('Did not hear anything — tap the mic to speak again or type below.');
            window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
            return;
          }
          const base64: string = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('read_error'));
            reader.readAsDataURL(blob);
          });
          // Use apiFetch so authenticated Google session tokens are sent automatically
          const res = await apiFetch('/api/voice/transcribe', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ audioBase64: base64, mimeType: recorder.mimeType || 'audio/webm' }),
          });
          const json = await res.json();
          if (json?.success && json.text) {
            transitionAndAutoTypeVoice(json.text);
            return;
          }
          stopVoiceSession(true);
          setSearchOpen(true);
          setVoiceStatusNote(json?.error || 'Could not catch that — type to search or pick below.');
          window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
        } catch {
          stopVoiceSession(true);
          setSearchOpen(true);
          setVoiceStatusNote('Could not convert audio — type what you need below.');
          window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
        }
      };

      recorder.start(250);
      voiceMaxSessionTimerRef.current = window.setTimeout(() => {
        try {
          if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        } catch {}
      }, 5500);
      return true;
    } catch {
      return false;
    }
  };

  const finishCloudRecordingNow = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      clearVoiceTimers();
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    } else if (voiceLiveTranscriptRef.current.trim()) {
      transitionAndAutoTypeVoice(voiceLiveTranscriptRef.current);
    }
  };

  const startHandsFreeRec = (langOverride?: string) => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return false;
    try {
      const rec = new SpeechRec();
      if (langOverride !== undefined) {
        if (langOverride) rec.lang = langOverride;
      } else {
        rec.lang = 'en-IN';
      }
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      voiceRecRef.current = rec;
      voiceCompletedRef.current = false;
      voiceLiveTranscriptRef.current = '';

      rec.onresult = (event: any) => {
        if (voiceCompletedRef.current || voiceStopRequestedRef.current) return;
        setVoiceStatusNote(null);
        setVoiceShowTapHelper(false);
        let latestText = '';
        let hasFinal = false;
        const catalogTokens = products.map((p) => p.name.toLowerCase());
        for (let i = 0; i < event.results.length; i += 1) {
          const resultObj = event.results[i];
          let chosenPiece = String(resultObj[0]?.transcript || '').trim();
          for (let alt = 0; alt < (resultObj.length || 1); alt += 1) {
            const candidate = String(resultObj[alt]?.transcript || '').trim();
            const normalizedCand = normalizeSpokenText(candidate).toLowerCase();
            if (normalizedCand && catalogTokens.some((nm) => nm.includes(normalizedCand))) {
              chosenPiece = candidate;
              break;
            }
          }
          if (chosenPiece) {
            latestText = latestText ? `${latestText} ${chosenPiece}` : chosenPiece;
          }
          if (resultObj.isFinal) {
            hasFinal = true;
          }
        }
        const cleaned = normalizeSpokenText(latestText);
        if (cleaned) {
          voiceLiveTranscriptRef.current = cleaned;
          setVoiceLiveTranscript(cleaned);
        }

        if (voiceSilenceTimerRef.current) {
          window.clearTimeout(voiceSilenceTimerRef.current);
          voiceSilenceTimerRef.current = null;
        }

        if (hasFinal && cleaned) {
          voiceSilenceTimerRef.current = window.setTimeout(() => {
            transitionAndAutoTypeVoice(cleaned);
          }, 220);
        } else if (cleaned) {
          voiceSilenceTimerRef.current = window.setTimeout(() => {
            transitionAndAutoTypeVoice(cleaned);
          }, 800);
        }
      };

      rec.onerror = (ev: any) => {
        if (voiceCompletedRef.current || voiceStopRequestedRef.current) return;
        const code = String(ev?.error || '');
        if (code === 'aborted') return;
        if (voiceLiveTranscriptRef.current.trim()) {
          transitionAndAutoTypeVoice(voiceLiveTranscriptRef.current);
          return;
        }
        const elapsed = Date.now() - voiceSessionStartRef.current;
        if (
          (code === 'network' || code === 'language-not-supported' || code === 'service-not-allowed') &&
          cloudSttAvailable
        ) {
          startCloudAudioRecording().then((ok) => {
            if (!ok) {
              stopVoiceSession(true);
              setSearchOpen(true);
              setVoiceStatusNote('Mic unavailable here — type what you need or pick below.');
              window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
            }
          });
          return;
        }
        if (
          (code === 'language-not-supported' || (code === 'network' && voiceRestartCountRef.current < 1)) &&
          elapsed < 2500
        ) {
          voiceRestartCountRef.current += 1;
          window.setTimeout(() => {
            if (!voiceStopRequestedRef.current && !voiceCompletedRef.current) {
              startHandsFreeRec('');
            }
          }, 120);
          return;
        }
        if (code === 'no-speech' && elapsed < 3500 && voiceRestartCountRef.current < 1) {
          return;
        }
        const hint =
          code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture'
            ? 'Mic permission unavailable here — type what you need or tap a pick below.'
            : 'Did not hear anything — type to search or tap the mic again.';
        stopVoiceSession(true);
        setSearchOpen(true);
        setVoiceStatusNote(hint);
        window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
      };

      rec.onend = () => {
        if (voiceCompletedRef.current || voiceStopRequestedRef.current) return;
        const captured = voiceLiveTranscriptRef.current.trim();
        if (captured) {
          transitionAndAutoTypeVoice(captured);
          return;
        }
        const elapsed = Date.now() - voiceSessionStartRef.current;
        if (elapsed < 3500 && voiceRestartCountRef.current < 1) {
          voiceRestartCountRef.current += 1;
          window.setTimeout(() => {
            if (!voiceStopRequestedRef.current && !voiceCompletedRef.current) {
              startHandsFreeRec(langOverride);
            }
          }, 120);
          return;
        }
        if (cloudSttAvailable) {
          startCloudAudioRecording().then((ok) => {
            if (!ok) {
              stopVoiceSession(true);
              setSearchOpen(true);
              setVoiceStatusNote('Tap the mic again to speak or type what you need.');
              window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
            }
          });
          return;
        }
        stopVoiceSession(true);
        setSearchOpen(true);
        setVoiceStatusNote('Tap the mic again to speak or type what you need.');
        window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
      };

      rec.start();
      return true;
    } catch {
      return false;
    }
  };

  const openDedicatedSearch = () => {
    cancelVoiceAutoType();
    if (isListening) {
      stopVoiceSession(true);
    }
    setVoiceStatusNote(null);
    setSearchOpen(true);
    onTrackBehavior?.('search_open', 'search_bar');
    window.setTimeout(() => {
      overlaySearchInputRef.current?.focus();
    }, 60);
  };

  const closeDedicatedSearch = () => {
    stopVoiceSession(true);
    setSearchOpen(false);
    setSearchQuery('');
    setVoiceStatusNote(null);
  };

  const handleVoiceSearch = () => {
    if (isListening) {
      if (voiceMode === 'cloud-audio') {
        finishCloudRecordingNow();
        return;
      }
      const captured = voiceLiveTranscriptRef.current.trim();
      if (captured) {
        transitionAndAutoTypeVoice(captured);
      } else {
        setVoiceStatusNote(null);
        stopVoiceSession(true);
      }
      return;
    }

    stopVoiceSession(true);
    voiceStopRequestedRef.current = false;
    voiceCompletedRef.current = false;
    voiceRestartCountRef.current = 0;
    voiceSessionStartRef.current = Date.now();
    voiceLiveTranscriptRef.current = '';
    setVoiceLiveTranscript('');
    setVoiceStatusNote(null);
    setVoiceShowTapHelper(false);
    setVoiceMode('speech');
    onTrackBehavior?.('voice_mic_tap', 'voice_search_start');

    // Inside Capacitor Android APK, launch native Google Voice Dialog directly without "Listening..." popup box
    if (isCapacitorNative()) {
      nativeSpeechRecognition().then((nativeSpoken) => {
        if (nativeSpoken) {
          transitionAndAutoTypeVoice(nativeSpoken);
        } else {
          stopVoiceSession(true);
          setSearchOpen(true);
          window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
        }
      });
      return;
    }

    // In browsers, when Cloud STT (Groq Whisper / Gemini) is live, capture mic audio reliably with auto-silence stop
    setSearchOpen(true);
    if (cloudSttAvailable && typeof MediaRecorder !== 'undefined' && typeof navigator?.mediaDevices?.getUserMedia === 'function') {
      setVoicePhase('listening');
      setVoiceStatusNote('Requesting microphone...');
      startCloudAudioRecording().then((ok) => {
        if (!ok) {
          // Fall back to synchronous browser SpeechRecognition if MediaRecorder isn't available
          const startedFallback = startHandsFreeRec('en-IN');
          if (!startedFallback) {
            stopVoiceSession(true);
            setVoiceStatusNote('Mic access unavailable — please allow mic permission or type below.');
            window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
          } else {
            setVoicePhase('listening');
          }
        }
      });
      return;
    }

    // Fallback: call browser SpeechRecognition synchronously inside tap gesture
    const started = startHandsFreeRec('en-IN');
    if (!started) {
      stopVoiceSession(true);
      setVoiceStatusNote('Voice input is unavailable in this browser — type what you need below.');
      window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
      return;
    }
    setVoicePhase('listening');

    voiceMaxSessionTimerRef.current = window.setTimeout(() => {
      const captured = voiceLiveTranscriptRef.current.trim();
      if (captured) {
        transitionAndAutoTypeVoice(captured);
      } else if (cloudSttAvailable) {
        startCloudAudioRecording().then((ok) => {
          if (!ok) {
            stopVoiceSession(true);
            setVoiceStatusNote('Tap the mic to speak again or type below.');
            window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
          }
        });
      } else {
        stopVoiceSession(true);
        setVoiceStatusNote('Tap the mic to speak again or type below.');
        window.setTimeout(() => overlaySearchInputRef.current?.focus(), 60);
      }
    }, 8000);
  };

  const activeCatSlides = useMemo(
    () =>
      selectedCategory !== 'all'
        ? CATEGORY_SLIDES_MAP[selectedCategory] || HOME_ALL_SLIDES.slice(0, 2)
        : HOME_ALL_SLIDES,
    [selectedCategory]
  );

  const [seatModalOpen, setSeatModalOpen] = useState(false);
  const [editCoach, setEditCoach] = useState(journey.coach);
  const [editSeat, setEditSeat] = useState(journey.seatNumber);
  const [navVisible, setNavVisible] = useState(true);
  const [suggesting, setSuggesting] = useState(false);
  const [suggestedQuery, setSuggestedQuery] = useState<string | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<OrderRecord | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (searchQuery || isCheckoutOpen || trackingOrder) return;
    if (selectedCategory === 'all') {
      const t = setInterval(() => {
        if (typeof document !== 'undefined' && document.hidden) return;
        setHeroSlideIdx((i) => (i + 1) % HOME_ALL_SLIDES.length);
      }, 6500);
      return () => clearInterval(t);
    }
    const len = activeCatSlides.length;
    if (len <= 1) return;
    const t = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCatSlideIdx((i) => (i + 1) % len);
    }, 6500);
    return () => clearInterval(t);
  }, [selectedCategory, searchQuery, isCheckoutOpen, trackingOrder, activeCatSlides.length]);

  useEffect(() => {
    if (externalTrackingOrder) {
      setTrackingOrder(externalTrackingOrder);
      onClearExternalTracking?.();
    }
  }, [externalTrackingOrder, onClearExternalTracking]);

  useBackHandler(
    searchOpen,
    () => {
      closeDedicatedSearch();
      return true;
    },
    40
  );

  useBackHandler(
    Boolean(featuredCollection),
    () => {
      setFeaturedCollection(null);
      return true;
    },
    38
  );

  useBackHandler(
    Boolean(trackingOrder),
    () => {
      setTrackingOrder(null);
      return true;
    },
    33
  );

  useBackHandler(
    seatModalOpen,
    () => {
      setSeatModalOpen(false);
      return true;
    },
    31
  );

  useBackHandler(
    Boolean(searchQuery) || selectedCategory !== 'all',
    () => {
      if (searchQuery) {
        setSearchQuery('');
        return true;
      }
      if (selectedCategory !== 'all') {
        setSelectedCategory('all');
        return true;
      }
      return false;
    },
    22
  );

  const activeLiveOrders = useMemo(
    () =>
      orders.filter(
        (o) => !['delivered', 'completed', 'cancelled'].includes(String(o.status).toLowerCase())
      ),
    [orders]
  );
  const activeLiveOrder = activeLiveOrders[0] || null;
  const consolidatedSameHaltCount = activeLiveOrders.filter(
    (o) => o.train_number === activeLiveOrder?.train_number
  ).length;

  // Upcoming station / city detection for "City Special Items"
  const upcomingCityInfo = useMemo(() => {
    if (journey.sourceType !== 'pnr') {
      return {
        stationCode: 'EXPRESS',
        cityLabel: userLocation?.city || 'Regional Route',
      };
    }
    const timeline = journey.timeline || [];
    const nextStop = timeline.find(
      (pt) => pt.type !== 'intermediate' && (pt.status === 'upcoming' || pt.status === 'current')
    );
    const anvtStop = journey.serviceability?.anvtStopDetails;
    const rawName =
      nextStop?.stationName ||
      anvtStop?.stnName ||
      journey.destinationName ||
      'Destination Route';
    const cleanCity = rawName
      .replace(/\b(TERMINAL|JN|JUNCTION|CANTT|TRM)\b/gi, '')
      .trim()
      .replace(/\b\w/g, (l) => l.toUpperCase());
    return {
      stationCode: nextStop?.stationCode || anvtStop?.stnCode || 'EXPRESS',
      cityLabel: cleanCity || 'Destination Route',
    };
  }, [journey, userLocation?.city]);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        const delta = y - lastScrollY.current;
        if (y < 36) {
          setNavVisible((prev) => (prev ? prev : true));
        } else if (delta > 10) {
          setNavVisible((prev) => (!prev ? prev : false));
        } else if (delta < -8) {
          setNavVisible((prev) => (prev ? prev : true));
        }
        lastScrollY.current = y;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    setNavVisible(true);
  }, [activeTab]);

  useEffect(() => {
    setEditCoach(journey.coach);
    setEditSeat(journey.seatNumber);
  }, [journey.coach, journey.seatNumber]);

  const essentialsCategories = useMemo(
    () => (Array.isArray(categories) ? categories : []),
    [categories]
  );

  const allEssentials = useMemo(() => {
    const raw = Array.isArray(products) ? products : [];
    const seen = new Set<string>();
    const unique: ProductItem[] = [];
    for (const item of raw) {
      if (item?.id && !seen.has(item.id)) {
        seen.add(item.id);
        unique.push(item);
      }
    }
    return unique;
  }, [products]);

  const matchingQueryProducts = (scopeCategory: string, scopeSubTileId: string | null) => {
    const normalizedInput = normalizeSpokenText(searchQuery);
    const q = normalizedInput.trim().toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim();
    const synonymMap: Record<string, string[]> = {
      paani: ['water', 'bisleri'],
      pani: ['water', 'bisleri'],
      water: ['bisleri', 'ors'],
      dawai: ['tablet', 'dolo', 'paracetamol', 'saridon', 'vicks', 'medicine'],
      dawa: ['tablet', 'dolo', 'paracetamol', 'medicine'],
      medicine: ['tablet', 'dolo', 'paracetamol', 'saridon', 'ors', 'vicks'],
      fever: ['dolo', 'paracetamol', 'saridon'],
      headache: ['saridon', 'dolo', 'paracetamol'],
      cold: ['vicks', 'strepsils', 'nasoclear', 'sprite', 'coca'],
      stomach: ['eno', 'digene', 'ors'],
      pet: ['eno', 'digene', 'ors'],
      chips: ['lays', 'kurkure', 'doritos'],
      snack: ['kurkure', 'lays', 'doritos', 'bhujia', 'maggi'],
      biscuit: ['good day', 'bourbon'],
      tissue: ['napkin', 'wipe'],
      napkin: ['paper-napkins', 'napkins'],
      charger: ['usb', 'powerbank', 'cable', 'iphone', 'adapter', '20w'],
      iphone: ['iphone', 'lightning', '20w', 'charger'],
      earbuds: ['tws', 'earbuds', 'airdopes', 'earphone'],
      earphone: ['earphones', 'audio', 'earbuds', 'tws'],
      lock: ['lock', 'luggage', 'padlock'],
      pillow: ['pillow', 'neck', 'sleep'],
      mosquito: ['odomos', 'repellent'],
    };
    const rawTokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const fillerWords = new Set(['i', 'want', 'need', 'give', 'me', 'please', 'a', 'an', 'the', 'for', 'mujhe', 'chahiye', 'dena', 'lao', 'ek', 'do', 'search']);
    const meaningTokens = rawTokens.filter((t) => !fillerWords.has(t));
    const tokens = meaningTokens.length > 0 ? meaningTokens : rawTokens;
    const expandedTokens = tokens.flatMap((t) => [t, ...(synonymMap[t] || [])]);

    const themeDef = ESSENTIALS_CATEGORY_THEMES[scopeCategory];
    const activeTile =
      scopeSubTileId && themeDef?.subTiles
        ? themeDef.subTiles.find((t) => t.id === scopeSubTileId)
        : null;
    const subRegex = activeTile ? new RegExp(activeTile.regex, 'i') : null;

    return allEssentials.filter((p) => {
      const effectiveCatId = p.category_id;
      const catMatch = scopeCategory === 'all' || effectiveCatId === scopeCategory;
      if (!catMatch) return false;
      const haystack = `${p.name} ${p.brand} ${p.unit} ${effectiveCatId} ${p.description}`.toLowerCase();
      if (subRegex && !subRegex.test(haystack)) {
        return false;
      }
      if (expandedTokens.length === 0) return true;
      return expandedTokens.some((tok) => haystack.includes(tok));
    });
  };

  const essentialsProducts = useMemo(
    () => matchingQueryProducts(selectedCategory, selectedSubTileId),
    [allEssentials, selectedCategory, selectedSubTileId, searchQuery]
  );

  const overlaySearchProducts = useMemo(
    () => matchingQueryProducts('all', null),
    [allEssentials, searchQuery]
  );

  const homeFilteredProducts = useMemo(() => {
    switch (homeFilter) {
      case 'under-30':
        return allEssentials.filter((p) => p.price <= 30);
      case 'bestsellers':
        return allEssentials.slice(0, 6);
      case 'cold-drinks':
        return allEssentials.filter((p) => p.category_id === 'water-drinks');
      case 'snacks':
        return allEssentials.filter((p) => p.category_id === 'snacks');
      case 'care':
        return allEssentials.filter((p) => ['medicines', 'hygiene-baby'].includes(p.category_id));
      default:
        return allEssentials;
    }
  }, [allEssentials, homeFilter]);

  // Strictly partition every Home shelf without repeating any product ID across sections
  const homeShowcaseData = useMemo(() => {
    const byId = new Map(allEssentials.map((p) => [p.id, p]));
    const usedIds = new Set<string>();

    const takeByIds = (
      preferredIds: string[],
      limit: number,
      predicate?: (p: ProductItem) => boolean
    ) => {
      const picked: ProductItem[] = [];
      for (const id of preferredIds) {
        if (picked.length >= limit) break;
        const item = byId.get(id);
        if (item && !usedIds.has(item.id) && (!predicate || predicate(item))) {
          usedIds.add(item.id);
          picked.push(item);
        }
      }
      if (picked.length < limit) {
        for (const item of allEssentials) {
          if (picked.length >= limit) break;
          if (!usedIds.has(item.id) && (!predicate || predicate(item))) {
            usedIds.add(item.id);
            picked.push(item);
          }
        }
      }
      return picked;
    };

    const defaultSpotCfgs: Array<{
      productId: string;
      brandName: string;
      badge: string;
      themeColor: 'amber' | 'emerald' | 'sky' | 'rose' | 'violet';
      headline: string;
    }> = [
      {
        productId: 'kurkure-masala-munch',
        brandName: 'KURKURE',
        badge: 'Top Rated',
        themeColor: 'amber',
        headline: 'Kurkure Masala Munch',
      },
      {
        productId: 'dolo-650',
        brandName: 'MICRO LABS',
        badge: '24/7 Care',
        themeColor: 'emerald',
        headline: 'Dolo 650 Tablets',
      },
      {
        productId: 'bisleri-1l',
        brandName: 'BISLERI',
        badge: 'Ice Cold',
        themeColor: 'sky',
        headline: 'Bisleri Pure 1L',
      },
      {
        productId: 'paper-napkins',
        brandName: 'ORIGAMI',
        badge: '2-Ply Soft',
        themeColor: 'rose',
        headline: 'Soft Tissue Napkins',
      },
    ];

    const spotCfgs =
      spotlights.length > 0
        ? spotlights.map((s) => ({
            productId: s.product_id,
            brandName: s.brand_name,
            badge: s.badge || 'Featured',
            themeColor: (s.theme_color || 'amber') as
              | 'amber'
              | 'emerald'
              | 'sky'
              | 'rose'
              | 'violet',
            headline: s.headline,
          }))
        : defaultSpotCfgs;

    const spotlightCards: Array<
      (typeof spotCfgs)[number] & { product: ProductItem }
    > = [];
    for (const cfg of spotCfgs) {
      const prod = byId.get(cfg.productId);
      if (prod && !usedIds.has(prod.id)) {
        usedIds.add(prod.id);
        spotlightCards.push({ ...cfg, product: prod });
      }
    }

    const bestsellers = takeByIds(['lays-magic-masala', 'coca-cola-can', 'electral-ors'], 3);
    const passengerFavorites = takeByIds(
      ['red-bull', 'dairy-milk', 'dettol-sanitizer', 'maggi-cuppa', 'tws-earbuds', 'amul-kool'],
      6
    );
    const citySpecial = takeByIds(
      ['soan-papdi', 'amul-lassi', 'jaljeera', 'haldiram-aloo-bhujia'],
      4
    );
    const chilledDrinks = takeByIds(
      [
        'sprite-can',
        'thums-up-can',
        'paper-boat-aamras',
        'tropicana-orange',
        'bisleri-2pack',
        'coca-cola-2pack',
      ],
      6,
      (p) => p.category_id === 'water-drinks'
    );
    const crispyBites = takeByIds(
      ['doritos', 'good-day', 'bourbon', 'rail-crunch-combo'],
      3,
      (p) => p.category_id === 'snacks'
    );
    const travelEssentialsKit = takeByIds(
      [
        'iphone-20w-charger',
        'dual-fast-charger',
        'powerbank',
        'vicks-vaporub',
        'saridon',
        'wet-wipes',
      ],
      6
    );
    const overnightCarePicks = takeByIds(
      ['neck-pillow', 'eye-mask-earplugs', 'toilet-sanitizer', 'odomos-spray'],
      3,
      (p) => ['sleep-comfort', 'medicines', 'hygiene-baby'].includes(p.category_id)
    );
    const chocoBakeryTreats = takeByIds(
      ['dairy-milk', 'perk', 'bourbon', 'soan-papdi', 'munch', 'good-day'],
      6,
      (p) => p.category_id === 'sweets-treats' || /dairy milk|perk|bourbon|soan|choco/i.test(p.name)
    );
    const moreOnBoard = allEssentials.filter((p) => !usedIds.has(p.id));

    return {
      bestsellers,
      spotlightCards,
      passengerFavorites,
      citySpecial,
      chilledDrinks,
      crispyBites,
      travelEssentialsKit,
      overnightCarePicks,
      chocoBakeryTreats,
      moreOnBoard,
    };
  }, [allEssentials, spotlights]);

  const cartStats = useMemo(() => {
    const list = Object.values(cart);
    const count = list.reduce((s, i) => s + i.quantity, 0);
    const total = list.reduce((s, i) => s + i.product.price * i.quantity, 0);
    const thumbs = list.slice(-3);
    return { count, total, list, thumbs };
  }, [cart]);

  const categoryPreviewItems = useMemo(() => {
    const funnelOrder = ['snacks', 'water-drinks', 'medicines', 'hygiene-baby', 'sweets-treats', 'electronics', 'sleep-comfort'];
    const preferredThumb: Record<string, string> = {
      snacks: '/products/kurkure-masala-munch.png',
      'water-drinks': '/products/coca-cola-can.png',
      medicines: '/products/dolo-650.png',
      'hygiene-baby': '/products/paper-napkins.png',
      'sweets-treats': '/products/dairy-milk.png',
      electronics: '/products/tws-earbuds.png',
      'sleep-comfort': '/products/neck-pillow.png',
    };
    const sorted = [...essentialsCategories].sort((a, b) => {
      const ia = funnelOrder.indexOf(a.id);
      const ib = funnelOrder.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    return sorted.map((cat) => {
      const rep = products.find((p) => p.category_id === cat.id);
      return {
        ...cat,
        image: preferredThumb[cat.id] || rep?.image_url || '/products/coca-cola-can.png',
      };
    });
  }, [essentialsCategories, products]);

  const submitProductSuggestion = async (text: string) => {
    onTrackBehavior?.('product_request', text, { suggestion_text: text, category: selectedCategory });
    await submitProductSuggestionDirect({
      user,
      suggestionText: text,
      trainNumber: journey.trainNumber || 'EXPRESS',
    });
  };

  const handleEssentialSuggest = async () => {
    const q = searchQuery.trim();
    if (!q || suggesting) return;
    setSuggesting(true);
    await submitProductSuggestion(q);
    setSuggestedQuery(q);
    setSuggesting(false);
  };

  const activeCategoryTheme = useMemo(
    () => ESSENTIALS_CATEGORY_THEMES[selectedCategory] || ESSENTIALS_CATEGORY_THEMES.all,
    [selectedCategory]
  );

  const useSlidingAll =
    activeTab === 'home' && selectedCategory === 'all' && !searchQuery;
  const activeSlide = HOME_ALL_SLIDES[heroSlideIdx] || HOME_ALL_SLIDES[0];
  const activeCatSlide = activeCatSlides[catSlideIdx] || activeCatSlides[0] || HOME_ALL_SLIDES[0];

  const computedTopHex = useMemo(() => {
    if (activeTab !== 'home') {
      return isDark ? '#0C0F14' : '#FFFFFF';
    }
    if (showHomeClosedUi) return '#FDE28A';
    if (useSlidingAll) return activeSlide.topHex;
    return activeCatSlide.topHex || activeCategoryTheme.topHex;
  }, [activeTab, isDark, showHomeClosedUi, useSlidingAll, activeSlide, activeCatSlide, activeCategoryTheme]);

  useEffect(() => {
    onHeaderColorChange?.(computedTopHex);
  }, [computedTopHex, onHeaderColorChange]);

  const renderEssentialCard = (product: ProductItem) => {
    const qty = cart[product.id]?.quantity || 0;
    const hasDiscount = product.mrp > product.price;

    return (
      <div
        key={product.id}
        onClick={() => onSelectProduct(product)}
        className="flex flex-col cursor-pointer active:scale-[0.98] transition-transform"
      >
        <div
          className={`relative rounded-[18px] aspect-square flex items-center justify-center p-2.5 overflow-hidden border transition-colors ${
            isDark
              ? 'bg-[#171B24] border-white/[0.06] hover:border-white/20'
              : 'bg-[#F4F6F8] border-slate-200/75 hover:border-emerald-300'
          }`}
        >
          <img
            src={product.image_url}
            alt={product.name}
            loading="eager"
            decoding="async"
            className={`w-[82%] h-[82%] object-contain ${
              isDark ? 'rounded-xl' : 'mix-blend-multiply'
            }`}
          />

          <span
            className={`absolute top-1.5 left-1.5 max-w-[82%] truncate text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md border ${
              isDark
                ? 'bg-[#0E1117]/92 text-slate-200 border-white/10'
                : 'bg-white/95 text-slate-700 border-slate-200 shadow-2xs'
            }`}
          >
            {product.unit}
          </span>

          <div
            className="absolute bottom-1.5 right-1.5 flex items-center justify-end"
            onClick={(e) => e.stopPropagation()}
          >
            {isPortalLocked ? (
              <span className="h-[27px] px-2 bg-slate-200 text-slate-600 font-black text-[9.5px] rounded-[9px] flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" />
                Locked
              </span>
            ) : qty === 0 ? (
              <motion.button
                whileTap={{ scale: 0.94, y: 1.5 }}
                onClick={() => onAddToCart(product)}
                className="h-[27px] min-w-[52px] bg-white border-[1.5px] border-[#074B27] border-b-[3.5px] border-b-[#074B27] active:border-b-[1.5px] text-[#0F172A] hover:bg-emerald-50 font-black text-[10.5px] px-2.5 rounded-[9px] shadow-xs flex items-center justify-center cursor-pointer transition-all"
              >
                ADD
              </motion.button>
            ) : (
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="h-[27px] min-w-[64px] flex items-center justify-between bg-[#0C831F] border border-[#075813] border-b-[3.5px] border-b-[#05450E] text-white rounded-[9px] shadow-xs overflow-hidden"
              >
                <button
                  onClick={() => onRemoveFromCart(product.id)}
                  className="h-full px-1.5 hover:bg-black/15 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-2.5 h-2.5 stroke-[2.6]" />
                </button>
                <span className="px-1 text-[10.5px] font-black tabular-nums leading-none">
                  {qty}
                </span>
                <button
                  onClick={() => onAddToCart(product)}
                  className="h-full px-1.5 hover:bg-black/15 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-2.5 h-2.5 stroke-[2.6]" />
                </button>
              </motion.div>
            )}
          </div>
        </div>

        <div className="mt-2 px-0.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {product.discount_label === 'Price Drop' ? (
              <span className="bg-[#F8CB46] text-[#0F172A] text-[12px] font-black px-1.5 py-0.2 rounded">
                ₹{product.price}
              </span>
            ) : (
              <span
                className={`text-[14px] font-black ${
                  isDark ? 'text-white' : 'text-[#0F172A]'
                }`}
              >
                ₹{product.price}
              </span>
            )}
            {hasDiscount && (
              <span className="text-[11px] text-slate-400 line-through font-medium">
                ₹{product.mrp}
              </span>
            )}
          </div>

          {product.discount_label && (
            <p className="text-[10px] font-bold text-[#0C831F] mt-0.5 leading-none">
              {product.discount_label}
            </p>
          )}

          <h3
            className={`mt-1 text-[12px] font-bold leading-[1.25] line-clamp-2 min-h-[30px] ${
              isDark ? 'text-slate-100' : 'text-slate-800'
            }`}
          >
            {product.name}
          </h3>
        </div>
      </div>
    );
  };

  const renderSuggestProductCard = (subtitleText: string) => (
    <div
      className={`rounded-2xl border px-3 py-3 space-y-2 ${
        isDark
          ? 'bg-[#141821] border-white/[0.08] shadow-xs'
          : 'bg-white border-slate-200/85 shadow-2xs'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/12 text-[#0C831F] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] font-black tracking-tight leading-tight truncate">
              Need something else?
            </p>
            <p className="text-[10.5px] font-medium text-slate-400 truncate">
              {subtitleText}
            </p>
          </div>
        </div>
        {footerSuggestSaved && (
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#0C831F] text-[10px] font-black">
            Request sent ✓
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <input
          value={footerSuggestion}
          onChange={(e) => {
            setFooterSuggestion(e.target.value);
            setFooterSuggestSaved(false);
          }}
          placeholder="Item or brand..."
          className={`flex-1 h-9 rounded-xl border px-3 text-xs font-semibold focus:outline-none focus:border-[#0C831F] ${
            isDark
              ? 'bg-[#0C0F14] border-white/15 text-white placeholder:text-slate-500'
              : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
          }`}
        />
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          disabled={!footerSuggestion.trim() || footerSuggestSending}
          onClick={async () => {
            const q = footerSuggestion.trim();
            if (!q) return;
            setFooterSuggestSending(true);
            await submitProductSuggestion(q);
            setFooterSuggestSending(false);
            setFooterSuggestSaved(true);
            setFooterSuggestion('');
          }}
          className="h-9 px-3.5 rounded-xl bg-[#0C831F] hover:bg-[#0A6E1A] text-white font-black text-[11.5px] cursor-pointer disabled:opacity-50 shrink-0"
        >
          {footerSuggestSending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            'Request'
          )}
        </motion.button>
      </div>
    </div>
  );

  const renderAppBrandFooter = (compact = false) => (
    <div
      className={`${compact ? '-mx-4 pt-8 pb-24' : 'mt-7 -mx-3.5 pt-10 pb-32'} px-5 border-t select-none ${
        isDark
          ? 'border-white/[0.06] bg-gradient-to-b from-transparent to-[#090B0F]'
          : 'border-slate-200/75 bg-gradient-to-b from-[#FFFFFF] via-[#F5F7FA] to-[#EDF1F5]'
      }`}
    >
      <p
        className={`text-[33px] font-black leading-[1.01] tracking-[-0.045em] ${
          isDark ? 'text-slate-600/85' : 'text-[#BAC2CE]'
        }`}
      >
        India&apos;s Train
        <br />
        Delivery App
      </p>

      <div
        className={`mt-4 pt-3 border-t flex items-center gap-1.5 text-[11.5px] font-bold ${
          isDark
            ? 'border-white/[0.06] text-slate-500'
            : 'border-slate-200/80 text-slate-400'
        }`}
      >
        <span>Crafted with</span>
        <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
        <span>for Train Passengers</span>
      </div>
    </div>
  );

  const pageBgStyle =
    activeTab === 'home' && !showHomeClosedUi
      ? isDark
        ? activeCategoryTheme.pageDarkBg
        : activeCategoryTheme.pageLightBg
      : undefined;

  return (
    <div
      style={pageBgStyle ? { backgroundColor: pageBgStyle } : undefined}
      className={`min-h-dvh w-full max-w-[430px] mx-auto overflow-x-clip flex flex-col relative transition-colors duration-500 ${
        activeTab === 'home' ? 'pb-0' : 'pb-32'
      } ${
        isDark ? 'bg-[#0C0F14] text-white' : 'bg-[#FFFFFF] text-[#0F172A]'
      }`}
    >
      {/* ---------------- HOME TAB HEADER (Full-Bleed Scenic Video-Effect Backdrop Across Home & Categories) ---------------- */}
      {activeTab === 'home' && (() => {
        const isClosedYellow = showHomeClosedUi;
        const bannerSlides = useSlidingAll ? HOME_ALL_SLIDES : activeCatSlides;
        const activeBannerIdx = useSlidingAll
          ? heroSlideIdx % HOME_ALL_SLIDES.length
          : catSlideIdx % Math.max(bannerSlides.length, 1);
        const currentBanner = bannerSlides[activeBannerIdx] || activeSlide;

        const renderCampaignTypography = (s: CampaignBannerSlide) => {
          if (s.styleVariant === 'editorial') {
            return (
              <div className="flex flex-col items-center">
                <span className="px-2.5 py-0.5 rounded-full bg-black/45 border border-white/25 text-white text-[9.5px] font-black uppercase tracking-[0.16em] shadow-xs">
                  {s.eyebrow}
                </span>
                <div className="mt-1.5 flex flex-col items-center leading-none">
                  <span className="text-[24px] font-black uppercase tracking-[-0.02em] text-amber-300/95 drop-shadow-[0_3px_10px_rgba(0,0,0,0.6)]">
                    {s.headlinePrimary}
                  </span>
                  {s.headlineAccent && (
                    <span className="-mt-1.5 font-serif italic text-[24px] font-bold tracking-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)]">
                      {s.headlineAccent}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] font-semibold text-white/95 drop-shadow-xs">
                  {s.sub}
                </p>
              </div>
            );
          }

          if (s.styleVariant === 'genuine') {
            return (
              <div className="flex flex-col items-center">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-100/95 drop-shadow-xs">
                  {s.eyebrow}
                </span>
                <h2 className="mt-1 text-[23px] font-black tracking-tight leading-[1.06] text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)]">
                  <span className="border-b-[3px] border-[#FDE047] pb-0.5 text-[#FEF08A]">
                    {s.headlinePrimary}
                  </span>{' '}
                  {s.headlineAccent}
                </h2>
                <p className="mt-1.5 text-[11px] font-semibold text-white/95 drop-shadow-xs">
                  {s.sub}
                </p>
              </div>
            );
          }

          return (
            <div className="flex flex-col items-center">
              <span
                className={`px-3 py-0.5 rounded-md text-[9.5px] font-black uppercase tracking-wider shadow-md ${
                  s.badgeClass || '-rotate-1 bg-white text-[#7A0A47]'
                }`}
              >
                {s.eyebrow}
              </span>
              <h2 className="mt-1.5 text-[24px] font-black tracking-tight leading-[1.04] text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.45)]">
                {s.headlinePrimary}
                {s.headlineAccent && (
                  <>
                    <br />
                    <span className={s.accentColorClass || 'text-[#FDE047]'}>
                      {s.headlineAccent}
                    </span>
                  </>
                )}
              </h2>
              <p className="mt-1 text-[11px] font-semibold text-white/95 drop-shadow-xs">
                {s.sub}
              </p>
            </div>
          );
        };

        return (
        <div
          className={`relative w-full overflow-hidden transition-colors duration-700 ${
            isClosedYellow
              ? 'bg-gradient-to-b from-[#FDE28A] via-[#F7CE5B] to-[#F2C341] text-[#1A1607]'
              : 'bg-[#121622] text-white'
          }`}
        >
          {/* Full-Bleed Animated Studio Backdrop + Sunburst Beams Extending to y = 0 */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            {bannerSlides.map((s, idx) => (
              <div
                key={`scenic-layer-${s.id}`}
                style={{ background: s.headerBg }}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  idx === activeBannerIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                {s.heroImage && (
                  <img
                    src={s.heroImage}
                    alt=""
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className={`w-full h-full object-cover ${
                      s.layoutType === 'hero-left' ? 'object-right-bottom' : 'object-bottom'
                    } select-none ${
                      idx === activeBannerIdx && activeTab === 'home' && !searchOpen && !featuredCollection
                        ? 'rq-hero-drift opacity-95'
                        : 'opacity-80'
                    }`}
                  />
                )}
                {s.layoutType === 'hero-left' && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(11,16,35,0.92) 0%, rgba(11,16,35,0.72) 45%, rgba(11,16,35,0.12) 100%)',
                    }}
                  />
                )}
                {s.layoutType === 'carnival-grand' && (
                  <>
                    <div
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[-30px] w-80 h-44 rounded-full opacity-55 blur-2xl"
                      style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.65) 0%, transparent 72%)' }}
                    />
                    <svg
                      viewBox="0 0 430 220"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 w-full h-full"
                    >
                      <path
                        d="M0 198 Q 215 135 430 198 L 430 220 L 0 220 Z"
                        fill="rgba(56,189,248,0.22)"
                      />
                      <path
                        d="M-20 206 Q 215 152 450 206"
                        fill="none"
                        stroke="rgba(253,224,71,0.45)"
                        strokeWidth="2.5"
                      />
                      {/* Confetti gems & sparkles */}
                      <polygon points="56,56 64,62 56,68 48,62" fill="#FDE047" opacity="0.85" />
                      <polygon points="366,46 375,54 366,62 357,54" fill="#38BDF8" opacity="0.9" />
                      <polygon points="94,104 100,111 94,118 88,111" fill="#FB7185" opacity="0.85" />
                      <polygon points="328,112 336,118 328,124 320,118" fill="#FDE047" opacity="0.85" />
                      <circle cx="42" cy="116" r="3" fill="#FFFFFF" opacity="0.7" />
                      <circle cx="386" cy="108" r="3.5" fill="#FDE047" opacity="0.75" />
                      <circle cx="116" cy="34" r="2.5" fill="#7DD3FC" opacity="0.8" />
                      <circle cx="312" cy="36" r="2.5" fill="#FFFFFF" opacity="0.75" />
                    </svg>
                  </>
                )}
                {s.layoutType === 'spotlight-care' && (
                  <>
                    <div
                      className="pointer-events-none absolute -left-8 bottom-[-36px] w-64 h-64 rounded-full opacity-55 blur-xl"
                      style={{ background: 'radial-gradient(circle, rgba(94,234,212,0.42) 0%, transparent 68%)' }}
                    />
                    <svg
                      viewBox="0 0 430 220"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
                    >
                      <path
                        d="M 190 0 Q 250 110 175 220 L 430 220 L 430 0 Z"
                        fill="rgba(255,255,255,0.16)"
                      />
                    </svg>
                  </>
                )}
                {s.layoutType === 'wave-relief' && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 opacity-45"
                      style={{
                        background:
                          'radial-gradient(ellipse at 50% 100%, rgba(45,212,191,0.34) 0%, transparent 72%)',
                      }}
                    />
                    <svg
                      viewBox="0 0 430 140"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-0 bottom-2 w-full h-[108px] opacity-25"
                    >
                      <path
                        d="M0 78 L66 78 L80 42 L95 104 L110 56 L124 78 L296 78 L312 46 L326 102 L342 60 L356 78 L430 78"
                        fill="none"
                        stroke="#99F6E4"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </>
                )}
                {s.layoutType === 'wave-pharma' && (() => {
                  const isEmerald = s.id === 'meds-genuine';
                  return (
                    <>
                      <div
                        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-0 w-80 h-32 rounded-full opacity-40 blur-2xl"
                        style={{
                          background: isEmerald
                            ? 'radial-gradient(circle, rgba(16,185,129,0.55) 0%, transparent 70%)'
                            : 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, transparent 70%)',
                        }}
                      />
                      <svg
                        viewBox="0 0 430 130"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[96px] opacity-35"
                      >
                        <path
                          d="M0 78 C 95 25, 190 108, 285 48 C 350 8, 395 45, 430 34 L 430 130 L 0 130 Z"
                          fill={isEmerald ? 'rgba(16,185,129,0.34)' : 'rgba(56,189,248,0.34)'}
                        />
                        <path
                          d="M0 96 C 120 62, 240 120, 430 70 L 430 130 L 0 130 Z"
                          fill="rgba(255,255,255,0.18)"
                        />
                      </svg>
                    </>
                  );
                })()}
                {s.layoutType === 'cyber-tech' && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(56,189,248,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.35) 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                      }}
                    />
                    <div
                      className="pointer-events-none absolute right-2 top-6 w-52 h-52 rounded-full opacity-55 blur-2xl"
                      style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, transparent 68%)' }}
                    />
                  </>
                )}
                {s.hasStarburst && (
                  <div
                    className="absolute left-1/2 top-[68%] w-[540px] h-[540px] opacity-55 rq-spin-slow"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.08) 0deg 9deg, transparent 9deg 22.5deg)',
                    }}
                  />
                )}
                {s.hasChecks && (
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(255,255,255,0.5) 1.5px, transparent 1.5px)',
                      backgroundSize: '20px 20px',
                    }}
                  />
                )}
              </div>
            ))}

            {!isClosedYellow && (
              <div
                className="absolute inset-0 transition-all duration-1000"
                style={{
                  background: `linear-gradient(180deg, ${currentBanner.topHex}EB 0%, ${currentBanner.topHex}94 36%, rgba(8,12,20,0.18) 72%, rgba(8,12,20,0.22) 100%)`,
                }}
              />
            )}
          </div>

          {isClosedYellow && (
            <div
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background: searchQuery
                  ? 'linear-gradient(180deg, rgba(253,226,138,0.98) 0%, rgba(247,206,91,0.94) 100%)'
                  : 'linear-gradient(180deg, rgba(253,226,138,0.98) 0%, rgba(247,206,91,0.94) 38%, rgba(20,24,33,0.84) 70%, rgba(15,19,28,0.94) 100%)',
              }}
            />
          )}

          {/* Top Bar (Safe-Area Aware) */}
          <div className="relative z-20 px-4 pt-safe-4 pb-1">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 whitespace-nowrap overflow-hidden h-[20px]">
                  <p
                    className={`text-[10.5px] font-black tracking-wide shrink-0 ${
                      isClosedYellow ? 'text-[#46380B]' : 'text-emerald-200'
                    }`}
                  >
                    {isClosedYellow
                      ? (() => {
                          const raw = String(storeSettings.closed_message || '').trim();
                          if (
                            !raw ||
                            /temporarily paused|reopens shortly|store is currently closed/i.test(raw)
                          ) {
                            return 'Due to high demand';
                          }
                          return raw.length > 26 ? `${raw.slice(0, 24).trim()}…` : raw;
                        })()
                      : 'RailQuick in'}
                  </p>
                  {!isClosedYellow &&
                    journey.sourceType === 'pnr' &&
                    journey.isPnrVerified &&
                    anvtCutoff?.hasValidEta &&
                    anvtCutoff.formattedCountdown &&
                    journey.serviceability?.anvtStatus !== 'current' && (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-extrabold tabular-nums border shrink-0 ${
                          anvtCutoff.isOrderingClosed
                            ? 'bg-rose-500/25 border-rose-300/50 text-rose-100'
                            : 'bg-black/30 border-white/15 text-emerald-100'
                        }`}
                      >
                        <Clock className="w-2.5 h-2.5 shrink-0" />
                        <span>
                          {anvtCutoff.hasPassedAnvt
                            ? 'Departed ANVT'
                            : anvtCutoff.isOriginAnvt
                            ? `Departs ${anvtCutoff.formattedCountdown}`
                            : `ANVT in ${anvtCutoff.formattedCountdown}`}
                        </span>
                      </span>
                    )}
                </div>

                {isClosedYellow ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (journey.sourceType === 'pnr' && journey.isPnrVerified) {
                        setSeatModalOpen(true);
                      } else if (onOpenPnrModal) {
                        onOpenPnrModal();
                      } else {
                        setSeatModalOpen(true);
                      }
                    }}
                    className="w-full text-left cursor-pointer mt-0.5 block"
                  >
                    <div className="flex items-center gap-2">
                      <h1 className="text-[20px] font-black tracking-tight text-[#1A1607] leading-tight truncate">
                        Currently unavailable
                      </h1>
                      <span className="w-5 h-5 rounded-full bg-[#D11A3A] text-white flex items-center justify-center shrink-0 shadow-2xs">
                        <svg
                          viewBox="0 0 16 16"
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                        >
                          <path
                            d="M2.5 11.5 L6.5 7.5 L9 9.5 L13.5 4.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M10.5 4.5 H13.5 V7.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[12px] font-semibold leading-tight text-[#46380B] max-w-full">
                      <span className="truncate">
                        {journey.sourceType === 'pnr' && journey.isPnrVerified
                          ? `${journey.trainName} • Coach ${(journey.coach || 'Coach').replace(/^Coach\s*/i, '')}, Seat ${journey.seatNumber}`
                          : 'Tap to add PNR & Coach'}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-80 shrink-0" />
                    </div>
                  </button>
                ) : journey.sourceType === 'pnr' && journey.isPnrVerified ? (
                  <button
                    type="button"
                    onClick={() => setSeatModalOpen(true)}
                    className="w-full text-left cursor-pointer mt-0.5 group block"
                  >
                    <h1 className="text-[19.5px] font-extrabold tracking-tight text-white leading-tight truncate max-w-full">
                      {journey.trainName}
                    </h1>
                    <div className="mt-0.5 flex items-center gap-1 text-[12px] font-semibold leading-tight text-white/90 group-hover:text-white max-w-full">
                      <span className="truncate">
                        #{journey.trainNumber} • Coach {(journey.coach || 'Coach').replace(/^Coach\s*/i, '')}, Seat {journey.seatNumber}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-85 shrink-0" />
                    </div>
                  </button>
                ) : (
                  (() => {
                    const isUsableLocLabel = (lbl?: string | null) =>
                      Boolean(
                        lbl &&
                          !/^(express seat delivery|location permission off|location unavailable|live location)$/i.test(
                            lbl.trim()
                          )
                      );
                    const detectedLabel = isUsableLocLabel(userLocation?.label)
                      ? userLocation!.label
                      : isUsableLocLabel(user.lastLocation?.label)
                      ? user.lastLocation!.label
                      : null;
                  return (
                      <button
                        type="button"
                        onClick={() => {
                          onRefreshLocation?.();
                          if (onOpenPnrModal) {
                            onOpenPnrModal();
                          } else {
                            setSeatModalOpen(true);
                          }
                        }}
                        className="w-full text-left cursor-pointer mt-0.5 group block"
                      >
                        {detectedLabel ? (
                          <h1 className="text-[19.5px] font-extrabold tracking-tight text-white leading-tight flex items-center gap-1 max-w-full">
                            <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0 stroke-[2.5]" />
                            <span className="truncate">{detectedLabel}</span>
                          </h1>
                        ) : userLocation === null ? (
                          <h1 className="text-[19.5px] font-extrabold tracking-tight text-white leading-tight flex items-center gap-1 max-w-full">
                            <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0 stroke-[2.5] animate-pulse" />
                            <span className="truncate">Fetching location...</span>
                          </h1>
                        ) : (
                          <h1 className="text-[19.5px] font-extrabold tracking-tight text-white leading-tight flex items-center gap-1 max-w-full">
                            <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0 stroke-[2.5]" />
                            <span className="truncate">Tap to add location</span>
                          </h1>
                        )}
                        <div className="mt-0.5 flex items-center gap-1 text-[12px] font-semibold leading-tight text-white/90 group-hover:text-white max-w-full">
                          <span className="truncate">
                            {journey.trainNumber && journey.trainNumber !== 'EXPRESS'
                              ? `#${journey.trainNumber} • ${journey.trainName}`
                              : 'Add PNR & Coach'}
                          </span>
                          <ChevronDown className="w-3.5 h-3.5 opacity-85 shrink-0" />
                        </div>
                      </button>
                    );
                  })()
                )}
              </div>

              {/* Clean Profile Avatar on Top Right */}
              <div className="flex items-center shrink-0 mt-0.5">
                <button
                  type="button"
                  onClick={() => onOpenAccount('main')}
                  className={`w-9 h-9 rounded-full bg-white/95 overflow-hidden flex items-center justify-center cursor-pointer shadow-sm border active:scale-95 transition-transform ${
                    isClosedYellow ? 'border-[#C7A132]/50' : 'border-white/60'
                  }`}
                  title="Your Account"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-4 h-4 text-slate-800" />
                  )}
                </button>
              </div>
            </div>

            {/* Unified Blinkit Search Bar + Integrated Mic Divider */}
            <div className="mt-3">
              <div
                className={`w-full flex items-center gap-2.5 rounded-[14px] pl-3.5 pr-1.5 h-[48px] transition-all shadow-[0_8px_24px_rgba(0,0,0,0.16)] ${
                  isClosedYellow
                    ? 'bg-white border-[1.5px] border-[#C9A01E] ring-1 ring-white/60 text-[#1A1607]'
                    : isListening
                    ? 'bg-white border-2 border-[#0C831F] ring-4 ring-[#22C55E]/25 text-slate-900'
                    : 'bg-white border-[1.5px] border-slate-300/95 ring-1 ring-black/[0.04] focus-within:border-[#0C831F] focus-within:ring-2 focus-within:ring-[#0C831F]/20 text-slate-900'
                }`}
              >
                <Search className="w-[18px] h-[18px] shrink-0 text-[#1E293B] stroke-[2.2]" />
                <TypingSearchField
                  inputRef={searchInputRef}
                  isClosedYellow={isClosedYellow}
                  searchQuery={searchQuery}
                  isListening={isListening || voicePhase === 'transitioning'}
                  voiceLiveText={voiceLiveTranscript}
                  voiceStatusNote={voiceStatusNote}
                  onFocus={() => {
                    if (!isCutoffLocked) openDedicatedSearch();
                  }}
                  onChange={(val) => {
                    cancelVoiceAutoType();
                    setSearchQuery(val);
                    if (val) {
                      setVoiceStatusNote(null);
                      if (!isCutoffLocked) setSearchOpen(true);
                    }
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      cancelVoiceAutoType();
                      setSearchQuery('');
                      setVoiceStatusNote(null);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <span className="h-5 w-[1px] bg-slate-200/90 shrink-0" />
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={handleVoiceSearch}
                  aria-label="Voice Search"
                  className={`relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    isListening
                      ? 'bg-[#0C831F] text-white'
                      : 'text-[#1E293B] hover:bg-slate-100'
                  }`}
                  title="Search by voice"
                >
                  {isListening && (
                    <span className="absolute inset-0 rounded-xl border border-[#0C831F] animate-ping opacity-60" />
                  )}
                  <Mic className="w-[17px] h-[17px] stroke-[2.2] relative z-10" />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Full-Bleed Animated E-Commerce Hero Carousel (Runs Across Both Home & Categories!) */}
          {!searchQuery && !isCutoffLocked && (
            <div
              onTouchStart={(e) => {
                heroTouchStartX.current = e.touches[0]?.clientX ?? null;
                setHeroDragX(0);
              }}
              onTouchMove={(e) => {
                if (bannerSlides.length <= 1 || heroTouchStartX.current === null) return;
                const curX = e.touches[0]?.clientX ?? heroTouchStartX.current;
                const dx = curX - heroTouchStartX.current;
                setHeroDragX(Math.max(-140, Math.min(140, dx)));
              }}
              onTouchEnd={(e) => {
                if (bannerSlides.length <= 1 || heroTouchStartX.current === null) {
                  setHeroDragX(0);
                  return;
                }
                const endX = e.changedTouches[0]?.clientX ?? heroTouchStartX.current;
                const deltaX = endX - heroTouchStartX.current;
                heroTouchStartX.current = null;
                setHeroDragX(0);
                if (deltaX < -30) {
                  if (useSlidingAll) setHeroSlideIdx((i) => (i + 1) % HOME_ALL_SLIDES.length);
                  else setCatSlideIdx((i) => (i + 1) % bannerSlides.length);
                } else if (deltaX > 30) {
                  if (useSlidingAll)
                    setHeroSlideIdx((i) => (i - 1 + HOME_ALL_SLIDES.length) % HOME_ALL_SLIDES.length);
                  else setCatSlideIdx((i) => (i - 1 + bannerSlides.length) % bannerSlides.length);
                }
              }}
              className="relative z-10 shrink-0 overflow-hidden select-none touch-pan-y h-[214px]"
            >
              <div
                className={`flex w-full h-full will-change-transform ${
                  heroDragX === 0
                    ? 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                    : 'transition-none'
                }`}
                style={{
                  transform: `translate3d(calc(-${activeBannerIdx * 100}% + ${heroDragX}px), 0, 0)`,
                }}
              >
                {bannerSlides.map((s, slidePosition) => {
                  const isCurrentSlide =
                    slidePosition === activeBannerIdx &&
                    activeTab === 'home' &&
                    !isCheckoutOpen &&
                    !searchOpen &&
                    !featuredCollection;
                  const layout = s.layoutType || 'centered';

                  if (layout === 'carnival-grand') {
                    const assets = s.showcaseAssets || [];
                    return (
                      <div
                        key={s.id}
                        onClick={() => {
                          if (useSlidingAll) selectCategoryClean(s.ctaTargetCategory);
                        }}
                        className="relative w-full h-full shrink-0 flex flex-col items-center justify-start pt-3 pb-9 px-14 text-center overflow-hidden cursor-pointer"
                      >
                        {/* Silky balanced parallax product framing around Train Journey Essentials hero typography */}
                        {assets[0] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, -3.5, 0], rotate: -14 } : { y: 0, rotate: -14 }}
                            transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
                            src={assets[0]}
                            alt=""
                            className="pointer-events-none absolute -left-1.5 bottom-3 w-15 h-20 object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.5)] z-20 will-change-transform"
                          />
                        )}
                        {assets[1] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, 2.5, 0], rotate: 10 } : { y: 0, rotate: 10 }}
                            transition={{ duration: 6.0, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                            src={assets[1]}
                            alt=""
                            className="pointer-events-none absolute left-9 bottom-1.5 w-10 h-17 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] opacity-95 z-10 will-change-transform"
                          />
                        )}
                        {assets[2] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, -2.5, 0], rotate: 13 } : { y: 0, rotate: 13 }}
                            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
                            src={assets[2]}
                            alt=""
                            className="pointer-events-none absolute left-2.5 top-2.5 w-11 h-12 object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)] opacity-95 will-change-transform"
                          />
                        )}
                        {assets[3] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, -3.5, 0], rotate: 13 } : { y: 0, rotate: 13 }}
                            transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                            src={assets[3]}
                            alt=""
                            className="pointer-events-none absolute -right-1 bottom-3 w-14 h-18 object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.5)] z-20 will-change-transform"
                          />
                        )}
                        {assets[4] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, 2.5, 0], rotate: -9 } : { y: 0, rotate: -9 }}
                            transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.55 }}
                            src={assets[4]}
                            alt=""
                            className="pointer-events-none absolute right-9 bottom-1.5 w-12 h-12 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] opacity-95 z-10 will-change-transform"
                          />
                        )}
                        {assets[5] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, -3, 0], rotate: -11 } : { y: 0, rotate: -11 }}
                            transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                            src={assets[5]}
                            alt=""
                            className="pointer-events-none absolute right-2.5 top-2.5 w-11 h-11 object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)] opacity-95 will-change-transform"
                          />
                        )}

                        <div
                          className={`relative z-20 flex flex-col items-center max-w-[238px] transition-all duration-700 ${
                            isCurrentSlide ? 'opacity-100 scale-100' : 'opacity-70 scale-95'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shadow-md ${
                              s.badgeClass || '-rotate-2 bg-[#FDE047] text-[#0A194E]'
                            }`}
                          >
                            <Zap className="w-2.5 h-2.5" />
                            <span>{s.eyebrow}</span>
                          </span>

                          <div className="mt-1.5 flex flex-col items-center leading-none">
                            <span className="text-[11px] font-black uppercase tracking-[0.26em] text-sky-200 drop-shadow-xs">
                              {s.headlinePrimary}
                            </span>
                            <span className="mt-0.5 text-[29px] font-black tracking-tight leading-none text-white drop-shadow-[0_4px_0_rgba(8,22,68,0.65)]">
                              {s.headlineAccent}
                            </span>
                          </div>

                          <p className="mt-1 font-serif italic text-[13.5px] font-bold text-[#FEF08A] drop-shadow-xs">
                            {s.sub}
                          </p>

                          {useSlidingAll && (
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectCategoryClean(s.ctaTargetCategory);
                              }}
                              className={`relative overflow-hidden mt-2 inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-[11px] font-black shadow-lg cursor-pointer ${s.ctaClass}`}
                            >
                              <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent rq-sheen" />
                              <span className="relative z-10">{s.ctaText}</span>
                              <ArrowRight className="w-3.5 h-3.5 relative z-10" />
                            </motion.button>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (layout === 'spotlight-care') {
                    const assets = s.showcaseAssets || [];
                  return (
                      <div
                        key={s.id}
                        onClick={() => {
                          if (useSlidingAll) selectCategoryClean(s.ctaTargetCategory);
                        }}
                        className="relative w-full h-full shrink-0 px-4 pt-3.5 pb-10 flex items-center justify-between gap-2 overflow-hidden cursor-pointer"
                      >
                        <div className="relative z-10 w-[42%] h-[152px] flex items-end justify-center pb-2">
                          <div className="w-28 h-28 rounded-full bg-[#4ADE80]/20 border border-[#86EFAC]/25 absolute bottom-2" />
                          {assets[0] && (
                            <motion.img
                              animate={isCurrentSlide ? { y: [0, -5, 0], rotate: -6 } : { y: 0, rotate: -6 }}
                              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                              src={assets[0]}
                              alt=""
                              className="relative z-10 w-16 h-24 object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)] -translate-x-2"
                            />
                          )}
                          {assets[1] && (
                            <motion.img
                              animate={isCurrentSlide ? { y: [0, 4, 0], rotate: 9 } : { y: 0, rotate: 9 }}
                              transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
                              src={assets[1]}
                              alt=""
                              className="absolute right-1 bottom-2 z-20 w-16 h-16 object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,0.45)]"
                            />
                          )}
                          {assets[2] && (
                            <motion.img
                              animate={isCurrentSlide ? { y: [0, -3, 0], rotate: -12 } : { y: 0, rotate: -12 }}
                              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
                              src={assets[2]}
                              alt=""
                              className="absolute left-0 bottom-3 z-20 w-12 h-12 object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]"
                            />
                          )}
                        </div>

                        <div className="relative z-10 w-[58%] flex flex-col items-end text-right">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D9F94C] text-[#042F2E] text-[9px] font-black uppercase tracking-wider shadow-sm">
                            <ShieldCheck className="w-3 h-3" />
                            <span>{s.eyebrow}</span>
                          </span>
                          <h2 className="mt-2 text-[22px] font-black tracking-tight leading-[1.06] text-white drop-shadow-sm">
                            <span className="text-[#D9F94C]">{s.headlinePrimary}</span>
                            <br />
                            {s.headlineAccent}
                          </h2>
                          <p className="mt-1.5 text-[10.5px] font-semibold text-emerald-100/90 leading-snug">
                            {s.sub}
                          </p>
                          {useSlidingAll && (
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectCategoryClean(s.ctaTargetCategory);
                              }}
                              className={`relative overflow-hidden mt-2.5 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[10.5px] font-black shadow-md cursor-pointer ${s.ctaClass}`}
                            >
                              <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-black/10 to-transparent rq-sheen" />
                              <span className="relative z-10">{s.ctaText}</span>
                              <ArrowRight className="w-3 h-3 relative z-10" />
                            </motion.button>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (layout === 'wave-relief') {
                    const assets = s.showcaseAssets || [];
                  return (
                      <div
                        key={s.id}
                        onClick={() => {
                          if (useSlidingAll) {
                            onTrackBehavior?.('banner_click', s.id, { category: s.ctaTargetCategory });
                            selectCategoryClean(s.ctaTargetCategory);
                          }
                        }}
                        className="relative w-full h-full shrink-0 flex flex-col items-center justify-start pt-4 pb-10 px-12 text-center overflow-hidden cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 border border-teal-200/35 text-teal-100 text-[9px] font-black uppercase tracking-[0.16em] shadow-xs">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#D9F94C]" />
                          <span>{s.eyebrow}</span>
                        </span>

                        <h2 className="mt-2 text-[24px] font-black tracking-tight leading-[1.06] text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]">
                          <span className="relative inline-block text-[#FDE047]">
                            {s.headlinePrimary}
                            <svg
                              viewBox="0 0 120 12"
                              className="w-full h-2.5 -mt-0.5 text-[#FDE047]"
                              preserveAspectRatio="none"
                            >
                              <path
                                d="M2 8 Q 60 1 118 7"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                              />
                            </svg>
                          </span>{' '}
                          <span className="text-white">{s.headlineAccent}</span>
                        </h2>

                        <p className="mt-1 text-[10.5px] font-semibold text-teal-100/95 max-w-[230px]">
                          {s.sub}
                        </p>

                        {useSlidingAll && (
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTrackBehavior?.('banner_click', s.id, { category: s.ctaTargetCategory });
                              selectCategoryClean(s.ctaTargetCategory);
                            }}
                            className={`relative overflow-hidden mt-2.5 inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-[10.5px] font-black shadow-md cursor-pointer ${s.ctaClass}`}
                          >
                            <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent rq-sheen" />
                            <span className="relative z-10">{s.ctaText}</span>
                            <ArrowRight className="w-3 h-3 relative z-10" />
                          </motion.button>
                        )}

                        {assets[0] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, -4, 0], rotate: -10 } : { y: 0, rotate: -10 }}
                            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                            src={assets[0]}
                            alt=""
                            className="pointer-events-none absolute left-2 bottom-4 w-13 h-15 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]"
                          />
                        )}
                        {assets[1] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, 3, 0], rotate: 8 } : { y: 0, rotate: 8 }}
                            transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                            src={assets[1]}
                            alt=""
                            className="pointer-events-none absolute left-2 top-3 w-11 h-12 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)] opacity-95"
                          />
                        )}
                        {assets[2] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, -4, 0], rotate: 9 } : { y: 0, rotate: 9 }}
                            transition={{ duration: 4.7, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
                            src={assets[2]}
                            alt=""
                            className="pointer-events-none absolute right-2 bottom-4 w-13 h-16 object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]"
                          />
                        )}
                        {assets[3] && (
                          <motion.img
                            animate={isCurrentSlide ? { y: [0, 3, 0], rotate: -9 } : { y: 0, rotate: -9 }}
                            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                            src={assets[3]}
                            alt=""
                            className="pointer-events-none absolute right-2 top-3 w-11 h-12 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)] opacity-95"
                          />
                        )}
                      </div>
                    );
                  }

                  if (layout === 'wave-pharma') {
                    const assets = s.showcaseAssets || [];
                  return (
                      <div
                        key={s.id}
                        className="relative w-full h-full shrink-0 flex flex-col items-center justify-start pt-4 pb-12 px-8 text-center overflow-hidden"
                      >
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-cyan-200/35 text-cyan-100 text-[9.5px] font-black uppercase tracking-[0.16em] shadow-xs">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#D9F94C]" />
                          <span>{s.eyebrow}</span>
                        </span>
                        <h2 className="mt-2.5 text-[25px] font-black tracking-tight leading-[1.04] text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.4)]">
                          <span className="relative inline-block text-[#FEF08A]">
                            {s.headlinePrimary}
                            <svg
                              viewBox="0 0 120 12"
                              className="w-full h-2.5 -mt-0.5 text-[#38BDF8]"
                              preserveAspectRatio="none"
                            >
                              <path
                                d="M2 8 Q 60 1 118 7"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                              />
                            </svg>
                          </span>{' '}
                          <span className="text-white">{s.headlineAccent}</span>
                        </h2>
                        <p className="mt-1 text-[11px] font-semibold text-sky-100/95 max-w-[230px]">
                          {s.sub}
                        </p>

                        {/* Symmetrical docked coastal shelf cutouts safely clear of bottom-left Back Pill */}
                        {assets[0] && (
                          <motion.img
                            animate={{ y: [0, -4, 0], rotate: -10 }}
                            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
                            src={assets[0]}
                            alt=""
                            className="pointer-events-none absolute left-2.5 bottom-12 w-14 h-14 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]"
                          />
                        )}
                        {assets[1] && (
                          <motion.img
                            animate={{ y: [0, 3, 0], rotate: 8 }}
                            transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
                            src={assets[1]}
                            alt=""
                            className="pointer-events-none absolute left-14 bottom-12 w-12 h-14 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.42)] opacity-95"
                          />
                        )}
                        {assets[2] && (
                          <motion.img
                            animate={{ y: [0, -4, 0], rotate: 8 }}
                            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
                            src={assets[2]}
                            alt=""
                            className="pointer-events-none absolute right-2.5 bottom-9 w-15 h-20 object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]"
                          />
                        )}
                        {assets[3] && (
                          <motion.img
                            animate={{ y: [0, 3, 0], rotate: -8 }}
                            transition={{ duration: 5.3, repeat: Infinity, ease: 'easeInOut', delay: 0.35 }}
                            src={assets[3]}
                            alt=""
                            className="pointer-events-none absolute right-14 bottom-6 w-11 h-12 object-contain drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)] opacity-95"
                          />
                        )}
                      </div>
                    );
                  }

                  if (layout === 'cyber-tech') {
                    const assets = s.showcaseAssets || [];
                  return (
                      <div
                        key={s.id}
                        className="relative w-full h-full shrink-0 px-4 pt-3.5 pb-11 flex items-center justify-between gap-2 overflow-hidden"
                      >
                        <div className="relative z-10 w-[57%] flex flex-col items-start text-left">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-400/15 border border-sky-300/35 text-sky-200 text-[9px] font-black uppercase tracking-[0.14em]">
                            <Zap className="w-3 h-3 text-sky-300" />
                            <span>{s.eyebrow}</span>
                          </span>
                          <h2 className="mt-2 leading-[0.98] tracking-tight">
                            <span className="block text-[24px] font-black uppercase bg-gradient-to-r from-white via-sky-200 to-cyan-300 bg-clip-text text-transparent">
                              {s.headlinePrimary}
                            </span>
                            <span className="block font-serif italic text-[19px] font-bold text-sky-200/95 mt-0.5">
                              {s.headlineAccent}
                            </span>
                          </h2>
                          <p className="mt-1.5 text-[10.5px] font-semibold text-slate-300 leading-snug max-w-[200px]">
                            {s.sub}
                          </p>
                        </div>

                        <div className="relative z-10 w-[43%] h-[150px] flex items-center justify-center pb-2">
                          <div className="w-32 h-32 rounded-full border border-cyan-400/30 bg-sky-500/10 flex items-center justify-center relative">
                            <div className="w-22 h-22 rounded-full border border-sky-300/25" />
                          </div>
                          {assets[0] && (
                            <motion.img
                              animate={{ y: [0, -5, 0], rotate: 6 }}
                              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                              src={assets[0]}
                              alt=""
                              className="absolute right-3 bottom-3 w-20 h-28 object-contain drop-shadow-[0_0_22px_rgba(56,189,248,0.48)]"
                            />
                          )}
                          {assets[1] && (
                            <motion.img
                              animate={{ y: [0, 4, 0], rotate: -14 }}
                              transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                              src={assets[1]}
                              alt=""
                              className="absolute left-0 bottom-5 w-16 h-16 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.65)]"
                            />
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (layout === 'hero-left') {
                    return (
                      <div
                        key={s.id}
                        onClick={() => {
                          if (useSlidingAll) selectCategoryClean(s.ctaTargetCategory);
                        }}
                        className="relative w-full h-full shrink-0 flex flex-col items-start justify-center pb-8 pl-4 pr-36 text-left overflow-hidden cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-400/20 border border-indigo-200/35 text-indigo-100 text-[9px] font-black uppercase tracking-wider shadow-2xs">
                          <Moon className="w-3 h-3 text-[#D9F94C]" />
                          <span>{s.eyebrow}</span>
                        </span>
                        <h2 className="mt-2 text-[23px] font-black tracking-tight leading-[1.06] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
                          <span className="text-[#D9F94C]">{s.headlinePrimary}</span>
                          <br />
                          <span>{s.headlineAccent}</span>
                        </h2>
                        <p className="mt-1.5 text-[10.5px] font-semibold text-indigo-100/90 leading-snug drop-shadow-2xs">
                          {s.sub}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={s.id}
                      onClick={() => {
                        if (useSlidingAll) selectCategoryClean(s.ctaTargetCategory);
                      }}
                      className="relative w-full h-full shrink-0 flex flex-col items-center justify-start pt-5 pb-10 text-center px-10 overflow-hidden cursor-pointer"
                    >
                      {/* Free-floating animated campaign cutouts along outer edges (zero white boxes!) */}
                      {s.floatingPair && (
                        <>
                          <motion.img
                            animate={
                              isCurrentSlide
                                ? { y: [0, -4, 0], rotate: -6 }
                                : { y: 0, rotate: -6 }
                            }
                            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
                            loading="eager"
                            decoding="async"
                            src={s.floatingPair.leftMain}
                            alt=""
                            className="pointer-events-none absolute left-2 bottom-2.5 w-12 h-22 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)] opacity-95"
                          />
                          {s.floatingPair.leftSub && (
                            <motion.img
                              animate={
                                isCurrentSlide
                                  ? { y: [0, 4, 0], rotate: 8 }
                                  : { y: 0, rotate: 8 }
                              }
                              transition={{
                                duration: 5.2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: 0.3,
                              }}
                              loading="eager"
                              decoding="async"
                              src={s.floatingPair.leftSub}
                              alt=""
                              className="pointer-events-none absolute left-3.5 top-2.5 w-11 h-12 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)] opacity-95"
                            />
                          )}
                          <motion.img
                            animate={
                              isCurrentSlide
                                ? { y: [0, -4, 0], rotate: 6 }
                                : { y: 0, rotate: 6 }
                            }
                            transition={{
                              duration: 4.9,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: 0.2,
                            }}
                            loading="eager"
                            decoding="async"
                            src={s.floatingPair.rightMain}
                            alt=""
                            className="pointer-events-none absolute right-2 bottom-2.5 w-13 h-20 object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)] opacity-95"
                          />
                          {s.floatingPair.rightSub && (
                            <motion.img
                              animate={
                                isCurrentSlide
                                  ? { y: [0, 4, 0], rotate: -6 }
                                  : { y: 0, rotate: -6 }
                              }
                              transition={{
                                duration: 5.4,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: 0.5,
                              }}
                              loading="eager"
                              decoding="async"
                              src={s.floatingPair.rightSub}
                              alt=""
                              className="pointer-events-none absolute right-3.5 top-2.5 w-11 h-12 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)] opacity-95"
                            />
                          )}
                        </>
                      )}

                      <div
                        className={`relative z-10 flex flex-col items-center max-w-[270px] transition-all duration-700 ${
                          isCurrentSlide ? 'opacity-100 scale-100' : 'opacity-70 scale-95'
                        }`}
                      >
                        {renderCampaignTypography(s)}

                        {useSlidingAll && (
                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              selectCategoryClean(s.ctaTargetCategory);
                            }}
                            className={`relative overflow-hidden mt-2.5 inline-flex items-center gap-1 px-4 py-1.5 rounded-full text-[11px] font-black shadow-md cursor-pointer ${s.ctaClass}`}
                          >
                            <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent rq-sheen" />
                            <span className="relative z-10">{s.ctaText}</span>
                            <ArrowRight className="w-3.5 h-3.5 relative z-10" />
                          </motion.button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Category Slide Indicator Dots (clean header without extra All Categories badge) */}
              {bannerSlides.length > 1 && (
                <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/25 backdrop-blur-xs">
                  {bannerSlides.map((s, idx) => (
                    <button
                      key={`dot-${s.id}`}
                      type="button"
                      onClick={() => {
                        if (useSlidingAll) setHeroSlideIdx(idx);
                        else setCatSlideIdx(idx);
                      }}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activeBannerIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/45'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        );
      })()}

      {/* ---------------- ORDERS TAB CLEAN HEADER ---------------- */}
      {activeTab === 'orders' && (
        <div
          className={`sticky top-0 z-30 px-4 pt-safe-4 pb-4 border-b ${
            isDark
              ? 'bg-[#0C0F14]/95 border-white/[0.06]'
              : 'bg-white/95 border-slate-200/80'
          } backdrop-blur-md flex items-center justify-between`}
        >
          <h1 className="text-[20px] font-black tracking-tight">Your Train Orders</h1>
          <button
            type="button"
            onClick={() => onOpenAccount('main')}
            className={`w-9 h-9 rounded-full border overflow-hidden flex items-center justify-center cursor-pointer ${
              isDark ? 'bg-[#171B24] border-white/15' : 'bg-slate-100 border-slate-200'
            }`}
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      )}

      {/* ---------------- CATEGORIES TAB CLEAN HEADER ---------------- */}
      {activeTab === 'categories' && (
        <div
          className={`sticky top-0 z-30 px-4 pt-safe-4 pb-4 border-b ${
            isDark
              ? 'bg-[#0C0F14]/95 border-white/[0.06]'
              : 'bg-white/95 border-slate-200/80'
          } backdrop-blur-md flex items-center justify-between`}
        >
          <div>
            <h1 className="text-[20px] font-black tracking-tight">All Categories</h1>
            <p className="text-xs text-slate-400 font-medium">
              Drinks, snacks, meds & travel kits
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAccount('main')}
            className={`w-9 h-9 rounded-full border overflow-hidden flex items-center justify-center cursor-pointer ${
              isDark ? 'bg-[#171B24] border-white/15' : 'bg-slate-100 border-slate-200'
            }`}
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      )}

      {/* ---------------- MAIN TAB CONTENT ---------------- */}
      <div>
        {activeTab !== 'orders' && isCutoffLocked ? (
          <div className="px-4 py-8 pb-32">
            <div
              className={`rounded-3xl border p-6 text-center space-y-4 ${
                isDark
                  ? 'bg-[#18141A] border-rose-500/30 text-white'
                  : 'bg-rose-50/70 border-rose-200 text-slate-900'
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-500 text-white">
                  20-Min ANVT Cutoff Active
                </span>
                <h2 className="text-xl font-black tracking-tight mt-2">
                  {anvtCutoff?.hasPassedAnvt
                    ? 'Train Departed ANVT — Portal Locked'
                    : 'ANVT Ordering Portal Locked'}
                </h2>
                <p className={`text-xs font-medium leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {anvtCutoff?.cutoffReason ||
                    'Ordering closes 20 minutes prior to Anand Vihar Terminal (ANVT) arrival so platform runners can pack and dispatch active orders in time.'}
                </p>
                {anvtCutoff?.formattedCountdown && !anvtCutoff.hasPassedAnvt && (
                  <p className="text-sm font-black text-rose-500 tabular-nums pt-1">
                    ANVT arrival in {anvtCutoff.formattedCountdown}
                    {anvtCutoff.targetTimeLabel ? ` (${anvtCutoff.targetTimeLabel})` : ''}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onTabChange('orders')}
                  className="flex-1 py-3 rounded-xl bg-[#0C831F] text-white text-xs font-black cursor-pointer"
                >
                  Track Active Orders
                </button>
                <button
                  type="button"
                  onClick={onSwitchTrain}
                  className={`flex-1 py-3 rounded-xl border text-xs font-black cursor-pointer ${
                    isDark ? 'border-white/15 bg-white/5 text-white' : 'border-slate-300 bg-white text-slate-800'
                  }`}
                >
                  Switch Train
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'home' && (
          <div
            style={pageBgStyle ? { backgroundColor: pageBgStyle } : undefined}
            className="w-full relative z-20 transition-colors duration-500"
          >
            {!searchQuery && (
              <>
                {/* Persistent Travel Essentials Strip */}
                <div className="px-4 pt-3 pb-1">
                  <div className="flex items-center justify-between mb-3">
                    <h2
                      className={`text-[17px] font-black tracking-tight ${
                        isDark ? 'text-white' : 'text-[#0F172A]'
                      }`}
                    >
                      Shop Categories
                    </h2>
                    <button
                      onClick={() => onTabChange('categories')}
                      className="text-xs font-extrabold text-[#0C831F] cursor-pointer"
                    >
                      See all →
                    </button>
                  </div>

                  <div className="flex items-start gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {/* Contained "All" 2×2 Product Collage (Clean Tactile Card) */}
                    <button
                      type="button"
                      onClick={() => selectCategoryClean('all')}
                      className="shrink-0 w-[70px] flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
                    >
                      <div
                        className={`w-[66px] h-[66px] rounded-[20px] grid grid-cols-2 grid-rows-2 gap-1 p-2 overflow-hidden transition-all border ${
                          selectedCategory === 'all'
                            ? isDark
                              ? 'bg-[#222936] border-2 border-[#4ADE80] border-b-[4px] border-b-[#16A34A] shadow-[0_6px_14px_rgba(0,0,0,0.45)]'
                              : 'bg-white border-2 border-[#0C831F] border-b-[4px] border-b-[#075813] shadow-[0_6px_14px_rgba(12,131,31,0.14)]'
                            : isDark
                            ? 'bg-gradient-to-b from-[#252C3D] to-[#171C26] border-white/15 border-b-[3px] border-b-black/40 shadow-[0_4px_12px_rgba(0,0,0,0.3)]'
                            : 'bg-[#F4F7FA] border-slate-200/90 border-b-[3px] border-b-slate-300 shadow-[0_2px_8px_rgba(15,23,42,0.04)]'
                        }`}
                      >
                        <div className={`w-full h-full flex items-center justify-center overflow-hidden ${isDark ? 'rounded-md bg-white/95 p-0.5' : ''}`}>
                          <img loading="eager" decoding="async"
                            src="/products/lays-magic-masala.png"
                            alt=""
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className={`w-full h-full flex items-center justify-center overflow-hidden ${isDark ? 'rounded-md bg-white/95 p-0.5' : ''}`}>
                          <img loading="eager" decoding="async"
                            src="/products/dairy-milk.png"
                            alt=""
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className={`w-full h-full flex items-center justify-center overflow-hidden ${isDark ? 'rounded-md bg-white/95 p-0.5' : ''}`}>
                          <img loading="eager" decoding="async"
                            src="/products/maggi-cuppa.png"
                            alt=""
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className={`w-full h-full flex items-center justify-center overflow-hidden ${isDark ? 'rounded-md bg-white/95 p-0.5' : ''}`}>
                          <img loading="eager" decoding="async"
                            src="/products/dolo-650.png"
                            alt=""
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </div>
                      <span
                        className={`mt-1.5 h-[28px] flex items-start justify-center text-[10.5px] leading-[1.2] ${
                          selectedCategory === 'all'
                            ? isDark
                              ? 'font-black text-white'
                              : 'font-black text-slate-900'
                            : isDark
                            ? 'font-bold text-slate-300'
                            : 'font-bold text-slate-700'
                        }`}
                      >
                        All
                      </span>
                    </button>

                    {categoryPreviewItems.map((cat) => {
                      const active = selectedCategory === cat.id;
                      const catTintLight: Record<string, string> = {
                        'water-drinks': 'bg-[#EBF6FD]',
                        snacks: 'bg-[#FEF3E6]',
                        medicines: 'bg-[#ECFDF5]',
                        electronics: 'bg-[#EEF2F6]',
                        'hygiene-baby': 'bg-[#FCEEF4]',
                        'sweets-treats': 'bg-[#FDF1F5]',
                        'sleep-comfort': 'bg-[#EEF2FF]',
                      };
                      const catTintDark: Record<string, string> = {
                        'water-drinks': 'bg-gradient-to-b from-[#16364D] to-[#111C28]',
                        snacks: 'bg-gradient-to-b from-[#3E2412] to-[#1C1616]',
                        medicines: 'bg-gradient-to-b from-[#0A2E23] to-[#081A14]',
                        electronics: 'bg-gradient-to-b from-[#273042] to-[#171C26]',
                        'hygiene-baby': 'bg-gradient-to-b from-[#3E1C2D] to-[#1A1620]',
                        'sweets-treats': 'bg-gradient-to-b from-[#3B1726] to-[#191117]',
                        'sleep-comfort': 'bg-gradient-to-b from-[#232A4B] to-[#131726]',
                      };
                  return (
                        <button
                          type="button"
                          key={cat.id}
                          onClick={() => selectCategoryClean(cat.id)}
                          className="shrink-0 w-[70px] flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform relative"
                        >
                          <div
                            className={`w-[66px] h-[66px] rounded-[20px] flex items-center justify-center p-2 overflow-hidden transition-all border relative ${
                              active
                                ? isDark
                                  ? 'bg-[#0C831F]/28 border-2 border-[#22C55E] border-b-[4px] border-b-[#16A34A] shadow-[0_6px_16px_rgba(34,197,94,0.24)]'
                                  : 'bg-[#E9FAEE] border-2 border-[#0C831F] border-b-[4px] border-b-[#075813] shadow-[0_6px_14px_rgba(12,131,31,0.14)]'
                                : isDark
                                ? `${catTintDark[cat.id] || 'bg-[#1D2330]'} border-white/15 border-b-[3px] border-b-black/40 shadow-[0_4px_12px_rgba(0,0,0,0.28)]`
                                : `${catTintLight[cat.id] || 'bg-[#F4F7FA]'} border-slate-200/90 border-b-[3px] border-b-slate-300 shadow-[0_2px_8px_rgba(15,23,42,0.04)]`
                            }`}
                          >
                            {cat.id === 'medicines' && (
                              <span className="absolute top-1 right-1 z-20 px-1.5 py-[1px] rounded-full bg-[#EF4444] text-white text-[7.5px] font-black shadow-xs">
                                24/7
                              </span>
                            )}
                            {isDark && (
                              <span className="pointer-events-none absolute inset-2 rounded-full bg-white/12 blur-[4px]" />
                            )}
                            <img loading="eager" decoding="async"
                              src={cat.image}
                              alt={cat.name}
                              className="relative z-10 max-w-[84%] max-h-[84%] object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.22)]"
                            />
                          </div>
                          <span
                            className={`mt-1.5 w-full text-center text-[10px] leading-[1.2] line-clamp-2 ${
                              active
                                ? isDark
                                  ? 'font-black text-[#4ADE80]'
                                  : 'font-black text-[#0C831F]'
                                : isDark
                                ? 'font-bold text-slate-300'
                                : 'font-bold text-slate-700'
                            }`}
                          >
                            {cat.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Products Flow: Never show error state on empty search/reload; subtle inline helper when search has 0 hits */}
            {essentialsProducts.length === 0 ? (
              <div className="px-3.5 pt-4">
                <div className="space-y-5">
                  {searchQuery.trim().length > 0 && (
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                        isDark
                          ? 'bg-[#161A22] border-white/[0.08]'
                          : 'bg-[#F8FAFC] border-slate-200'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-500 truncate">
                        Showing popular items for &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="shrink-0 text-xs font-black text-[#0C831F] cursor-pointer px-2 py-1"
                      >
                        Reset
                      </button>
                    </div>
                  )}

                  <div>
                    <h3 className="text-[15.5px] font-black mb-3">Popular Items</h3>
                    <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                      {allEssentials.slice(0, 12).map(renderEssentialCard)}
                    </div>
                  </div>
                </div>
              </div>
            ) : selectedCategory === 'all' && !searchQuery ? (
              <div className="pt-2 space-y-4.5">
                {/* Ultra-Compact Sleek 2-Pill Strip directly under Shop Categories */}
                {onOpenCheckTrain && (
                  <div className="px-3.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCheckTrain('live')}
                      className={`h-[36px] rounded-full border px-3 flex items-center justify-between gap-2 text-left cursor-pointer active:scale-[0.97] transition-all ${
                        isDark
                          ? 'bg-[#141A24] border-white/[0.1] hover:border-emerald-400/40 text-white'
                          : 'bg-white border-slate-200/90 hover:border-emerald-300 shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-[#0F172A]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/12 text-[#0C831F] flex items-center justify-center shrink-0">
                          <TrainFront className="w-3 h-3 stroke-[2.5]" />
                        </span>
                        <span className="text-[11.5px] font-black tracking-tight truncate">
                          {journey.sourceType === 'pnr' && journey.isPnrVerified
                            ? `Train #${journey.trainNumber}`
                            : 'Check Train'}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 px-1.5 py-[1px] rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-[#0C831F] dark:text-emerald-300 text-[8.5px] font-black uppercase shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                        Live
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenCheckTrain('coach')}
                      className={`h-[36px] rounded-full border px-3 flex items-center justify-between gap-2 text-left cursor-pointer active:scale-[0.97] transition-all ${
                        isDark
                          ? 'bg-[#141A24] border-white/[0.1] hover:border-amber-400/40 text-white'
                          : 'bg-white border-slate-200/90 hover:border-amber-300 shadow-[0_2px_8px_rgba(15,23,42,0.04)] text-[#0F172A]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-amber-500/12 text-amber-600 flex items-center justify-center shrink-0">
                          <Navigation className="w-3 h-3 stroke-[2.4]" />
                        </span>
                        <span className="text-[11.5px] font-black tracking-tight truncate">
                          Coach Order
                        </span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  </div>
                )}

                {/* Interactive E-Commerce Quick Filter Bar right under Shop Categories */}
                <div className="px-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {[
                    { id: 'all' as const, label: 'All Items', icon: 'spark' },
                    { id: 'under-30' as const, label: 'Under ₹30', icon: 'zap' },
                    { id: 'bestsellers' as const, label: 'Most Ordered', icon: 'flame' },
                    { id: 'cold-drinks' as const, label: 'Cold Drinks', icon: 'none' },
                    { id: 'snacks' as const, label: 'Train Snacks', icon: 'none' },
                    { id: 'care' as const, label: '24/7 Care', icon: 'none' },
                  ].map((pill) => {
                    const active = homeFilter === pill.id;
                  return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          setHomeFilter(pill.id);
                          onTrackBehavior?.('filter_click', pill.label, { filter_id: pill.id });
                        }}
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all cursor-pointer active:scale-95 ${
                          active
                            ? isDark
                              ? 'bg-[#0C831F] border-[#22C55E] text-white shadow-xs'
                              : 'bg-[#0F172A] border-[#0F172A] text-white shadow-xs'
                            : isDark
                            ? 'bg-[#171B24] border-white/10 text-slate-300'
                            : 'bg-white border-slate-200/90 text-slate-700 shadow-2xs'
                        }`}
                      >
                        {pill.icon === 'zap' && (
                          <Zap className={`w-3 h-3 ${active ? 'text-[#FDE047]' : 'text-[#0C831F]'}`} />
                        )}
                        {pill.icon === 'flame' && (
                          <Flame className={`w-3 h-3 ${active ? 'text-[#FCA5A5]' : 'text-[#EA580C]'}`} />
                        )}
                        <span>{pill.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Filtered Grid when Passenger selects a filter pill */}
                {homeFilter !== 'all' ? (
                  <div className="px-3.5">
                    <div className="flex items-center justify-between mb-3 px-0.5">
                      <h2 className="text-[16px] font-black tracking-tight">
                        {homeFilter === 'under-30'
                          ? 'Budget Picks Under ₹30'
                          : homeFilter === 'bestsellers'
                          ? journey.trainNumber
                            ? `Most Ordered on #${journey.trainNumber}`
                            : 'Most Ordered Express Picks'
                          : homeFilter === 'cold-drinks'
                          ? 'Chilled Hydration & Drinks'
                          : homeFilter === 'snacks'
                          ? 'Crispy Train Snacks'
                          : '24/7 Care & Relief'}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setHomeFilter('all')}
                        className="text-xs font-extrabold text-[#0C831F] cursor-pointer"
                      >
                        Show all →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                      {homeFilteredProducts.map(renderEssentialCard)}
                    </div>
                  </div>
                ) : (
                  <>
                {/* 1. Bestsellers Showcase (Clean Blinkit Header) */}
                <div className="px-3.5">
                  <div className="flex items-center justify-between mb-3 px-0.5">
                    <h2 className="text-[16.5px] font-black tracking-tight">Bestsellers</h2>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {journey.isPnrVerified && journey.coach
                        ? `Delivered to Coach ${journey.coach.replace(/^Coach\s*/i, '')}`
                        : 'Seat-side essentials'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                    {homeShowcaseData.bestsellers.length > 0
                      ? homeShowcaseData.bestsellers.map(renderEssentialCard)
                      : [0, 1, 2].map((sk) => (
                          <div
                            key={`sk-best-${sk}`}
                            className={`rounded-2xl p-2 border min-h-[172px] animate-pulse ${
                              isDark ? 'bg-[#171B24] border-white/10' : 'bg-white border-slate-100'
                            }`}
                          >
                            <div className="h-[88px] rounded-xl bg-slate-200/70 dark:bg-white/10" />
                            <div className="mt-2.5 h-3 w-4/5 rounded bg-slate-200/70 dark:bg-white/10" />
                            <div className="mt-1.5 h-2.5 w-1/2 rounded bg-slate-200/60 dark:bg-white/10" />
                            <div className="mt-3 flex justify-between items-center">
                              <div className="h-3.5 w-8 rounded bg-slate-200/70 dark:bg-white/10" />
                              <div className="h-6 w-12 rounded-lg bg-slate-200/70 dark:bg-white/10" />
                            </div>
                          </div>
                        ))}
                  </div>
                </div>

                {/* Integrated Featured Brand Spotlight Shelf (Cleanly Merged Right Below Bestsellers — Supabase Controlled) */}
                {(() => {
                  const themePalette: Record<string, { stageGrad: string; brandText: string }> = {
                    amber: {
                      stageGrad: isDark ? 'from-[#3B210B] to-[#1A1614]' : 'from-[#FFF4E0] via-[#FFF9EE] to-[#FFFFFF]',
                      brandText: isDark ? 'text-amber-300' : 'text-[#B45309]',
                    },
                    emerald: {
                      stageGrad: isDark ? 'from-[#0D382B] to-[#11191D]' : 'from-[#E9FBF2] via-[#F2FDF7] to-[#FFFFFF]',
                      brandText: isDark ? 'text-emerald-300' : 'text-[#047857]',
                    },
                    sky: {
                      stageGrad: isDark ? 'from-[#0D2C45] to-[#111824]' : 'from-[#EAF6FF] via-[#F3FAFF] to-[#FFFFFF]',
                      brandText: isDark ? 'text-sky-300' : 'text-[#0369A1]',
                    },
                    rose: {
                      stageGrad: isDark ? 'from-[#381629] to-[#17131D]' : 'from-[#FDF2F8] via-[#FEF8FB] to-[#FFFFFF]',
                      brandText: isDark ? 'text-rose-300' : 'text-[#BE185D]',
                    },
                    violet: {
                      stageGrad: isDark ? 'from-[#281A45] to-[#14131D]' : 'from-[#F3EEFF] via-[#F9F6FF] to-[#FFFFFF]',
                      brandText: isDark ? 'text-violet-300' : 'text-[#6D28D9]',
                    },
                  };

                  const activeSpotlights = homeShowcaseData.spotlightCards.map((cfg) => ({
                    ...cfg,
                    ...(themePalette[cfg.themeColor] || themePalette.amber),
                  }));

                  if (activeSpotlights.length === 0) return null;

                  return (
                    <div className="px-3.5">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between px-0.5">
                          <div>
                            <h2 className="text-[16px] font-black tracking-tight">
                              Featured Brand Spotlight
                            </h2>
                            <p className="text-[10.5px] font-semibold text-slate-400">
                              Trusted travel favorites on board
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onTabChange('categories')}
                            className="text-xs font-extrabold text-[#0C831F] cursor-pointer"
                          >
                            See all →
                          </button>
                        </div>

                        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                          {activeSpotlights.map(({ brandName, badge, stageGrad, brandText, headline, product }) => {
                            const qty = cart[product.id]?.quantity || 0;
                            const hasMrp = product.mrp > product.price;
                  return (
                              <div
                                key={product.id}
                                onClick={() => onSelectProduct(product)}
                                className={`shrink-0 w-[144px] rounded-[18px] border overflow-hidden cursor-pointer flex flex-col justify-between transition-all ${
                                  isDark
                                    ? 'bg-[#191F2C] border-white/[0.09] hover:border-white/25'
                                    : 'bg-white border-slate-200/90 shadow-2xs hover:border-emerald-300'
                                }`}
                              >
                                <div className={`bg-gradient-to-b ${stageGrad} p-2.5 pb-2 flex flex-col items-center`}>
                                  <div className="w-full flex items-center justify-between gap-1">
                                    <span className={`text-[9px] font-black uppercase tracking-wider truncate ${brandText}`}>
                                      {brandName}
                                    </span>
                                    <span
                                      className={`relative overflow-hidden shrink-0 inline-flex items-center gap-0.5 px-1.5 py-[1.5px] rounded-full text-[8px] font-black ${
                                        badge === 'Top Rated'
                                          ? 'bg-gradient-to-r from-[#F59E0B] via-[#FDE047] to-[#F59E0B] text-[#451A03]'
                                          : 'bg-white/90 text-[#0F172A]'
                                      }`}
                                    >
                                      {badge === 'Top Rated' && (
                                        <>
                                          <Star className="w-2.5 h-2.5 fill-amber-700 text-amber-800 animate-pulse" />
                                          <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/75 to-transparent rq-sheen" />
                                        </>
                                      )}
                                      <span className="relative z-10">{badge}</span>
                                    </span>
                                  </div>
                                  <div className="mt-2 h-[66px] w-[78px] flex items-center justify-center">
                                    <img
                                      loading="eager"
                                      decoding="async"
                                      src={product.image_url}
                                      alt={product.name}
                                      className={`w-full h-full object-contain ${
                                        isDark ? 'rounded-lg drop-shadow-md' : 'mix-blend-multiply'
                                      }`}
                                    />
                                  </div>
                                </div>

                                <div className="p-2.5 pt-1.5 flex-1 flex flex-col justify-between">
                                  <p className="text-[11.5px] font-extrabold leading-tight line-clamp-2 min-h-[28px]">
                                    {headline}
                                  </p>
                                  <div
                                    className="mt-2 flex items-center justify-between gap-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="flex items-baseline gap-1 min-w-0">
                                      <span className="text-[12.5px] font-black">₹{product.price}</span>
                                      {hasMrp && (
                                        <span className="text-[9.5px] text-slate-400 line-through">
                                          ₹{product.mrp}
                                        </span>
                                      )}
                                    </div>
                                    {isPortalLocked ? (
                                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[9px] font-black">
                                        Locked
                                      </span>
                                    ) : qty === 0 ? (
                                      <button
                                        type="button"
                                        onClick={() => onAddToCart(product)}
                                        className="px-2 py-0.5 rounded-lg bg-white border border-[#074B27] border-b-[2.5px] text-[#0F172A] text-[9.5px] font-black cursor-pointer active:scale-95 transition-transform"
                                      >
                                        ADD
                                      </button>
                                    ) : (
                                      <div className="flex items-center bg-[#0C831F] text-white rounded-lg overflow-hidden h-[22px]">
                                        <button
                                          type="button"
                                          onClick={() => onRemoveFromCart(product.id)}
                                          className="px-1 h-full cursor-pointer"
                                        >
                                          <Minus className="w-2.5 h-2.5" />
                                        </button>
                                        <span className="px-1 text-[9.5px] font-black">{qty}</span>
                                        <button
                                          type="button"
                                          onClick={() => onAddToCart(product)}
                                          className="px-1 h-full cursor-pointer"
                                        >
                                          <Plus className="w-2.5 h-2.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Reference-Matched Warm Promo Strip ("Cravings meet their match" + Product Shelf) */}
                <div className="px-3.5">
                  <div
                    onClick={() => {
                      onTrackBehavior?.('banner_click', 'cravings_promo', { category: 'snacks' });
                      selectCategoryClean('snacks');
                    }}
                    className={`rounded-[22px] p-4 flex items-center justify-between gap-2 overflow-hidden relative border cursor-pointer active:scale-[0.99] transition-transform ${
                      isDark
                        ? 'bg-gradient-to-r from-[#2A1D19] to-[#3B261E] border-amber-500/20 text-white'
                        : 'bg-gradient-to-r from-[#FDF1E6] via-[#FCE8D5] to-[#FAE1CB] border-amber-200/70 text-[#2A160B]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 z-10">
                      <h3 className="text-[15.5px] font-black tracking-tight leading-tight">
                        Cravings meet their match
                      </h3>
                      <p
                        className={`text-[11px] font-medium mt-0.5 ${
                          isDark ? 'text-amber-100/75' : 'text-[#6B4A35]'
                        }`}
                      >
                        Get ready for crispy goodness
                      </p>
                      <span className="mt-2.5 inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#4A2511] text-white text-[10px] font-black tracking-wider uppercase shadow-xs">
                        Explore Now
                      </span>
                    </div>
                    <div className="flex items-end -space-x-3 shrink-0 pr-1 pt-1">
                      <img
                        loading="eager"
                        decoding="async"
                        src="/products/lays-magic-masala.png"
                        alt="Chips"
                        className="w-14 h-16 object-contain drop-shadow-md -rotate-6"
                      />
                      <img
                        loading="eager"
                        decoding="async"
                        src="/products/kurkure-masala-munch.png"
                        alt="Kurkure"
                        className="w-16 h-18 object-contain drop-shadow-lg z-10"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Passenger Favorites */}
                {homeShowcaseData.passengerFavorites.length > 0 && (
                  <div className="px-3.5">
                    <div className="flex items-center justify-between mb-3 px-0.5 gap-2">
                      <div className="min-w-0">
                        <h2 className="text-[16px] font-black tracking-tight truncate">
                          Passenger Favorites
                        </h2>
                        <p className="text-[11px] font-semibold text-slate-400 truncate">
                          {journey.sourceType === 'pnr' && journey.trainNumber
                            ? `Popular picks on #${journey.trainNumber}`
                            : 'Popular picks on express trains'}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                      {homeShowcaseData.passengerFavorites.map(renderEssentialCard)}
                    </div>
                  </div>
                )}

                {/* 3. Clean Editorial City Special Items (No glowing gradient; Next: station beside heading!) */}
                {homeShowcaseData.citySpecial.length > 0 && (
                  <div className="px-3.5">
                    <div
                      className={`rounded-[22px] p-4 border ${
                        isDark
                          ? 'bg-[#171B24] border-white/10 text-white'
                          : 'bg-[#FAF7F2] border-amber-200/80 text-[#0F172A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="min-w-0">
                          <h3 className="text-[16.5px] font-black tracking-tight leading-tight">
                            City Special Items
                          </h3>
                          <p
                            className={`text-[11px] font-semibold mt-0.5 truncate ${
                              isDark ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            {upcomingCityInfo.cityLabel} regional classics
                          </p>
                        </div>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 text-[10.5px] font-black px-2.5 py-1 rounded-full border ${
                            isDark
                              ? 'bg-white/10 border-white/15 text-amber-300'
                              : 'bg-white border-amber-300/80 text-amber-800 shadow-2xs'
                          }`}
                        >
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>
                            {journey.sourceType === 'pnr'
                              ? `Next: ${upcomingCityInfo.stationCode}`
                              : 'Local Classics'}
                          </span>
                        </span>
                      </div>

                      <div className="relative z-10 flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                        {homeShowcaseData.citySpecial.map((item) => {
                          const qty = cart[item.id]?.quantity || 0;
                          const hasDiscount = item.mrp > item.price;
                  return (
                            <div
                              key={item.id}
                              onClick={() => {
                              onTrackBehavior?.('search_suggestion_click', item.name, {
                                product_id: item.id,
                                query: searchQuery,
                              });
                              onSelectProduct(item);
                            }}
                              className={`shrink-0 w-[136px] rounded-2xl p-2 cursor-pointer flex flex-col justify-between shadow-md border ${
                                isDark
                                  ? 'bg-[#211009]/95 border-amber-500/30 text-white'
                                  : 'bg-[#FFFDF9] border-amber-200/90 text-[#0F172A]'
                              }`}
                            >
                              <div
                                className={`relative h-[86px] rounded-xl flex items-center justify-center p-1.5 ${
                                  isDark ? 'bg-white/95' : 'bg-[#FEF7ED]'
                                }`}
                              >
                                <img loading="eager" decoding="async"
                                  src={item.image_url}
                                  alt={item.name}
                                  className={`h-full w-full object-contain ${
                                    isDark
                                      ? 'drop-shadow-[0_4px_8px_rgba(15,23,42,0.16)]'
                                      : 'mix-blend-multiply'
                                  }`}
                                />
                                <span
                                  className={`absolute top-1 left-1 max-w-[85%] truncate text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${
                                    isDark
                                      ? 'bg-[#211009] text-amber-200 border-amber-500/30'
                                      : 'bg-white text-amber-900 border-amber-200'
                                  }`}
                                >
                                  {item.unit}
                                </span>
                              </div>

                              <div className="mt-1.5 px-0.5">
                                <p className="text-[11.5px] font-extrabold line-clamp-2 leading-tight min-h-[28px]">
                                  {item.name}
                                </p>
                                <div
                                  className="mt-1.5 flex items-center justify-between gap-1 h-[28px]"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="flex items-baseline gap-1 min-w-0">
                                    <span className="text-[13px] font-black text-[#D97706]">
                                      ₹{item.price}
                                    </span>
                                    {hasDiscount && (
                                      <span className="text-[10px] text-slate-400 line-through">
                                        ₹{item.mrp}
                                      </span>
                                    )}
                                  </div>

                                  {isPortalLocked ? (
              <span className="h-[27px] px-2 bg-slate-200 text-slate-600 font-black text-[9.5px] rounded-[9px] flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" />
                Locked
              </span>
            ) : qty === 0 ? (
                                    <button
                                      onClick={() => onAddToCart(item)}
                                      className="h-[26px] min-w-[46px] bg-white border-[1.5px] border-[#074B27] border-b-[3.5px] border-b-[#074B27] active:border-b-[1.5px] text-[#0F172A] text-[10px] font-black px-2 rounded-lg flex items-center justify-center cursor-pointer shrink-0"
                                    >
                                      ADD
                                    </button>
                                  ) : (
                                    <div className="h-[26px] min-w-[58px] flex items-center justify-between bg-[#0C831F] border border-[#075813] border-b-[3.5px] border-[#05450E] text-white rounded-lg overflow-hidden shrink-0">
                                      <button
                                        onClick={() => onRemoveFromCart(item.id)}
                                        className="h-full px-1.5 flex items-center justify-center cursor-pointer"
                                      >
                                        <Minus className="w-2.5 h-2.5" />
                                      </button>
                                      <span className="px-1 text-[10px] font-black tabular-nums leading-none">
                                        {qty}
                                      </span>
                                      <button
                                        onClick={() => onAddToCart(item)}
                                        className="h-full px-1.5 flex items-center justify-center cursor-pointer"
                                      >
                                        <Plus className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* NEW Section Directly Under City Special Items: Beat the Heat / Chilled Drinks Shelf */}
                {(() => {
                  const coldPicks = homeShowcaseData.chilledDrinks;
                  if (coldPicks.length === 0) return null;
                  return (
                    <div className="px-3.5">
                      <div
                        className={`rounded-[22px] p-4 border ${
                          isDark
                            ? 'bg-[#0C1D2E] border-sky-500/20 text-white'
                            : 'bg-[#F0F9FF] border-sky-200/80 text-[#0F172A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <h3 className="text-[16.5px] font-black tracking-tight leading-tight">
                              Chilled Drinks &amp; Hydration
                            </h3>
                            <p className={`text-[11px] font-semibold mt-0.5 ${isDark ? 'text-sky-200/75' : 'text-slate-600'}`}>
                              Cold water, sodas &amp; ORS packs ready for seat drop
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => selectCategoryClean('water-drinks')}
                            className="shrink-0 text-[11px] font-extrabold text-[#0284C7] cursor-pointer"
                          >
                            Cool picks →
                          </button>
                        </div>

                        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
                          {coldPicks.map((item) => {
                            const qty = cart[item.id]?.quantity || 0;
                            const hasDiscount = item.mrp > item.price;
                  return (
                              <div
                                key={`cool-${item.id}`}
                                onClick={() => {
                              onTrackBehavior?.('search_suggestion_click', item.name, {
                                product_id: item.id,
                                query: searchQuery,
                              });
                              onSelectProduct(item);
                            }}
                                className={`shrink-0 w-[132px] rounded-2xl p-2 cursor-pointer flex flex-col justify-between shadow-sm border ${
                                  isDark
                                    ? 'bg-[#12263A] border-sky-400/25 text-white'
                                    : 'bg-white border-sky-200/80 text-[#0F172A]'
                                }`}
                              >
                                <div className={`relative h-[82px] rounded-xl flex items-center justify-center p-1.5 ${isDark ? 'bg-white/95' : 'bg-[#F4FAFF]'}`}>
                                  <img
                                    loading="eager"
                                    decoding="async"
                                    src={item.image_url}
                                    alt={item.name}
                                    className="h-full w-full object-contain mix-blend-multiply"
                                  />
                                  <span className="absolute top-1 left-1 text-[8.5px] font-extrabold px-1.5 py-0.2 rounded bg-white text-[#0369A1] border border-sky-200">
                                    {item.unit}
                                  </span>
                                </div>
                                <div className="mt-1.5 px-0.5">
                                  <p className="text-[11.5px] font-extrabold line-clamp-2 leading-tight min-h-[28px]">
                                    {item.name}
                                  </p>
                                  <div
                                    className="mt-1.5 flex items-center justify-between gap-1 h-[26px]"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="flex items-baseline gap-1">
                                      <span className="text-[12.5px] font-black text-[#0284C7]">₹{item.price}</span>
                                      {hasDiscount && (
                                        <span className="text-[9.5px] text-slate-400 line-through">₹{item.mrp}</span>
                                      )}
                                    </div>
                                    {isPortalLocked ? (
                                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[9px] font-black">
                                        Locked
                                      </span>
                                    ) : qty === 0 ? (
                                      <button
                                        type="button"
                                        onClick={() => onAddToCart(item)}
                                        className="h-[25px] min-w-[44px] bg-white border-[1.5px] border-[#074B27] border-b-[3px] text-[#0F172A] text-[10px] font-black px-2 rounded-lg cursor-pointer"
                                      >
                                        ADD
                                      </button>
                                    ) : (
                                      <div className="h-[25px] min-w-[54px] flex items-center justify-between bg-[#0C831F] text-white rounded-lg overflow-hidden">
                                        <button type="button" onClick={() => onRemoveFromCart(item.id)} className="px-1.5 h-full cursor-pointer">
                                          <Minus className="w-2.5 h-2.5" />
                                        </button>
                                        <span className="text-[10px] font-black">{qty}</span>
                                        <button type="button" onClick={() => onAddToCart(item)} className="px-1.5 h-full cursor-pointer">
                                          <Plus className="w-2.5 h-2.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 4. Golden Reference-Style Crispy Snack Spotlight Card */}
                {(() => {
                  const spotlightList = homeShowcaseData.crispyBites;
                  if (spotlightList.length === 0) return null;
                  return (
                    <div className="px-3.5">
                      <div className="rounded-[24px] bg-gradient-to-b from-[#FCE16E] via-[#FDE68A] to-[#FBD95B] text-[#1A1607] p-3.5 shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <p className="text-[15.5px] font-black uppercase tracking-tight leading-none text-[#B91C1C]">
                              Train-Ready
                            </p>
                            <p className="text-[16.5px] font-black uppercase tracking-tight leading-tight text-[#B91C1C] mt-0.5">
                              Crispy Bites!
                            </p>
                          </div>
                          <div className="flex items-center -space-x-2 shrink-0">
                            {spotlightList.slice(0, 2).map((sp) => (
                              <img
                                key={`top-${sp.id}`}
                                loading="eager"
                                decoding="async"
                                src={sp.image_url}
                                alt=""
                                className="w-10 h-11 object-contain drop-shadow-sm"
                              />
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {spotlightList.map((item) => {
                            const qty = cart[item.id]?.quantity || 0;
                            const hasMrp = item.mrp > item.price;
                  return (
                              <div
                                key={`spot-${item.id}`}
                                onClick={() => {
                              onTrackBehavior?.('search_suggestion_click', item.name, {
                                product_id: item.id,
                                query: searchQuery,
                              });
                              onSelectProduct(item);
                            }}
                                className="flex flex-col cursor-pointer"
                              >
                                <div className="relative aspect-square rounded-2xl bg-white p-2 flex items-center justify-center shadow-xs">
                                  <img
                                    loading="eager"
                                    decoding="async"
                                    src={item.image_url}
                                    alt={item.name}
                                    className="w-[82%] h-[82%] object-contain mix-blend-multiply"
                                  />
                                  <div
                                    className="absolute bottom-1 right-1"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {isPortalLocked ? (
                                      <span className="px-1.5 py-0.5 rounded-md bg-slate-200 text-slate-600 text-[9px] font-black">
                                        Locked
                                      </span>
                                    ) : qty === 0 ? (
                                      <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        type="button"
                                        onClick={() => onAddToCart(item)}
                                        aria-label={`Add ${item.name}`}
                                        className="w-8 h-8 rounded-xl bg-[#D91656] hover:bg-[#BE123C] text-white font-black text-lg leading-none flex items-center justify-center shadow-sm cursor-pointer"
                                      >
                                        +
                                      </motion.button>
                                    ) : (
                                      <div className="h-7 px-1.5 rounded-xl bg-[#0C831F] text-white flex items-center gap-1.5 shadow-sm">
                                        <button
                                          type="button"
                                          onClick={() => onRemoveFromCart(item.id)}
                                          className="text-xs font-black cursor-pointer"
                                        >
                                          -
                                        </button>
                                        <span className="text-[10.5px] font-black tabular-nums">
                                          {qty}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => onAddToCart(item)}
                                          className="text-xs font-black cursor-pointer"
                                        >
                                          +
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <span className="mt-1.5 self-start px-1.5 py-0.5 rounded bg-[#E0E7FF] text-[#1E3A8A] text-[9.5px] font-bold">
                                  {item.unit}
                                </span>
                                <div className="mt-1 flex items-baseline gap-1">
                                  <span className="text-[13px] font-black text-[#0F172A]">
                                    ₹{item.price}
                                  </span>
                                  {hasMrp && (
                                    <span className="text-[10px] text-[#785A12] line-through font-semibold">
                                      ₹{item.mrp}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 text-[11px] font-bold text-[#1E1B18] leading-tight line-clamp-2">
                                  {item.name}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <div className="mt-2.5 pt-1.5 border-t border-black/10 flex items-center justify-center gap-1.5 text-[10.5px] font-extrabold text-[#42320B]">
                          <span>Powered by</span>
                          <span className="px-2 py-0.5 rounded-md bg-white/80 text-[#0C831F] font-black">
                            RailQuick Picks
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 5. Travel Essentials Grid */}
                {homeShowcaseData.travelEssentialsKit.length > 0 && (
                <div className="px-3.5">
                  <div className="flex items-center justify-between mb-3 px-0.5">
                    <div>
                      <h2 className="text-[16px] font-black tracking-tight">
                        Travel Essentials Kit
                      </h2>
                      <p className="text-[11px] font-semibold text-slate-400">
                        Drinks, relief tablets &amp; daily care for the trip
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTabChange('categories')}
                      className="text-xs font-extrabold text-[#0C831F] cursor-pointer"
                    >
                      All aisles →
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                    {homeShowcaseData.travelEssentialsKit.map(renderEssentialCard)}
                  </div>
                </div>
                )}

                {/* Overnight & Care Picks Showcase */}
                {homeShowcaseData.overnightCarePicks.length > 0 && (
                  <div className="px-3.5">
                    <div className="flex items-center justify-between mb-3 px-0.5">
                      <div>
                        <h2 className="text-[16px] font-black tracking-tight">
                          Overnight &amp; Care Picks
                        </h2>
                        <p className="text-[11px] font-semibold text-slate-400">
                          Essentials for smooth overnight travel
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('sleep-comfort')}
                        className="text-xs font-extrabold text-[#0C831F] cursor-pointer"
                      >
                        Explore →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                      {homeShowcaseData.overnightCarePicks.map(renderEssentialCard)}
                    </div>
                  </div>
                )}

                {/* Chocolates & Bakery Treats (Lower Showcase Section) */}
                {homeShowcaseData.chocoBakeryTreats.length > 0 && (
                  <div className="px-3.5">
                    <div
                      className={`rounded-[22px] border p-3.5 ${
                        isDark
                          ? 'bg-gradient-to-b from-[#2A1510] to-[#170C09] border-amber-400/20'
                          : 'bg-gradient-to-b from-[#FFF6F0] via-[#FFECE0] to-[#FDE2D4] border-[#E8B8A2]/75'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 px-0.5">
                        <div>
                          <h2
                            className={`text-[15.5px] font-black tracking-tight ${
                              isDark ? 'text-amber-100' : 'text-[#4A1D12]'
                            }`}
                          >
                            Chocolates &amp; Bakery Treats
                          </h2>
                          <p
                            className={`text-[11px] font-semibold ${
                              isDark ? 'text-amber-200/70' : 'text-[#8E3722]'
                            }`}
                          >
                            Dairy Milk, Perk, Bourbon cookies &amp; sweets
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('sweets-treats')}
                          className={`text-xs font-extrabold cursor-pointer ${
                            isDark ? 'text-amber-300' : 'text-[#7C2D12]'
                          }`}
                        >
                          See all →
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                        {homeShowcaseData.chocoBakeryTreats.map(renderEssentialCard)}
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. All Remaining Distinct Travel Essentials */}
                <div className="px-3.5">
                  {homeShowcaseData.moreOnBoard.length > 0 && (
                    <>
                      <div className="flex items-center justify-between mb-3 px-0.5">
                        <h2 className="text-[16.5px] font-black tracking-tight">More on Board</h2>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {homeShowcaseData.moreOnBoard.length} more items
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                        {homeShowcaseData.moreOnBoard.map(renderEssentialCard)}
                      </div>
                    </>
                  )}

                  {/* Larger, Interactive Item Request Box */}
                  <div className="mt-5">
                    {renderSuggestProductCard('Need something specific packed for your trip?')}
                  </div>
                </div>
                  </>
                )}

                {/* Bold Shared Editorial Footer ("India's Train Delivery App") */}
                {renderAppBrandFooter()}
              </div>
            ) : (
              /* Category-Selected (Theme-Matched Blinkit Featured Cards + Sub-Categories + Products) */
              <div className="px-3.5 pt-4 space-y-6">
                {!searchQuery && activeCategoryTheme.subTiles && (
                  <div className="space-y-4">
                    {/* Theme-Matched Blinkit Featured Cards Inside Each Category */}
                    <div>
                      <div className="flex items-center justify-between mb-2.5 px-0.5">
                        <span className="text-[12.5px] font-black tracking-tight">
                          {selectedCategory === 'snacks'
                            ? 'Featured Snack Packs'
                            : selectedCategory === 'water-drinks'
                            ? 'Featured Chilled Combos'
                            : selectedCategory === 'medicines'
                            ? 'Featured Health & Care'
                            : selectedCategory === 'hygiene-baby'
                            ? 'Featured Hygiene Kits'
                            : selectedCategory === 'sweets-treats'
                            ? 'Featured Sweet Cravings'
                            : selectedCategory === 'electronics'
                            ? 'Featured Travel Tech'
                            : selectedCategory === 'sleep-comfort'
                            ? 'Featured Berth Comfort'
                            : 'Featured Picks'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {activeCategoryTheme.subTiles.slice(0, 3).map((feat) => {
                          const active = selectedSubTileId === feat.id;
                          const themeCardStyles: Record<
                            string,
                            { surface: string; border: string; tabBg: string; titleColor: string }
                          > = {
                            snacks: {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#331B0E] to-[#1D110A]'
                                : 'bg-gradient-to-b from-[#FFFBF5] via-[#FFF4E4] to-[#FFE8C8]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#F59E0B]/85',
                              tabBg: 'bg-[#9A3412] text-white',
                              titleColor: isDark ? 'text-amber-50' : 'text-[#451A03]',
                            },
                            'water-drinks': {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#0D2B47] to-[#081A2C]'
                                : 'bg-gradient-to-b from-[#FFFFFF] via-[#F0F9FF] to-[#DFF2FE]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#0284C7]/85',
                              tabBg: 'bg-[#075985] text-white',
                              titleColor: isDark ? 'text-sky-50' : 'text-[#0C4A6E]',
                            },
                            medicines: {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#082E23] to-[#051B14]'
                                : 'bg-gradient-to-b from-[#FFFFFF] via-[#ECFDF5] to-[#D1FAE5]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#059669]/85',
                              tabBg: 'bg-[#065F46] text-white',
                              titleColor: isDark ? 'text-emerald-50' : 'text-[#064E3B]',
                            },
                            'hygiene-baby': {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#11352F] to-[#091F1C]'
                                : 'bg-gradient-to-b from-[#FFFFFF] via-[#F2FBF9] to-[#DFF4EE]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#0D9488]/85',
                              tabBg: 'bg-[#0F766E] text-white',
                              titleColor: isDark ? 'text-teal-50' : 'text-[#134E4A]',
                            },
                            electronics: {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#122245] to-[#0A1328]'
                                : 'bg-gradient-to-b from-[#FFFFFF] via-[#F5F8FF] to-[#E6EEFF]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#3B82F6]/85',
                              tabBg: 'bg-[#1E3A8A] text-white',
                              titleColor: isDark ? 'text-blue-50' : 'text-[#0F172A]',
                            },
                            'sweets-treats': {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#33140D] to-[#1D0B07]'
                                : 'bg-gradient-to-b from-[#FFFFFF] via-[#FFF6F0] to-[#FDE2D4]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#B45309]/75',
                              tabBg: 'bg-[#7C2D12] text-white',
                              titleColor: isDark ? 'text-amber-50' : 'text-[#4A1D12]',
                            },
                            'sleep-comfort': {
                              surface: isDark
                                ? 'bg-gradient-to-b from-[#1D2442] to-[#111528]'
                                : 'bg-gradient-to-b from-[#FFFFFF] via-[#F4F6FF] to-[#E5E9FF]',
                              border: active ? 'border-[#0C831F] ring-2 ring-[#0C831F]/35' : 'border-[#4F46E5]/80',
                              tabBg: 'bg-[#312E81] text-white',
                              titleColor: isDark ? 'text-indigo-50' : 'text-[#1E1B4B]',
                            },
                          };
                          const st = themeCardStyles[selectedCategory] || themeCardStyles.medicines;

                  return (
                            <button
                              key={`feat-${feat.id}`}
                              type="button"
                              onClick={() => {
                                setFeaturedCollection({
                                  categoryId: selectedCategory,
                                  title: feat.label,
                                  tile: feat,
                                });
                                onTrackBehavior?.('subtile_click', feat.label, {
                                  category_id: selectedCategory,
                                  subtile_id: feat.id,
                                });
                              }}
                              className={`relative rounded-[18px] px-1.5 pb-1 pt-0 flex flex-col items-center justify-between h-[146px] overflow-hidden border-[1.8px] transition-all cursor-pointer active:scale-95 shadow-2xs ${st.surface} ${st.border}`}
                            >
                              <span
                                className={`px-2.5 py-[2px] rounded-b-[10px] text-[8.5px] font-black tracking-wide shadow-2xs shrink-0 ${st.tabBg}`}
                              >
                                Featured
                              </span>
                              <p
                                className={`mt-1 text-[11px] font-black leading-[1.15] text-center line-clamp-2 px-0.5 ${st.titleColor}`}
                              >
                                {feat.label}
                              </p>
                              <div className="relative w-full h-[74px] flex items-end justify-center overflow-hidden">
                                {feat.subImage && (
                                  <img
                                    loading="eager"
                                    decoding="async"
                                    src={feat.subImage}
                                    alt=""
                                    className="pointer-events-none relative z-10 h-[56px] w-[50px] object-contain -mr-3"
                                  />
                                )}
                                <img
                                  loading="eager"
                                  decoding="async"
                                  src={feat.image}
                                  alt={feat.label}
                                  className="relative z-20 h-[68px] w-[62px] object-contain"
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-0.5">
                      <h2 className="text-[16px] font-black tracking-tight">
                        Shop by category
                      </h2>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {activeCategoryTheme.subTiles.map((tile) => {
                  return (
                          <button
                            key={tile.id}
                            type="button"
                            onClick={() => {
                              setFeaturedCollection({
                                categoryId: selectedCategory,
                                title: tile.label,
                                tile,
                              });
                              onTrackBehavior?.('subtile_click', tile.label, {
                                category_id: selectedCategory,
                                subtile_id: tile.id,
                              });
                            }}
                            className="flex flex-col items-center text-center cursor-pointer active:scale-95 transition-transform"
                          >
                            <div
                              style={{
                                backgroundColor: isDark
                                  ? activeCategoryTheme.tileDarkBg
                                  : activeCategoryTheme.tileLightBg,
                              }}
                              className={`w-full aspect-square rounded-2xl p-2 flex items-center justify-center overflow-hidden transition-all border ${
                                isDark
                                  ? 'border-white/10'
                                  : 'border-black/5 shadow-2xs'
                              }`}
                            >
                              <img
                                loading="eager"
                                decoding="async"
                                src={tile.image}
                                alt={tile.label}
                                className="w-[84%] h-[84%] object-contain drop-shadow-sm"
                              />
                            </div>
                            <span
                              className={`mt-1.5 text-[10px] leading-tight line-clamp-2 ${
                                isDark
                                  ? 'font-bold text-slate-200'
                                  : 'font-bold text-slate-800'
                              }`}
                            >
                              {tile.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  </div>
                )}

                {searchQuery.trim().length > 0 && essentialsProducts.length > 0 && (
                  <div
                    className={`rounded-2xl border overflow-hidden ${
                      isDark
                        ? 'bg-[#151922] border-white/[0.08] text-white'
                        : 'bg-white border-slate-200/90 text-[#0F172A] shadow-2xs'
                    }`}
                  >
                    <div className="px-3.5 py-2 border-b border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between">
                      <span className="text-[10.5px] font-black uppercase tracking-wider text-[#0C831F]">
                        Suggestions in Search
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        Tap to view
                      </span>
                    </div>
                    <div className="divide-y divide-slate-200/50 dark:divide-white/[0.06]">
                      {essentialsProducts.slice(0, 4).map((item) => (
                        <button
                          key={`live-sug-${item.id}`}
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className={`w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer transition-colors ${
                            isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-[#F4F6F8] p-1 flex items-center justify-center shrink-0">
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-contain mix-blend-multiply"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-bold truncate">{item.name}</p>
                            <p className="text-[10.5px] font-semibold text-slate-400">
                              {item.unit} • ₹{item.price}
                            </p>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-3 px-0.5">
                    <h2 className="text-[16px] font-black">
                      {searchQuery
                        ? `Results for "${searchQuery}"`
                        : selectedSubTileId
                        ? activeCategoryTheme.subTiles?.find((t) => t.id === selectedSubTileId)?.label ||
                          'Filtered Picks'
                        : essentialsCategories.find((c) => c.id === selectedCategory)?.name ||
                          'Essentials'}
                    </h2>
                    <span className="text-xs font-semibold text-slate-400">
                      {essentialsProducts.length} items
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                    {essentialsProducts.map(renderEssentialCard)}
                  </div>
                </div>

                {/* Always Available Upgraded Suggest Card Inside Every Category */}
                {renderSuggestProductCard("Missing an item in this category? Request it and we'll stock it")}

                {renderAppBrandFooter()}
              </div>
            )}
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="px-4 pt-5 space-y-6">
              <div className="space-y-5">
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {categoryPreviewItems.map((cat) => (
                    <button
                      key={`pill-${cat.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        onTabChange('home');
                      }}
                      className={`shrink-0 inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-xs font-black cursor-pointer active:scale-95 transition-transform ${
                        isDark
                          ? 'bg-[#161B24] border-white/10 text-white'
                          : 'bg-white border-slate-200 text-slate-800 shadow-2xs'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center p-1 overflow-hidden">
                        <img loading="eager" decoding="async" src={cat.image} alt="" className="w-full h-full object-contain" />
                      </span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>

                {essentialsCategories.map((cat) => {
                  const catProducts = allEssentials.filter((p) => p.category_id === cat.id);
                  if (catProducts.length === 0) return null;
                  return (
                    <div
                      key={cat.id}
                      className={`rounded-[24px] border p-3.5 space-y-3 ${
                        isDark
                          ? 'bg-[#131720] border-white/[0.08]'
                          : 'bg-[#FAFBFD] border-slate-200/90 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isDark
                                ? 'bg-emerald-500/15 text-[#4ADE80]'
                                : 'bg-emerald-50 text-[#0C831F] border border-emerald-200/70'
                            }`}
                          >
                            <CategoryIcon name={cat.icon_name} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h2 className="text-[15.5px] font-black leading-tight truncate">
                              {cat.name}
                            </h2>
                            <p className="text-[10.5px] font-semibold text-slate-400">
                              {catProducts.length} curated travel items
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            onTabChange('home');
                          }}
                          className="text-[11.5px] font-black text-[#0C831F] shrink-0 cursor-pointer bg-emerald-500/10 px-2.5 py-1 rounded-full"
                        >
                          View all →
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-x-2.5 gap-y-4">
                        {catProducts.slice(0, 6).map(renderEssentialCard)}
                      </div>
                    </div>
                  );
                })}

                {renderSuggestProductCard('Need another item in this section? Request it now')}

                {renderAppBrandFooter(true)}
              </div>
          </div>
        )}
          </>
        )}

        {activeTab === 'orders' && (
          <div className="px-4 pt-5 pb-28 space-y-4">
            {orders.length === 0 ? (
              <div
                className={`rounded-3xl border p-8 text-center ${
                  isDark
                    ? 'bg-[#161A22] border-white/[0.06]'
                    : 'bg-[#F8FAFC] border-slate-200/80'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-[#0C831F] flex items-center justify-center mx-auto">
                  <Package className="w-7 h-7" />
                </div>
                <h3 className="mt-4 text-base font-extrabold">No orders placed yet</h3>
                <p className="mt-1 text-xs text-slate-500 max-w-[240px] mx-auto">
                  {isPortalLocked
                    ? 'Ordering is currently paused for this journey.'
                    : 'Add snacks, water, OTC meds & travel hygiene and get them delivered right to your seat.'}
                </p>
                {!isPortalLocked && (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onTabChange('home')}
                    className="mt-5 px-5 py-2.5 rounded-xl bg-[#0C831F] border-b-[3px] border-[#064E11] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Browse Catalog
                  </motion.button>
                )}
              </div>
            ) : (
              (() => {
                const bundledOrders = consolidatedSameHaltCount > 1 && activeLiveOrder
                  ? activeLiveOrders.filter(
                      (o) =>
                        o.train_number === activeLiveOrder.train_number &&
                        o.station_code === activeLiveOrder.station_code
                    )
                  : [];
                const bundledIds = new Set(bundledOrders.map((o) => o.id));
                const remainingOrders = bundledOrders.length > 1
                  ? orders.filter((o) => !bundledIds.has(o.id))
                  : orders;

                return (
                  <>
                    {/* Unified Same-Halt Order Card when user placed 2+ orders arriving together at ANVT */}
                    {bundledOrders.length > 1 && activeLiveOrder && (
                      <div
                        className={`rounded-2xl border p-4 space-y-3 ${
                          isDark
                            ? 'bg-[#121D18] border-emerald-500/35'
                            : 'bg-white border-emerald-200 shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[11px] font-black text-[#0C831F]">
                              {bundledOrders.map((o) => o.order_code).join(' + ')}
                            </span>
                            <p className="text-sm font-extrabold mt-0.5 truncate">
                              #{activeLiveOrder.train_number} • {activeLiveOrder.train_name}
                            </p>
                            <p className="text-xs text-slate-400">
                              Arriving together • Coach {activeLiveOrder.coach}, Seat {activeLiveOrder.seat_number}
                            </p>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 text-[10.5px] font-black px-2.5 py-1 rounded-full border bg-emerald-500/15 border-emerald-500/30 text-[#0C831F]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{bundledOrders.length} Orders Bundled</span>
                          </span>
                        </div>

                        <div
                          className={`border-t pt-2.5 space-y-1.5 ${
                            isDark ? 'border-white/[0.06]' : 'border-slate-100'
                          }`}
                        >
                          {bundledOrders.flatMap((bo) =>
                            (Array.isArray(bo?.items) ? bo.items : []).map((it, idx) => (
                              <div key={`${bo.id}-${idx}`} className="flex items-center justify-between text-xs">
                                <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                                  {it.quantity}× {it.name} ({it.unit})
                                </span>
                                <span className="font-bold">₹{it.price * it.quantity}</span>
                              </div>
                            ))
                          )}
                        </div>

                        <div
                          className={`border-t pt-2.5 flex items-center justify-between text-xs ${
                            isDark ? 'border-white/[0.06]' : 'border-slate-100'
                          }`}
                        >
                          <div>
                            <span className="text-slate-400 block text-[10.5px]">
                              Combined Total (incl. GST & fees) • {activeLiveOrder.payment_method}
                            </span>
                            <span className="text-sm font-black">
                              ₹{bundledOrders.reduce((sum, bo) => sum + bo.grand_total, 0)}
                            </span>
                          </div>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setTrackingOrder(activeLiveOrder)}
                            className="inline-flex items-center gap-1.5 bg-[#0C831F] hover:bg-[#0A6F1A] border border-[#075813] border-b-[3px] border-b-[#05450E] text-white px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer shadow-xs"
                          >
                            <Navigation className="w-3 h-3 fill-white" />
                            <span>Track Live</span>
                          </motion.button>
                        </div>
                      </div>
                    )}

                    {remainingOrders.map((ord) => {
                      const stLower = String(ord.status).toLowerCase();
                      const isCancelled = stLower === 'cancelled';
                      const isDelivered = stLower === 'delivered' || stLower === 'completed';
                      const isOrderReceived = stLower === 'pending_vendor';
                      const cardKey = ord.id || ord.order_code;
                      const isItemsOpen = Boolean(expandedOrderIds[cardKey]);
                      const totalOrderQty = (ord.items || []).reduce((s, it) => s + (it.quantity || 1), 0);
                      const statusLabel = isCancelled
                        ? 'Cancelled • Refunded'
                        : isDelivered
                        ? 'Order Delivered ✓'
                        : isOrderReceived
                        ? 'Order Received'
                        : stLower === 'confirmed' || stLower === 'preparing'
                        ? 'Packing Order'
                        : stLower === 'out_for_delivery'
                        ? 'On The Way'
                        : ord.status.replace(/_/g, ' ');
                  return (
                        <div
                          key={cardKey}
                          className={`rounded-2xl border p-4 space-y-3 ${
                            isDark
                              ? 'bg-[#161A22] border-white/[0.08]'
                              : 'bg-white border-slate-200/80 shadow-xs'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-xs font-extrabold text-[#0C831F]">
                                {ord.order_code}
                              </span>
                              <p className="text-sm font-extrabold mt-0.5 truncate">
                                #{ord.train_number} • {ord.train_name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {ord.user_name} • Coach {ord.coach}, Seat {ord.seat_number} • {ord.station_code} Halt
                              </p>
                            </div>
                            <span
                              className={`shrink-0 inline-flex items-center gap-1 text-[10.5px] font-black px-2.5 py-1 rounded-full border ${
                                isCancelled
                                  ? 'bg-rose-500/15 border-rose-400/35 text-rose-500'
                                  : isDelivered
                                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs'
                                  : 'bg-emerald-500/15 border-emerald-500/30 text-[#0C831F]'
                              }`}
                            >
                              {isCancelled ? (
                                <RotateCcw className="w-3 h-3" />
                              ) : (
                                <CheckCircle2 className="w-3 h-3" />
                              )}
                              {statusLabel}
                            </span>
                          </div>

                          {/* One-Click Expandable Items Drawer inside Orders Tab */}
                          <div
                            className={`border-t pt-2.5 ${
                              isDark ? 'border-white/[0.06]' : 'border-slate-100'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrderIds((prev) => ({
                                  ...prev,
                                  [cardKey]: !prev[cardKey],
                                }))
                              }
                              className="w-full flex items-center justify-between text-xs cursor-pointer"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="flex items-center -space-x-1.5 shrink-0">
                                  {(ord.items || []).slice(0, 3).map((it, i) => (
                                    <img
                                      key={i}
                                      src={it.image_url}
                                      alt=""
                                      className="w-6 h-6 rounded-md bg-white border border-slate-200 object-contain p-0.5"
                                    />
                                  ))}
                                </div>
                                <span className={`font-bold truncate ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                                  {totalOrderQty} {totalOrderQty === 1 ? 'item' : 'items'} ordered
                                </span>
                              </div>
                              <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#0C831F] shrink-0">
                                <span>{isItemsOpen ? 'Hide items' : 'View items'}</span>
                                {isItemsOpen ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </span>
                            </button>

                            {isItemsOpen && (
                              <div className="mt-2.5 space-y-1.5 pl-1">
                                {(ord.items || []).map((it, idx) => (
                                  <div key={idx} className="flex items-center justify-between text-xs">
                                    <span className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                                      {it.quantity}× {it.name} ({it.unit})
                                    </span>
                                    <span className="font-bold">₹{it.price * it.quantity}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div
                            className={`border-t pt-2.5 flex items-center justify-between text-xs ${
                              isDark ? 'border-white/[0.06]' : 'border-slate-100'
                            }`}
                          >
                            <div>
                              <span className="text-slate-400 block text-[10.5px]">
                                Items ₹{ord.item_total} + GST ₹{ord.gst_amount ?? Math.round(ord.item_total * 0.05)} + Handling ₹{ord.handling_fee ?? 5} + Delivery ₹{ord.delivery_fee}
                              </span>
                              <span className="text-sm font-black">
                                ₹{ord.grand_total} • {ord.payment_method}
                              </span>
                            </div>
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={() => setTrackingOrder(ord)}
                              className="inline-flex items-center gap-1.5 bg-[#0C831F] hover:bg-[#0A6F1A] border border-[#075813] border-b-[3px] border-b-[#05450E] text-white px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer shadow-xs"
                            >
                              <Navigation className="w-3 h-3 fill-white" />
                              <span>
                                {isCancelled
                                  ? 'Refund Status'
                                  : isDelivered
                                  ? 'Order Details'
                                  : 'Track Live'}
                              </span>
                            </motion.button>
                          </div>
                        </div>
                      );
                    })}
                  </>
                );
              })()
            )}
          </div>
        )}
      </div>

      {/* Persistent Live Order Tracking Bar Above Bottom Nav (Larger, Tappable, Hidden on Checkout/Orders) */}
      <AnimatePresence>
        {activeLiveOrder &&
          activeTab !== 'orders' &&
          !isCheckoutOpen &&
          !trackingOrder && (
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              style={{ bottom: `calc(var(--rq-safe-b) + ${navVisible ? 74 : 16}px)` }}
              className="fixed left-1/2 -translate-x-1/2 z-[35] w-[calc(100%-28px)] max-w-[388px] transition-[bottom] duration-200"
            >
              <button
                type="button"
                onClick={() => setTrackingOrder(activeLiveOrder)}
                className="w-full rounded-[20px] bg-[#092914] border border-[#22C55E]/40 border-b-[4px] border-b-[#041509] text-white px-4 py-2.5 shadow-[0_12px_28px_rgba(6,78,27,0.42)] flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.985] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="relative flex h-3 w-3 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#22C55E]" />
                  </span>
                  <div className="text-left min-w-0 leading-tight">
                    <p className="text-[13px] font-black truncate text-white">
                      {consolidatedSameHaltCount > 1
                        ? `${consolidatedSameHaltCount} Orders Combined • Delivered Together`
                        : activeLiveOrder.status === 'pending_vendor'
                        ? 'Order Received • ANVT Hub'
                        : activeLiveOrder.status === 'out_for_delivery'
                        ? 'Runner Out for Delivery'
                        : 'Packing Your Order • Live'}
                    </p>
                    <p className="text-[11px] font-semibold text-emerald-200 truncate mt-0.5">
                      #{activeLiveOrder.train_number} • Coach {activeLiveOrder.coach}, Seat{' '}
                      {activeLiveOrder.seat_number}
                      {consolidatedSameHaltCount > 1
                        ? ` (${activeLiveOrders.map((o) => o.order_code).slice(0, 2).join(' + ')})`
                        : ''}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 bg-[#22C55E] text-[#052613] text-[11.5px] font-black px-3 py-1.5 rounded-full flex items-center gap-0.5 shadow-xs">
                  Track
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </motion.div>
          )}
      </AnimatePresence>

      {/* Blinkit-Style Floating "View cart" Pill — Accessible even when Store Closed (Checkout handles lock!) */}
      <AnimatePresence>
        {cartStats.count > 0 &&
          activeTab !== 'orders' &&
          !isCheckoutOpen &&
          !trackingOrder && (
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.94 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              style={{
                bottom: `calc(var(--rq-safe-b) + ${(navVisible ? 74 : 16) + (activeLiveOrder ? 64 : 0)}px)`,
              }}
              className="fixed left-1/2 -translate-x-1/2 z-[38] transition-[bottom] duration-200"
            >
              <button
                onClick={onOpenCart}
                className="w-[214px] h-[46px] bg-[#0C831F] hover:bg-[#0A6F1A] text-white rounded-full pl-1.5 pr-2 border border-[#075813] border-b-[3px] border-b-[#04390B] shadow-[0_10px_24px_rgba(12,131,31,0.38)] flex items-center justify-between gap-2 cursor-pointer active:scale-95 transition-transform"
              >
                {/* Crisp Fixed-Slot Product Thumbnails (Max 2 so pill stays constant compact size!) */}
                <div className="flex items-center -space-x-2 shrink-0 min-w-[36px]">
                  {cartStats.thumbs.slice(0, 2).map((ci, idx) => (
                    <div
                      key={ci.product.id}
                      style={{ zIndex: idx + 1 }}
                      className="w-7 h-7 rounded-full bg-white ring-2 ring-[#0C831F] overflow-hidden flex items-center justify-center p-0.5 shadow-2xs"
                    >
                      <img loading="eager" decoding="async"
                        src={ci.product.image_url}
                        alt={ci.product.name}
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                  ))}
                </div>
                <div className="text-left leading-tight min-w-0 flex-1">
                  <p className="text-[12.5px] font-black tracking-tight leading-none">View cart</p>
                  <p className="text-[10px] font-bold text-emerald-100 mt-0.5 truncate">
                    {cartStats.count} {cartStats.count === 1 ? 'item' : 'items'} • ₹{cartStats.total}
                  </p>
                </div>
                <div className="w-6 h-6 rounded-full bg-[#065112] flex items-center justify-center shrink-0">
                  <ChevronRight className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                </div>
              </button>
            </motion.div>
          )}
      </AnimatePresence>

      {/* Adaptive Frosted Capsule Bottom Navigation */}
      {!isCheckoutOpen && !trackingOrder && (
        <motion.div
          animate={{ y: navVisible ? 0 : 96, opacity: navVisible ? 1 : 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          className="fixed bottom-safe-2.5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-56px)] max-w-[306px]"
        >
          <div
            className={`w-full rounded-full p-[4px] grid grid-cols-3 gap-0.5 relative border transition-colors ${
              isDark
                ? 'bg-[#171A21]/95 border-white/[0.11] shadow-[0_14px_34px_rgba(0,0,0,0.52)]'
                : 'bg-white/95 border-slate-200/95 shadow-[0_12px_30px_rgba(15,23,42,0.14)]'
            }`}
          >
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'orders', label: 'Orders' },
                { id: 'categories', label: 'Categories' },
              ] as const
            ).map(({ id, label }) => {
              const active = activeTab === id;
              const strokeActive = isDark ? '#F3B63A' : '#0C831F';
              const strokeInactive = isDark ? '#9CA3AF' : '#64748B';
              const fillActiveSoft = isDark ? '#785216' : '#BBF7D0';
              const fillAccent = isDark ? '#FACC15' : '#0C831F';
              const fillIdleBg = isDark ? '#262B35' : 'none';
              return (
                <button
                  key={id}
                  onClick={() => onTabChange(id)}
                  className="relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full transition-transform active:scale-95 cursor-pointer"
                >
                  {active && (
                    <motion.div
                      layoutId="railquick-capsule-active"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className={`absolute inset-0 rounded-full -z-10 ${
                        isDark
                          ? 'bg-[#262B35] border border-white/[0.10] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                          : 'bg-[#ECFDF5] border border-[#0C831F]/25 shadow-2xs'
                      }`}
                    />
                  )}

                  {id === 'home' && (
                    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]">
                      <path
                        d="M4.2 10.6L12 4.1l7.8 6.5c.4.3.7.9.7 1.4v6.7a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8V12c0-.5.3-1.1.7-1.4Z"
                        fill={active ? fillActiveSoft : fillIdleBg}
                        stroke={active ? strokeActive : strokeInactive}
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9.6 20.5v-5.2a2.4 2.4 0 0 1 4.8 0v5.2Z"
                        fill={active ? fillAccent : 'none'}
                        stroke={active ? fillAccent : strokeInactive}
                        strokeWidth="1.6"
                      />
                    </svg>
                  )}

                  {id === 'orders' && (
                    <div className="relative">
                      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]">
                        <path
                          d="M5.5 9.5h13l-1.1 9.5a1.8 1.8 0 0 1-1.8 1.6H8.4a1.8 1.8 0 0 1-1.8-1.6L5.5 9.5Z"
                          fill={active ? fillActiveSoft : fillIdleBg}
                          stroke={active ? strokeActive : strokeInactive}
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9 9.5V7a3 3 0 0 1 6 0v2.5"
                          fill="none"
                          stroke={active ? strokeActive : strokeInactive}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M12 16.4c-.9-.7-2.2-1.8-2.2-2.8a1.2 1.2 0 0 1 2.2-.7 1.2 1.2 0 0 1 2.2.7c0 1-1.3 2.1-2.2 2.8Z"
                          fill={active ? fillAccent : strokeInactive}
                        />
                      </svg>
                      {activeLiveOrder && (
                        <span
                          className={`absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#22C55E] ring-2 ${
                            isDark ? 'ring-[#171A21]' : 'ring-white'
                          }`}
                        />
                      )}
                    </div>
                  )}

                  {id === 'categories' && (
                    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]">
                      <circle
                        cx="7.5"
                        cy="7.5"
                        r="3"
                        fill={active ? fillActiveSoft : 'none'}
                        stroke={active ? strokeActive : strokeInactive}
                        strokeWidth="2"
                      />
                      <circle
                        cx="16.5"
                        cy="7.5"
                        r="3"
                        fill={active ? fillActiveSoft : fillIdleBg}
                        stroke={active ? fillAccent : strokeInactive}
                        strokeWidth="2"
                      />
                      <circle
                        cx="7.5"
                        cy="16.5"
                        r="3"
                        fill={active ? fillActiveSoft : fillIdleBg}
                        stroke={active ? fillAccent : strokeInactive}
                        strokeWidth="2"
                      />
                      <circle
                        cx="16.5"
                        cy="16.5"
                        r="3"
                        fill={active ? fillActiveSoft : fillIdleBg}
                        stroke={active ? strokeActive : strokeInactive}
                        strokeWidth="2"
                      />
                    </svg>
                  )}

                  <span
                    className={`text-[9.5px] mt-0.5 tracking-tight transition-colors ${
                      active
                        ? isDark
                          ? 'font-extrabold text-white'
                          : 'font-extrabold text-[#065F46]'
                        : isDark
                        ? 'font-semibold text-[#D1D5DB]'
                        : 'font-semibold text-slate-600'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}









      {/* Blinkit Real-Time Order Tracker Sheet from Orders Tab / Persistent Live Bar */}
      <AnimatePresence>
        {trackingOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 flex justify-center"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[430px] overflow-y-auto"
            >
              <BlinkitOrderTracker
                theme={isDark ? 'dark' : 'light'}
                order={trackingOrder}
                siblingOrders={activeLiveOrders.filter(
                  (o) =>
                    o.order_code !== trackingOrder.order_code &&
                    o.train_number === trackingOrder.train_number &&
                    o.station_code === trackingOrder.station_code
                )}
                journey={journey}
                products={products}
                onQuickAddProduct={onAddToCart}
                onClose={() => setTrackingOrder(null)}
                onSelectOrder={(ord) => setTrackingOrder(ord)}
                onOpenContact={
                  onOpenContact
                    ? () => {
                        setTrackingOrder(null);
                        onOpenContact();
                      }
                    : undefined
                }
                onOrderUpdated={(upd) => {
                  setTrackingOrder(upd);
                  onOrderUpdated?.(upd);
                }}
                primaryCtaLabel="Back to Home Screen"
                onPrimaryCta={() => {
                  setTrackingOrder(null);
                  onTabChange('home');
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Full-Screen Blinkit Search & Voice Search View */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 flex justify-center bg-black/40"
          >
            <div
              className={`w-full max-w-[440px] sm:max-w-[430px] h-dvh flex flex-col overflow-hidden ${
                isDark ? 'bg-[#0C0F14] text-white' : 'bg-[#F6F8FA] text-[#0F172A]'
              }`}
            >
              <div
                className={`px-3.5 pt-safe-3 pb-3 border-b flex items-center gap-2 shrink-0 ${
                  isDark ? 'bg-[#121620] border-white/10' : 'bg-white border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={closeDedicatedSearch}
                  aria-label="Close Search"
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                    isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div
                  className={`flex-1 min-w-0 flex items-center gap-2.5 rounded-[14px] pl-3.5 pr-1.5 h-[46px] border-[1.5px] transition-all ${
                    isListening
                      ? 'bg-white border-2 border-[#0C831F] ring-2 ring-[#0C831F]/20 text-slate-900'
                      : isDark
                      ? 'bg-[#1B202C] border-white/15 focus-within:border-[#22C55E] text-white'
                      : 'bg-[#F3F5F8] border-slate-300 focus-within:bg-white focus-within:border-[#0C831F] focus-within:ring-2 focus-within:ring-[#0C831F]/15 text-slate-900'
                  }`}
                >
                  {isListening ? (
                    <div className="flex items-center gap-[2px] h-4 shrink-0" aria-hidden="true">
                      <span className="w-[2.5px] h-3 rounded-full bg-[#0C831F] rq-voice-bar" style={{ animationDelay: '0ms' }} />
                      <span className="w-[2.5px] h-4 rounded-full bg-[#0C831F] rq-voice-bar" style={{ animationDelay: '120ms' }} />
                      <span className="w-[2.5px] h-2.5 rounded-full bg-[#0C831F] rq-voice-bar" style={{ animationDelay: '240ms' }} />
                    </div>
                  ) : (
                    <Search className="w-[17px] h-[17px] shrink-0 text-[#0C831F] stroke-[2.2]" />
                  )}
                  <input
                    ref={overlaySearchInputRef}
                    value={searchQuery}
                    onChange={(e) => {
                      cancelVoiceAutoType();
                      setSearchQuery(e.target.value);
                      if (e.target.value) setVoiceStatusNote(null);
                    }}
                    placeholder={voiceStatusNote || 'Search Bisleri, Dolo 650, chips...'}
                    className={`w-full min-w-0 bg-transparent text-[13.5px] font-semibold focus:outline-none ${
                      isDark && !isListening
                        ? 'text-white placeholder:text-slate-400'
                        : 'text-slate-900 placeholder:text-slate-500'
                    }`}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        cancelVoiceAutoType();
                        setSearchQuery('');
                      }}
                      className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <span className={`h-5 w-[1px] shrink-0 ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    aria-label="Toggle Voice Input"
                    className={`relative w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                      isListening
                        ? 'bg-[#0C831F] text-white'
                        : isDark
                        ? 'text-[#4ADE80] hover:bg-white/10'
                        : 'text-[#0C831F] hover:bg-white'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-28 space-y-5">
                {!searchQuery.trim() ? (
                  <>
                    {voiceStatusNote && (
                      <div
                        className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px] font-bold ${
                          isDark
                            ? 'bg-[#171B24] border-white/12 text-slate-200'
                            : 'bg-emerald-50/75 border-emerald-200 text-emerald-950'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Mic className="w-3.5 h-3.5 text-[#0C831F] shrink-0" />
                          <span className="truncate">{voiceStatusNote}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setVoiceStatusNote(null)}
                          aria-label="Dismiss voice note"
                          className="p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                      {['Bisleri', 'Kurkure', 'Dolo 650', 'Electral ORS', 'Napkins', 'Earbuds', 'iPhone Charger'].map((tag) => (
                        <button
                          key={`qtag-${tag}`}
                          type="button"
                          onClick={() => {
                            setSearchQuery(tag);
                            onTrackBehavior?.('search_suggestion_click', tag, { query_tag: tag });
                          }}
                          className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                            isDark
                              ? 'bg-[#171B24] border-white/10 text-slate-200'
                              : 'bg-white border-slate-200 text-slate-700 shadow-2xs'
                          }`}
                        >
                          <Search className="w-3 h-3 text-[#0C831F]" />
                          <span>{tag}</span>
                        </button>
                      ))}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3 px-0.5">
                        <h2 className="text-[15.5px] font-black tracking-tight">Available Essentials</h2>
                        <span className="text-xs font-semibold text-slate-400">
                          {allEssentials.length} items
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                        {allEssentials.map(renderEssentialCard)}
                      </div>
                    </div>
                  </>
                ) : overlaySearchProducts.length > 0 ? (
                  <>
                    <div
                      className={`rounded-2xl border overflow-hidden ${
                        isDark
                          ? 'bg-[#151922] border-white/[0.08]'
                          : 'bg-white border-slate-200/90 shadow-2xs'
                      }`}
                    >
                      <div className="px-3.5 py-2 border-b border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between">
                        <span className="text-[10.5px] font-black uppercase tracking-wider text-[#0C831F]">
                          Suggestions in Search
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                          Tap to view
                        </span>
                      </div>
                      <div className="divide-y divide-slate-200/50 dark:divide-white/[0.06]">
                        {overlaySearchProducts.slice(0, 4).map((item) => (
                          <button
                            key={`overlay-sug-${item.id}`}
                            type="button"
                            onClick={() => {
                              onTrackBehavior?.('search_suggestion_click', item.name, {
                                product_id: item.id,
                                query: searchQuery,
                              });
                              onSelectProduct(item);
                            }}
                            className={`w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer ${
                              isDark ? 'hover:bg-white/[0.04]' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-xl bg-[#F4F6F8] p-1 flex items-center justify-center shrink-0">
                              <img src={item.image_url} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[12.5px] font-bold truncate">{item.name}</p>
                              <p className="text-[10.5px] font-semibold text-slate-400">
                                {item.unit} • ₹{item.price}
                              </p>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3 px-0.5">
                        <h2 className="text-[15.5px] font-black">Results for &ldquo;{searchQuery}&rdquo;</h2>
                        <span className="text-xs font-semibold text-slate-400">{overlaySearchProducts.length} items</span>
                      </div>
                      <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                        {overlaySearchProducts.map(renderEssentialCard)}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div
                      className={`p-3.5 rounded-2xl border space-y-2.5 ${
                        isDark ? 'bg-[#161A22] border-white/[0.08]' : 'bg-white border-slate-200 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200 truncate">
                          Showing results near &ldquo;{searchQuery.trim()}&rdquo;
                        </p>
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="shrink-0 text-xs font-black text-[#0C831F] cursor-pointer"
                        >
                          Reset
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60 dark:border-white/[0.06]">
                        <p className="text-[11px] font-semibold text-slate-400">
                          Looking specifically for &ldquo;{searchQuery.trim()}&rdquo;?
                        </p>
                        <button
                          type="button"
                          disabled={suggesting || suggestedQuery === searchQuery.trim()}
                          onClick={handleEssentialSuggest}
                          className="shrink-0 px-3 py-1 rounded-xl bg-[#0C831F] text-white text-[11px] font-black cursor-pointer disabled:opacity-75"
                        >
                          {suggestedQuery === searchQuery.trim()
                            ? 'Requested ✓'
                            : suggesting
                            ? 'Saving...'
                            : 'Request Item'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                      {allEssentials.slice(0, 12).map(renderEssentialCard)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Featured Sub-Collection View (Opens when tapping any Featured card or Shop-by-category tile) */}
      <AnimatePresence>
        {featuredCollection && (() => {
          const catTheme = ESSENTIALS_CATEGORY_THEMES[featuredCollection.categoryId] || ESSENTIALS_CATEGORY_THEMES.all;
          const tileRegex = new RegExp(featuredCollection.tile.regex, 'i');
          const matchedItems = allEssentials.filter((p) => {
            if (p.category_id !== featuredCollection.categoryId) return false;
            const hay = `${p.name} ${p.brand} ${p.unit} ${p.description}`.toLowerCase();
            return tileRegex.test(hay);
          });
          const displayItems =
            matchedItems.length > 0
              ? matchedItems
              : allEssentials.filter((p) => p.category_id === featuredCollection.categoryId);
          return (
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 flex justify-center"
              style={{
                backgroundColor: isDark ? catTheme.pageDarkBg : catTheme.pageLightBg,
              }}
            >
              <div className="w-full max-w-[430px] h-dvh flex flex-col overflow-hidden">
                <div
                  className={`shrink-0 bg-gradient-to-br ${catTheme.bgGradient} text-white px-3.5 pt-safe-4 pb-3.5 flex items-center gap-3 shadow-md`}
                >
                  <button
                    type="button"
                    onClick={() => setFeaturedCollection(null)}
                    aria-label="Back to category"
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5 text-white" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[9.5px] font-black uppercase tracking-wider ${catTheme.badgeColor}`}>
                      {catTheme.badge}
                    </p>
                    <h2 className="text-[17px] font-black tracking-tight leading-tight truncate">
                      {featuredCollection.title}
                    </h2>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 rounded-full bg-black/25 text-white/95 text-[11px] font-bold">
                    {displayItems.length} items
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto px-3.5 pt-4 pb-28 space-y-5">
                  <div className="grid grid-cols-3 gap-x-2.5 gap-y-5">
                    {displayItems.map(renderEssentialCard)}
                  </div>
                  {renderSuggestProductCard(`Need another item in ${featuredCollection.title}?`)}
                  {renderAppBrandFooter(true)}
                </div>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Seat Edit Modal */}
      <AnimatePresence>
        {seatModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 flex items-end justify-center"
            onClick={() => setSeatModalOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-[430px] border-t rounded-t-[28px] p-5 ${
                isDark
                  ? 'bg-[#161A22] border-white/10 text-white'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <TrainFront className="w-5 h-5 text-[#0C831F]" />
                  <h3 className="text-base font-extrabold">Seat Delivery Details</h3>
                </div>
                <button
                  onClick={() => setSeatModalOpen(false)}
                  className={`p-1.5 rounded-full cursor-pointer ${
                    isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-400 mb-3">
                Delivering to <strong>{journey.trainName}</strong>
                {journey.originCode && journey.destinationCode
                  ? ` (${journey.originCode} → ${journey.destinationCode})`
                  : ''}{' '}
                at ANVT halt.
              </p>

              {journey.sourceType === 'pnr' && journey.isPnrVerified && (
                <div
                  className={`mb-3 rounded-2xl border px-3 py-2.5 flex items-center justify-between gap-2 ${
                    isDark ? 'bg-emerald-500/10 border-emerald-500/25' : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-wider text-[#0C831F]">
                      PNR #{journey.pnr} • #{journey.trainNumber}
                    </p>
                    <p className="text-[11.5px] font-bold truncate mt-0.5">
                      {journey.chartStatus ? `${journey.chartStatus} • ` : ''}Coach {journey.coach}, Seat {journey.seatNumber}
                    </p>
                  </div>
                  {onOpenCheckTrain && (
                    <button
                      type="button"
                      onClick={() => {
                        setSeatModalOpen(false);
                        onOpenCheckTrain();
                      }}
                      className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#0C831F] text-white text-[10.5px] font-black cursor-pointer"
                    >
                      Live Status
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Coach</label>
                  <input
                    value={editCoach}
                    onChange={(e) => setEditCoach(e.target.value.toUpperCase())}
                    placeholder="e.g. B2"
                    className={`w-full border rounded-xl px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-[#0C831F] ${
                      isDark
                        ? 'bg-[#0C0F14] border-white/15 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Seat Number
                  </label>
                  <input
                    value={editSeat}
                    onChange={(e) => setEditSeat(e.target.value)}
                    placeholder="e.g. 45 (LB)"
                    className={`w-full border rounded-xl px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-[#0C831F] ${
                      isDark
                        ? 'bg-[#0C0F14] border-white/15 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div className="mt-4 flex gap-2.5">
                <button
                  onClick={() => {
                    onUpdateSeat(editCoach || 'B2', editSeat || '45');
                    setSeatModalOpen(false);
                  }}
                  className="flex-1 h-11 rounded-xl bg-[#0C831F] font-bold text-sm text-white cursor-pointer"
                >
                  Save Seat
                </button>
                <button
                  onClick={() => {
                    setSeatModalOpen(false);
                    onSwitchTrain();
                  }}
                  className={`px-4 h-11 rounded-xl font-bold text-xs cursor-pointer ${
                    isDark ? 'bg-white/10 text-slate-200' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Change PNR / Train
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
