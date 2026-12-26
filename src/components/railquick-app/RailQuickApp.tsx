'use client';

import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import {
  supabase,
  extractUserProfile,
  syncUserProfileToSupabase,
  fetchUserProfileDetails,
  saveUserProfilePhone,
  saveUserProfileName,
  updateUserProfileFields,
  handleOAuthRedirectUrl,
  shouldUseDirectSupabase,
  showSystemNotification,
  updateNativeSystemBars,
} from './lib/supabase';
import { trackUserEvent, syncCartToSupabase } from './lib/analytics';
import { fetchUserOrdersClient } from './lib/ordersClient';
import { fetchLiveTrainClient } from './lib/railwayClient';
import { detectUserLocation, readCachedGrantedLocation, watchUserLocation } from './lib/location';
import { useBackHandler } from './lib/backHandler';
import { computeAnvtCutoffState, isJourneyCompletedOrStale, isJourneyFinished } from './lib/anvtTimer';
import type {
  AppPopupNotice,
  AppScreen,
  AppTheme,
  CartItem,
  CategoryItem,
  FeaturedSpotlightItem,
  JourneyContext,
  OrderRecord,
  ProductItem,
  PublicConfig,
  StoreSettings,
  StoreTab,
  UserLocationInfo,
  UserProfile,
} from './types';
import { SplashScreen } from './components/SplashScreen';
import { LoginScreen } from './components/LoginScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { PnrEntryScreen } from './components/PnrEntryScreen';
import { PnrQuickSheet } from './components/PnrQuickSheet';
import { CheckTrainSheet } from './components/CheckTrainSheet';
import { LiveStatusScreen } from './components/LiveStatusScreen';
import { StoreHomeScreen } from './components/StoreHomeScreen';
import { StoreClosedScreen } from './components/StoreClosedScreen';
import { ComingSoonScreen } from './components/ComingSoonScreen';
import { ContactScreen } from './components/ContactScreen';
import { CartSheet } from './components/CartSheet';
import { AccountSheet } from './components/AccountSheet';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { apiFetch, resolveApiUrl, safeParseJson } from './lib/api';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '@/lib/appCatalogFallback';

const IS_DEV = process.env.NODE_ENV === 'development';

const DEFAULT_STORE: StoreSettings = {
  station_code: 'ANVT',
  station_name: 'Anand Vihar Terminal',
  is_open: true,
  closed_message: 'Store is currently closed',
  open_hours: '06:00 AM - 11:30 PM',
  min_free_delivery: 149,
  delivery_fee: 20,
  discounted_delivery_fee: 5,
  handling_fee: 5,
};

const DEFAULT_CONFIG: PublicConfig = {
  instagram_url: 'https://www.instagram.com/railquick/',
  support_email: 'support@railquick.in',
  support_phone: '+91 8882779769',
};

const DEFER_PNR_TO_CHECKOUT = true;

function createBrowseJourney(): JourneyContext {
  const todayIst = new Date(Date.now() + 5.5 * 3600 * 1000);
  const fmtDate = `${String(todayIst.getUTCDate()).padStart(2, '0')}-${String(
    todayIst.getUTCMonth() + 1
  ).padStart(2, '0')}-${todayIst.getUTCFullYear()}`;
  return {
    sourceType: 'browse',
    isPnrVerified: false,
    trainNumber: '',
    trainName: 'RailQuick Express',
    coach: '',
    seatNumber: '',
    formattedDate: fmtDate,
    stationCode: 'ANVT',
    serviceability: {
      isAnvtOnRoute: true,
      isArrivingAtAnvt: true,
      reason: 'Verify 10-digit PNR before checkout to confirm berth delivery.',
      anvtStopDetails: null,
      anvtStatus: 'scheduled',
    },
  } as JourneyContext;
}

interface ErrorBoundaryState {
  hasError: boolean;
  recoveries: number;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, recoveries: 0 };

  static getDerivedStateFromError(err: any): Partial<ErrorBoundaryState> {
    console.warn('[AppErrorBoundary] Transient render error recovered:', err);
    return { hasError: true };
  }

  componentDidCatch() {
    if (this.state.recoveries < 3) {
      window.setTimeout(() => {
        this.setState((prev) => ({ hasError: false, recoveries: prev.recoveries + 1 }));
      }, 40);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full bg-white flex items-center justify-center p-4">
          <div className="flex flex-col items-center gap-3 text-slate-900">
            <img
              src="/assets/railquick-logo.png"
              alt="RailQuick"
              className="h-9 w-auto object-contain animate-pulse"
            />
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function RailQuickApp() {
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [previousScreen, setPreviousScreen] = useState<AppScreen>('pnr_entry');
  const [liveReturnScreen, setLiveReturnScreen] = useState<AppScreen>('pnr_entry');
  const [activeTopColor, setActiveTopColor] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [journey, setJourney] = useState<JourneyContext | null>(null);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE);
  const [publicConfig, setPublicConfig] = useState<PublicConfig>(DEFAULT_CONFIG);
  const [categories, setCategories] = useState<CategoryItem[]>(FALLBACK_CATEGORIES);
  const [products, setProducts] = useState<ProductItem[]>(FALLBACK_PRODUCTS);
  const [spotlights, setSpotlights] = useState<FeaturedSpotlightItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [storeTab, setStoreTab] = useState<StoreTab>('home');
  const [appTheme, setAppTheme] = useState<AppTheme>('light');
  const [cartOpen, setCartOpen] = useState(false);
  const [pnrModalOpen, setPnrModalOpen] = useState(false);
  const [checkTrainOpen, setCheckTrainOpen] = useState(false);
  const [checkTrainMode, setCheckTrainMode] = useState<'live' | 'coach'>('live');
  const [liveStatusJourney, setLiveStatusJourney] = useState<JourneyContext | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocationInfo | null>(() => {
    try {
      const verKey = 'rq_web_build_v';
      if (window.localStorage.getItem(verKey) !== '2026-12-27-v3') {
        window.localStorage.setItem(verKey, '2026-12-27-v3');
        window.localStorage.removeItem('rq_user_location_live_v3');
        window.localStorage.removeItem('rq_user_location_live_v4');
        window.sessionStorage.removeItem('rq_user_location_live_v3');
        window.sessionStorage.removeItem('rq_user_location_live_v4');
        window.localStorage.removeItem('rq_active_journey_last');
        for (let i = window.localStorage.length - 1; i >= 0; i--) {
          const k = window.localStorage.key(i);
          if (k && k.startsWith('rq_active_journey_')) {
            window.localStorage.removeItem(k);
          }
        }
      }
    } catch {}
    return readCachedGrantedLocation();
  });
  const [locatingLocation, setLocatingLocation] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadSavedJourney = useCallback((uid: string): JourneyContext | null => {
    try {
      const raw =
        window.localStorage.getItem(`rq_active_journey_${uid}`) ||
        window.localStorage.getItem('rq_active_journey_last');
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { journey?: JourneyContext; savedAt?: number };
      if (!parsed?.journey || isJourneyCompletedOrStale(parsed.journey, parsed.savedAt)) {
        window.localStorage.removeItem(`rq_active_journey_${uid}`);
        window.localStorage.removeItem('rq_active_journey_last');
        return null;
      }
      return parsed.journey;
    } catch {
      return null;
    }
  }, []);

  const persistJourney = useCallback((uid: string | undefined, next: JourneyContext | null) => {
    try {
      if (!next) {
        if (uid) window.localStorage.removeItem(`rq_active_journey_${uid}`);
        window.localStorage.removeItem('rq_active_journey_last');
      } else {
        const serialized = JSON.stringify({ journey: next, savedAt: Date.now() });
        if (uid) window.localStorage.setItem(`rq_active_journey_${uid}`, serialized);
        window.localStorage.setItem('rq_active_journey_last', serialized);
      }
    } catch {}
  }, []);

  const handleToggleTheme = (next: AppTheme) => {
    setAppTheme(next);
    try {
      window.localStorage.setItem('rq_theme_v2', next);
    } catch {}
  };

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountInitialTab, setAccountInitialTab] = useState<'main' | 'orders' | 'refunds'>('main');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [livePopup, setLivePopup] = useState<{ title: string; subtitle: string } | null>(null);
  const [broadcastPopup, setBroadcastPopup] = useState<AppPopupNotice | null>(null);
  const [externalTrackingOrder, setExternalTrackingOrder] = useState<OrderRecord | null>(null);
  const prevOrderStatusRef = useRef<Map<string, string>>(new Map());

  const screenRef = useRef(screen);
  screenRef.current = screen;
  const journeyRef = useRef(journey);
  journeyRef.current = journey;
  const userRef = useRef(user);
  userRef.current = user;
  const userLocationRef = useRef(userLocation);
  userLocationRef.current = userLocation;

  const syncSigRef = useRef<Record<string, string>>({});
  const isNewPayload = (key: string, payload: unknown) => {
    let sig = '';
    try {
      sig = JSON.stringify(payload);
    } catch {
      return true;
    }
    if (syncSigRef.current[key] === sig) return false;
    syncSigRef.current[key] = sig;
    return true;
  };

  const processIncomingPopup = useCallback((popup: AppPopupNotice | null) => {
    if (!popup || !popup.is_active || !popup.title || !popup.message) return;
    if (popup.expires_at && Date.parse(popup.expires_at) < Date.now()) return;
    const u = userRef.current;
    if (popup.target_user_id && (!u || popup.target_user_id !== u.id)) return;
    if (popup.target_phone) {
      const targetDigits = popup.target_phone.replace(/\D/g, '').slice(-10);
      const userDigits = String(u?.phone || '').replace(/\D/g, '').slice(-10);
      if (!targetDigits || targetDigits !== userDigits) return;
    }
    try {
      if (popup.send_outside && !window.localStorage.getItem(`rq_notif_popup_${popup.id}`)) {
        window.localStorage.setItem(`rq_notif_popup_${popup.id}`, '1');
        void showSystemNotification({
          title: popup.title,
          body: popup.message,
          id: Math.abs(Array.from(popup.id).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 17)),
        });
      }
      if (popup.send_inside && !window.localStorage.getItem(`rq_seen_popup_${popup.id}`)) {
        setBroadcastPopup(popup);
      }
    } catch {}
  }, []);

  const fetchStoreStatus = useCallback(async (forceFresh = false): Promise<boolean | null> => {
    if (
      IS_DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('closed') === '1'
    ) {
      return false;
    }
    if (
      IS_DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('open') === '1'
    ) {
      return true;
    }
    let resolvedOpen: boolean | null = null;
    if (!shouldUseDirectSupabase()) {
      try {
        const url = forceFresh ? '/api/app/store-status?fresh=1' : '/api/app/store-status';
        const res = await fetch(resolveApiUrl(url));
        const json = await safeParseJson<any>(res);
        if (json?.store && isNewPayload('store', json.store)) {
          setStoreSettings(json.store);
          resolvedOpen = typeof json.store.is_open === 'boolean' ? json.store.is_open : null;
        }
        if (json?.config && isNewPayload('config', json.config)) {
          setPublicConfig(json.config);
        }
        if (json?.store && resolvedOpen === null) {
          resolvedOpen = typeof json.store.is_open === 'boolean' ? json.store.is_open : null;
        }
        if (resolvedOpen !== null) {
          void Promise.resolve(
            supabase
              .from('app_popups')
              .select('*')
              .eq('is_active', true)
              .order('created_at', { ascending: false })
              .limit(3)
          )
            .then(({ data }) => {
              if (Array.isArray(data) && data.length > 0) {
                processIncomingPopup(data[0] as AppPopupNotice);
              }
            })
            .catch(() => {});
          return resolvedOpen;
        }
      } catch {}
    }

    try {
      const [storeRes, cfgRes, popupsRes] = await Promise.all([
        supabase.from('store_settings').select('*').eq('station_code', 'ANVT').maybeSingle(),
        supabase
          .from('app_config')
          .select('key,value')
          .in('key', ['instagram_url', 'support_email', 'support_phone', 'app_popup', 'global_popup']),
        supabase
          .from('app_popups')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(3),
      ]);

      const storeRow = storeRes.data as any;
      if (storeRow && isNewPayload('store', storeRow)) {
        const rawClosedMsg = String(storeRow.closed_message || '').trim();
        const compactClosedMsg =
          !rawClosedMsg || /temporarily paused|reopens shortly|store is currently closed/i.test(rawClosedMsg)
            ? 'Due to high demand'
            : rawClosedMsg;
        setStoreSettings({
          ...DEFAULT_STORE,
          ...storeRow,
          closed_message: compactClosedMsg,
          min_free_delivery: storeRow.min_free_delivery ?? 149,
          delivery_fee: storeRow.delivery_fee ?? 20,
          discounted_delivery_fee: storeRow.discounted_delivery_fee ?? 5,
          handling_fee: storeRow.handling_fee ?? 5,
        });
      }

      if (Array.isArray(cfgRes.data) && cfgRes.data.length > 0) {
        const cfgMap: Record<string, string> = {};
        for (const r of cfgRes.data as any[]) {
          cfgMap[r.key] = r.value;
        }
        const nextConfig: PublicConfig = {
          instagram_url: cfgMap.instagram_url || DEFAULT_CONFIG.instagram_url,
          support_email: cfgMap.support_email || DEFAULT_CONFIG.support_email,
          support_phone: cfgMap.support_phone || DEFAULT_CONFIG.support_phone,
        };
        if (isNewPayload('config', nextConfig)) {
          setPublicConfig(nextConfig);
        }
        const jsonPopupRaw = cfgMap.app_popup || cfgMap.global_popup;
        if (jsonPopupRaw) {
          try {
            const parsed = JSON.parse(jsonPopupRaw);
            if (parsed && parsed.title && parsed.message) {
              processIncomingPopup({
                id: parsed.id || `cfg-${String(parsed.title).slice(0, 16)}`,
                title: String(parsed.title),
                message: String(parsed.message),
                cta_label: parsed.cta_label || null,
                cta_target: parsed.cta_target || null,
                send_inside: parsed.send_inside !== false,
                send_outside: parsed.send_outside !== false,
                is_active: parsed.is_active !== false,
                created_at: new Date().toISOString(),
              });
            }
          } catch {}
        }
      }

      if (Array.isArray(popupsRes.data) && popupsRes.data.length > 0) {
        processIncomingPopup(popupsRes.data[0] as AppPopupNotice);
      }

      return typeof storeRow?.is_open === 'boolean' ? storeRow.is_open : null;
    } catch {
      return null;
    }
  }, [processIncomingPopup]);

  const fetchCatalog = useCallback(async () => {
    if (!shouldUseDirectSupabase()) {
      try {
        const res = await fetch(resolveApiUrl('/api/app/catalog'));
        const json = await safeParseJson<any>(res);
        if (json) {
          if (Array.isArray(json.categories) && isNewPayload('categories', json.categories)) {
            setCategories(json.categories);
          }
          if (Array.isArray(json.products) && isNewPayload('products', json.products)) {
            setProducts(json.products);
          }
          if (Array.isArray(json.spotlights) && isNewPayload('spotlights', json.spotlights)) {
            setSpotlights(json.spotlights);
          }
          return;
        }
      } catch {}
    }

    try {
      const [catRes, prodRes, spotRes] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
        supabase.from('products').select('*').eq('in_stock', true).order('sort_order', { ascending: true }),
        supabase.from('featured_spotlights').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
      ]);
      if (Array.isArray(catRes.data) && catRes.data.length > 0) {
        const filteredCats = catRes.data.filter(
          (c: any) => c.mode !== 'cafe' && !String(c.id).startsWith('cafe-')
        );
        if (filteredCats.length > 0 && isNewPayload('categories', filteredCats)) {
          setCategories(filteredCats as CategoryItem[]);
        }
      }
      if (Array.isArray(prodRes.data) && prodRes.data.length > 0) {
        const filteredProds = prodRes.data.filter(
          (p: any) => p.in_stock !== false && p.mode !== 'cafe' && !String(p.id).startsWith('cafe-')
        );
        if (filteredProds.length > 0 && isNewPayload('products', filteredProds)) {
          setProducts(filteredProds as ProductItem[]);
        }
      }
      if (Array.isArray(spotRes.data) && isNewPayload('spotlights', spotRes.data)) {
        setSpotlights(spotRes.data as FeaturedSpotlightItem[]);
      }
    } catch {}
  }, []);

  const showToastPopup = useCallback((title: string, subtitle: string) => {
    setLivePopup({ title, subtitle });
    setTimeout(() => setLivePopup(null), 4200);
  }, []);

  const fetchOrders = useCallback(async (u: UserProfile) => {
    try {
      const nextOrders = await fetchUserOrdersClient(u);
      if (Array.isArray(nextOrders) && isNewPayload('orders', nextOrders)) {
        for (const ord of nextOrders) {
          const prevSt = prevOrderStatusRef.current.get(ord.order_code);
          const curSt = String(ord.status || '').toLowerCase();
          if (prevSt && prevSt !== curSt && curSt !== 'pending_vendor') {
            const friendlyStatus =
              curSt === 'confirmed'
                ? 'Order Confirmed & Packing Started'
                : curSt === 'out_for_delivery'
                ? 'Runner On The Way To Your Coach'
                : curSt === 'delivered'
                ? 'Delivered to Your Seat'
                : curSt.replace(/_/g, ' ').toUpperCase();
            const msgTitle = `${ord.order_code} • ${friendlyStatus}`;
            const msgBody = `Live status updated for Coach ${ord.coach}, Seat ${ord.seat_number}`;
            showToastPopup(msgTitle, msgBody);
            void showSystemNotification({ title: msgTitle, body: msgBody });
          }
          prevOrderStatusRef.current.set(ord.order_code, curSt);
        }
        setOrders(nextOrders);
      }
    } catch {}
  }, [showToastPopup]);

  const clearSavedJourney = useCallback((uid?: string) => {
    try {
      if (uid) window.localStorage.removeItem(`rq_active_journey_${uid}`);
      window.localStorage.removeItem('rq_active_journey_last');
    } catch {}
  }, []);

  const lastJourneyResolvedAtRef = useRef(0);
  const revalidatingRef = useRef(false);
  const revalidateJourney = useCallback(async () => {
    const j = journeyRef.current;
    const u = userRef.current;
    if (!j || !u || j.sourceType !== 'pnr' || revalidatingRef.current) return;
    if (!['store_home', 'coming_soon', 'store_closed'].includes(screenRef.current)) return;
    if (Date.now() - lastJourneyResolvedAtRef.current < 3 * 60 * 1000) return;
    revalidatingRef.current = true;
    try {
      const json = await fetchLiveTrainClient(j.trainNumber, j.formattedDate, true, u);
      if (!json?.success || !json.data) return;
      const d = json.data;
      const merged: JourneyContext = {
        ...j,
        statusNote: d.statusNote ?? j.statusNote,
        lastUpdate: d.lastUpdate ?? j.lastUpdate,
        currentStationCode: d.currentStationCode ?? j.currentStationCode,
        progressPercent: d.progress?.percent ?? j.progressPercent,
        timeline: d.timeline || j.timeline,
        routeStations: d.routeStations || j.routeStations,
        coachPosition: d.coachPosition ?? j.coachPosition,
        serviceability: d.serviceability || j.serviceability,
      };
      if (isJourneyFinished(merged)) {
        clearSavedJourney(u.id);
        setCart({});
        if (DEFER_PNR_TO_CHECKOUT) {
          setJourney(createBrowseJourney());
          setScreen('store_home');
        } else {
          setJourney(null);
          setScreen('pnr_entry');
        }
        return;
      }
      setJourney(merged);
    } catch {
    } finally {
      revalidatingRef.current = false;
    }
  }, [clearSavedJourney]);

  const locationRequestedRef = useRef<string>('');
  const refreshAndSyncLocation = useCallback(
    async (activeUser: UserProfile, activeJourney: JourneyContext | null, forceRefresh = false) => {
      if (!activeUser?.id) return;
      if (!forceRefresh && locationRequestedRef.current === activeUser.id) return;
      locationRequestedRef.current = activeUser.id;
      setLocatingLocation(true);
      try {
        const loc = await detectUserLocation(forceRefresh);
        setUserLocation(loc);
        if (loc.permission === 'granted') {
          setUser((prev) => (prev ? { ...prev, lastLocation: loc } : prev));
          void updateUserProfileFields(activeUser.id, activeUser.email, { last_location: loc });
          if (!shouldUseDirectSupabase()) {
            apiFetch('/api/app/profile', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ last_location: loc }),
            }).catch(() => {});
          }
        }
        trackUserEvent({
          user: { ...activeUser, lastLocation: loc.permission === 'granted' ? loc : activeUser.lastLocation },
          eventType: 'location_fetched',
          eventLabel: loc.label,
          metadata: { permission: loc.permission, lat: loc.lat, lng: loc.lng, forced: forceRefresh },
          journey: activeJourney,
          location: loc,
        });
      } finally {
        setLocatingLocation(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!user || !journey) return;
    if (screen !== 'store_home' && screen !== 'coming_soon' && screen !== 'store_closed') return;
    if (isJourneyFinished(journey)) return;
    persistJourney(user.id, journey);
  }, [screen, journey, user, persistJourney]);

  useEffect(() => {
    if (screen !== 'store_home' && !cartOpen) return;
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, [screen, cartOpen]);

  const anvtCutoff = useMemo(() => computeAnvtCutoffState(journey, nowMs), [journey, nowMs]);

  useEffect(() => {
    let mounted = true;

    fetchStoreStatus();
    fetchCatalog();

    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const previewMode = IS_DEV && params ? params.get('preview') : null;
    const previewCutoffLock = Boolean(IS_DEV && params?.get('cutoff') === '1');
    const previewClosed = Boolean(IS_DEV && params?.get('closed') === '1');
    const isDevPreview = Boolean(previewMode);
    if (previewClosed) {
      setStoreSettings((prev) => ({
        ...prev,
        is_open: false,
        closed_message: 'Due to excess demand',
      }));
    }
    if (isDevPreview) {
      const offsetMs = previewCutoffLock ? 12 * 60 * 1000 : 2 * 3600 * 1000;
      const now = new Date(Date.now() + offsetMs);
      const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
      const hh = String(ist.getUTCHours()).padStart(2, '0');
      const mm = String(ist.getUTCMinutes()).padStart(2, '0');
      const dep = new Date(now.getTime() + 8 * 60000);
      const depIst = new Date(dep.getTime() + 5.5 * 3600 * 1000);
      const depLabel = `${String(depIst.getUTCHours()).padStart(2, '0')}:${String(depIst.getUTCMinutes()).padStart(2, '0')}`;
      const todayIst = new Date(Date.now() + 5.5 * 3600 * 1000);
      const fmtDate = `${String(todayIst.getUTCDate()).padStart(2, '0')}-${String(todayIst.getUTCMonth() + 1).padStart(2, '0')}-${todayIst.getUTCFullYear()}`;
      const previewVerified = Boolean(IS_DEV && params?.get('verified') === '1');
      const mockUser: UserProfile = {
        id: 'preview-user',
        email: 'preview@railquick.in',
        fullName: 'Kartik',
        preferredName: 'Kartik',
        avatarUrl: null,
        phone: previewMode === 'onboarding' ? null : '+91 8882779769',
        onboardingCompleted: previewMode !== 'onboarding',
        isPreview: true,
      };
      if (previewMode === 'login') {
        setScreen('login');
      } else if (previewMode === 'onboarding') {
        setUser(mockUser);
        setJourney(createBrowseJourney());
        setScreen('onboarding');
      } else if (previewMode === 'pnr') {
        setUser(mockUser);
        setScreen('pnr_entry');
      } else if (previewVerified) {
        const verifiedJourney: JourneyContext = {
          sourceType: 'pnr',
          isPnrVerified: true,
          pnr: '1234567890',
          trainNumber: '22410',
          trainName: 'ANVT Garib Rath',
          coach: 'B4',
          seatNumber: '32 (LB)',
          travelClass: '3A',
          dateOfJourney: fmtDate,
          formattedDate: fmtDate,
          boardingCode: 'CNB',
          boardingName: 'Kanpur Central',
          originCode: 'CNB',
          originName: 'Kanpur Central',
          destinationCode: 'ANVT',
          destinationName: 'Anand Vihar Terminal',
          chartStatus: 'Chart Prepared',
          statusNote: 'Running on time',
          serviceability: {
            isAnvtOnRoute: true,
            isArrivingAtAnvt: true,
            reason: 'Train is scheduled to arrive at Anand Vihar Terminal (ANVT).',
            anvtStopDetails: {
              stnCode: 'ANVT',
              stnName: 'Anand Vihar Terminal',
              arrival: `${hh}:${mm}`,
              departure: depLabel,
              halt: '8 min',
            },
            anvtStatus: 'upcoming',
          },
          routeStations: [
            { stnCode: 'CNB', stnName: 'Kanpur Central', arrival: 'SRC', departure: '20:40', halt: '10 min', day: '1' },
            { stnCode: 'ANVT', stnName: 'Anand Vihar Terminal', arrival: `${hh}:${mm}`, departure: depLabel, halt: '8 min', day: '1' },
          ],
          timeline: [],
        };
        setUser(mockUser);
        setJourney(verifiedJourney);
        fetchOrders(mockUser);
        refreshAndSyncLocation(mockUser, verifiedJourney);
        setScreen('store_home');
      } else {
        const browseJ = createBrowseJourney();
        setUser(mockUser);
        setJourney(browseJ);
        fetchOrders(mockUser);
        refreshAndSyncLocation(mockUser, browseJ);
        setScreen('store_home');
      }
    }

    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const hp = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const oauthErr =
        sp.get('error_description') ||
        hp.get('error_description') ||
        sp.get('error') ||
        hp.get('error');
      if (oauthErr) {
        try {
          window.history.replaceState({}, document.title, window.location.pathname || '/app');
        } catch {}
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('railquick:oauth-error', { detail: oauthErr }));
        }, 1200);
      }
    }

    const hasWebOAuthCallback =
      typeof window !== 'undefined' &&
      (window.location.search.includes('code=') ||
        window.location.hash.includes('access_token='));

    const safeGetSession = () =>
      Promise.race([
        supabase.auth.getSession().catch(() => ({ data: { session: null } })),
        new Promise<{ data: { session: null } }>((resolve) =>
          setTimeout(() => resolve({ data: { session: null } }), 2000)
        ),
      ]);

    const bootWatchdogId = window.setTimeout(() => {
      if (!mounted || isDevPreview) return;
      if (screenRef.current === 'splash') {
        setScreen('login');
      }
    }, 3000);

    Promise.all([safeGetSession(), new Promise((r) => setTimeout(r, 600))])
      .then(async ([sessionRes]) => {
        if (!mounted || isDevPreview) return;
        let sessionUser = extractUserProfile(sessionRes.data?.session?.user);
        if (!sessionUser && hasWebOAuthCallback) {
          for (let i = 0; i < 6 && mounted; i += 1) {
            await new Promise((r) => setTimeout(r, 350));
            const retry = await safeGetSession();
            sessionUser = extractUserProfile(retry.data?.session?.user);
            if (sessionUser) break;
          }
        }
        if (!mounted) return;
        if (sessionUser) {
          let cachedPhone: string | null = null;
          let cachedName: string | null = null;
          let cachedOnboarded = false;
          try {
            cachedPhone = window.localStorage.getItem(`rq_phone_${sessionUser.id}`);
            cachedName = window.localStorage.getItem(`rq_name_${sessionUser.id}`);
            cachedOnboarded =
              window.localStorage.getItem(`rq_onboarded_${sessionUser.id}`) === '1' &&
              String(cachedPhone || '').replace(/\D/g, '').length >= 10 &&
              Boolean(cachedName);
          } catch {}

          if (cachedOnboarded) {
            const fastUser: UserProfile = {
              ...sessionUser,
              fullName: cachedName || sessionUser.fullName,
              preferredName: cachedName || sessionUser.preferredName,
              phone: cachedPhone || sessionUser.phone,
              onboardingCompleted: true,
            };
            const restoredFast = loadSavedJourney(fastUser.id);
            const nextFastJourney =
              restoredFast && restoredFast.sourceType === 'pnr'
                ? { ...restoredFast, isPnrVerified: true }
                : DEFER_PNR_TO_CHECKOUT
                ? createBrowseJourney()
                : null;
            setUser(fastUser);
            if (nextFastJourney) setJourney(nextFastJourney);
            setScreen(nextFastJourney ? 'store_home' : 'pnr_entry');
            window.clearTimeout(bootWatchdogId);
          }

          const details = await fetchUserProfileDetails(sessionUser.id);
          let serverProfile: any = null;
          if (!shouldUseDirectSupabase()) {
            try {
              const pRes = await apiFetch('/api/app/profile');
              const pJson = await safeParseJson<any>(pRes);
              if (pJson?.success && pJson.profile) serverProfile = pJson.profile;
            } catch {}
          }

          if (!mounted) return;
          if (serverProfile?.is_blocked || details.isBlocked) {
            await supabase.auth.signOut().catch(() => {});
            setUser(null);
            setJourney(null);
            setScreen('login');
            window.clearTimeout(bootWatchdogId);
            return;
          }

          const resolvedName =
            serverProfile?.preferred_name ||
            details.preferredName ||
            serverProfile?.full_name ||
            sessionUser.fullName;
          const resolvedPhone = serverProfile?.phone || details.phone || sessionUser.phone || null;
          const digits = String(resolvedPhone || '').replace(/\D/g, '');
          const isOnboarded =
            Boolean(serverProfile?.onboarding_completed || details.onboardingCompleted) &&
            digits.length >= 10 &&
            Boolean(resolvedName);

          const rawSavedLoc = serverProfile?.last_location || details.lastLocation;
          const validSavedLoc =
            rawSavedLoc?.permission === 'granted' &&
            rawSavedLoc?.label &&
            rawSavedLoc.label !== 'Express Seat Delivery'
              ? (rawSavedLoc as UserLocationInfo)
              : undefined;

          const hydratedUser: UserProfile = {
            ...sessionUser,
            fullName: resolvedName,
            preferredName: serverProfile?.preferred_name || details.preferredName || sessionUser.preferredName,
            phone: resolvedPhone,
            onboardingCompleted: isOnboarded,
            lastLocation: validSavedLoc,
            allowOrdering: serverProfile?.allow_ordering ?? details.allowOrdering ?? true,
            vipPriority: serverProfile?.vip_priority ?? details.vipPriority ?? false,
            customDeliveryFee:
              typeof serverProfile?.custom_delivery_fee === 'number'
                ? serverProfile.custom_delivery_fee
                : details.customDeliveryFee ?? null,
            customMinOrder:
              typeof serverProfile?.custom_min_order === 'number'
                ? serverProfile.custom_min_order
                : details.customMinOrder ?? null,
            callStatus: serverProfile?.call_status ?? details.callStatus ?? null,
            adminNotes: serverProfile?.admin_notes ?? details.adminNotes ?? null,
          };
          setUser(hydratedUser);

          const restored = loadSavedJourney(hydratedUser.id);
          const nextJourney =
            restored && restored.sourceType === 'pnr'
              ? { ...restored, isPnrVerified: true }
              : DEFER_PNR_TO_CHECKOUT
              ? createBrowseJourney()
              : null;

          if (nextJourney) {
            setJourney(nextJourney);
          }

          if (!cachedOnboarded || !isOnboarded) {
            if (!isOnboarded) {
              setScreen('onboarding');
            } else if (nextJourney) {
              setScreen('store_home');
              if (nextJourney.sourceType === 'pnr') {
                setTimeout(() => revalidateJourney(), 1200);
              }
            } else {
              setScreen('pnr_entry');
            }
          }

          window.clearTimeout(bootWatchdogId);
          window.setTimeout(() => {
            if (!mounted) return;
            if (isOnboarded && nextJourney) {
              refreshAndSyncLocation(hydratedUser, nextJourney, false);
            }
            syncUserProfileToSupabase(hydratedUser);
            fetchOrders(hydratedUser);
          }, 120);
        } else {
          window.clearTimeout(bootWatchdogId);
          setScreen('login');
        }
      })
      .catch(() => {
        window.clearTimeout(bootWatchdogId);
        if (mounted && !isDevPreview) setScreen('login');
      });

    let syncedUserKey = '';
    const hydrateUserSessionFast = async (rawUser: any) => {
      const u = extractUserProfile(rawUser);
      if (!u) return;
      if (syncedUserKey !== u.id) {
        syncedUserKey = u.id;
        const details = await fetchUserProfileDetails(u.id);
        let serverProfile: any = null;
        if (!shouldUseDirectSupabase()) {
          try {
            const pRes = await apiFetch('/api/app/profile');
            const pJson = await safeParseJson<any>(pRes);
            if (pJson?.success && pJson.profile) serverProfile = pJson.profile;
          } catch {}
        }

        if (serverProfile?.is_blocked || details.isBlocked) {
          await supabase.auth.signOut().catch(() => {});
          setUser(null);
          setJourney(null);
          setScreen('login');
          return;
        }

        const resolvedName =
          serverProfile?.preferred_name ||
          details.preferredName ||
          serverProfile?.full_name ||
          u.fullName;
        const resolvedPhone = serverProfile?.phone || details.phone || u.phone || null;
        const digits = String(resolvedPhone || '').replace(/\D/g, '');
        const isOnboarded =
          Boolean(serverProfile?.onboarding_completed || details.onboardingCompleted) &&
          digits.length >= 10 &&
          Boolean(resolvedName);

        const rawSavedLoc = serverProfile?.last_location || details.lastLocation;
        const validSavedLoc =
          rawSavedLoc?.permission === 'granted' &&
          rawSavedLoc?.label &&
          rawSavedLoc.label !== 'Express Seat Delivery'
            ? (rawSavedLoc as UserLocationInfo)
            : undefined;

        const hydratedUser: UserProfile = {
          ...u,
          fullName: resolvedName,
          preferredName: serverProfile?.preferred_name || details.preferredName || u.preferredName,
          phone: resolvedPhone,
          onboardingCompleted: isOnboarded,
          lastLocation: validSavedLoc,
          allowOrdering: serverProfile?.allow_ordering ?? details.allowOrdering ?? true,
          vipPriority: serverProfile?.vip_priority ?? details.vipPriority ?? false,
          customDeliveryFee:
            typeof serverProfile?.custom_delivery_fee === 'number'
              ? serverProfile.custom_delivery_fee
              : details.customDeliveryFee ?? null,
          customMinOrder:
            typeof serverProfile?.custom_min_order === 'number'
              ? serverProfile.custom_min_order
              : details.customMinOrder ?? null,
          callStatus: serverProfile?.call_status ?? details.callStatus ?? null,
          adminNotes: serverProfile?.admin_notes ?? details.adminNotes ?? null,
        };
        setUser(hydratedUser);
        if (screenRef.current === 'login' || screenRef.current === 'splash') {
          const restored = loadSavedJourney(hydratedUser.id);
          const nextJourney =
            restored && restored.sourceType === 'pnr'
              ? { ...restored, isPnrVerified: true }
              : DEFER_PNR_TO_CHECKOUT
              ? createBrowseJourney()
              : null;
          if (nextJourney) setJourney(nextJourney);

          if (!isOnboarded) {
            setScreen('onboarding');
          } else if (nextJourney) {
            setScreen('store_home');
            refreshAndSyncLocation(hydratedUser, nextJourney, false);
          } else {
            setScreen('pnr_entry');
          }
        }
        syncUserProfileToSupabase(hydratedUser);
        fetchOrders(hydratedUser);
      } else {
        setUser(u);
      }
      if (typeof window !== 'undefined' && window.location.search.includes('code=')) {
        try {
          window.history.replaceState({}, document.title, window.location.pathname || '/app');
        } catch {}
      }
    };

    const { data: authSub } = supabase.auth.onAuthStateChange((event, session) => {
      if (isDevPreview) return;
      const u = extractUserProfile(session?.user);
      if (u) {
        if (event === 'INITIAL_SESSION' && screenRef.current === 'splash') {
          return;
        }
        if ((event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') && syncedUserKey === u.id) {
          return;
        }
        hydrateUserSessionFast(session?.user);
      } else if (event === 'SIGNED_OUT') {
        syncedUserKey = '';
        setUser(null);
        setJourney(null);
        setCart({});
        setScreen('login');
      }
    });

    const onCustomAuthEvent = async (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (typeof detail === 'string' && detail) {
        const res = await handleOAuthRedirectUrl(detail);
        if (res.ok) {
          const rawUser = res.user || (await supabase.auth.getSession()).data?.session?.user;
          if (rawUser) hydrateUserSessionFast(rawUser);
        }
      }
    };
    window.addEventListener('railquick:oauth-callback', onCustomAuthEvent);

    const channel = supabase
      .channel('railquick-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_settings' },
        (payload) => {
          if (isDevPreview) return;
          const row = payload.new as StoreSettings | undefined;
          if (row && row.station_code === 'ANVT') {
            setStoreSettings(row);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_config' },
        () => {
          fetchStoreStatus();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => {
          fetchCatalog();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          fetchCatalog();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'featured_spotlights' },
        () => {
          fetchCatalog();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          if (userRef.current) fetchOrders(userRef.current);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles' },
        (payload) => {
          const updated = payload.new as any;
          if (!updated || !userRef.current || updated.id !== userRef.current.id) return;
          if (updated.is_blocked) {
            supabase.auth.signOut().catch(() => {});
            setUser(null);
            setJourney(null);
            setScreen('login');
            return;
          }
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  allowOrdering: updated.allow_ordering ?? true,
                  vipPriority: updated.vip_priority ?? false,
                  customDeliveryFee:
                    typeof updated.custom_delivery_fee === 'number' ? updated.custom_delivery_fee : null,
                  customMinOrder:
                    typeof updated.custom_min_order === 'number' ? updated.custom_min_order : null,
                  callStatus: updated.call_status ?? null,
                  adminNotes: updated.admin_notes ?? null,
                }
              : prev
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_popups' },
        (payload) => {
          const popupRow = payload.new as AppPopupNotice | undefined;
          if (popupRow) processIncomingPopup(popupRow);
        }
      )
      .subscribe();

    const syncAll = () => {
      fetchStoreStatus();
      fetchCatalog();
      if (userRef.current) fetchOrders(userRef.current);
    };
    const pollId = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (screenRef.current === 'login' || screenRef.current === 'onboarding' || screenRef.current === 'splash') {
        return;
      }
      syncAll();
    }, 20000);
    const journeyCheckId = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      revalidateJourney();
    }, 5 * 60 * 1000);
    const onVisible = () => {
      if (document.hidden) return;
      syncAll();
      revalidateJourney();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      mounted = false;
      window.clearTimeout(bootWatchdogId);
      authSub.subscription.unsubscribe();
      window.removeEventListener('railquick:oauth-callback', onCustomAuthEvent);
      supabase.removeChannel(channel);
      clearInterval(pollId);
      clearInterval(journeyCheckId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [fetchCatalog, fetchOrders, fetchStoreStatus, loadSavedJourney, processIncomingPopup, refreshAndSyncLocation, revalidateJourney]);

  const lastLiveLocationLabelRef = useRef<string>('');
  const activeUserId = user?.id || '';
  useEffect(() => {
    if (screen !== 'store_home' || !activeUserId) return;
    const stopWatch = watchUserLocation((loc) => {
      const u = userRef.current;
      if (!u?.id) return;
      setUserLocation(loc);
      setUser((prev) => (prev ? { ...prev, lastLocation: loc } : prev));
      if (loc.label && loc.label !== lastLiveLocationLabelRef.current) {
        lastLiveLocationLabelRef.current = loc.label;
        void updateUserProfileFields(u.id, u.email, { last_location: loc });
        if (!shouldUseDirectSupabase()) {
          apiFetch('/api/app/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ last_location: loc }),
          }).catch(() => {});
        }
        trackUserEvent({
          user: { ...u, lastLocation: loc },
          eventType: 'location_updated',
          eventLabel: loc.label,
          metadata: { permission: loc.permission, lat: loc.lat, lng: loc.lng },
          journey: journeyRef.current,
          location: loc,
        });
      }
    });
    return stopWatch;
  }, [screen, activeUserId]);

  const lastTrackedScreenRef = useRef<string>('');
  useEffect(() => {
    const u = userRef.current;
    if (!u?.id || !screen || screen === 'splash') return;
    if (lastTrackedScreenRef.current === screen) return;
    lastTrackedScreenRef.current = screen;
    trackUserEvent({
      user: u,
      eventType: 'screen_view',
      eventLabel: screen,
      journey: journeyRef.current,
      location: userLocationRef.current,
    });
  }, [screen, activeUserId]);

  useEffect(() => {
    if (!cartOpen) return;
    fetchStoreStatus(true);
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchStoreStatus(true);
    }, 3000);
    return () => clearInterval(id);
  }, [cartOpen, fetchStoreStatus]);

  useEffect(() => {
    const isStoreDark = screen === 'store_home' && appTheme === 'dark';
    const hasVerifiedServiceablePnr = Boolean(
      journey?.sourceType === 'pnr' &&
      journey?.isPnrVerified &&
      journey?.serviceability?.isArrivingAtAnvt
    );
    const isClosedStore =
      screen === 'store_closed' ||
      (screen === 'store_home' && storeSettings.is_open === false && hasVerifiedServiceablePnr);
    const topHex =
      screen === 'store_home' && activeTopColor
        ? activeTopColor
        : isClosedStore
        ? '#FDE28A'
        : isStoreDark
        ? '#06341A'
        : '#FFFFFF';
    const bottomHex = isStoreDark || screen === 'store_closed' ? '#0C0F14' : '#FFFFFF';
    const cleanHex = topHex.replace('#', '');
    const r = parseInt(cleanHex.slice(0, 2), 16) || 0;
    const g = parseInt(cleanHex.slice(2, 4), 16) || 0;
    const b = parseInt(cleanHex.slice(4, 6), 16) || 0;
    const topLightIcons = (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
    updateNativeSystemBars({
      topColor: topHex,
      bottomColor: bottomHex,
      darkStatusIcons: topLightIcons,
      darkNavIcons: !(isStoreDark || screen === 'store_closed'),
    });
  }, [screen, appTheme, accountOpen, cartOpen, storeSettings.is_open, activeTopColor, journey]);

  useBackHandler(
    Boolean(selectedProduct),
    () => {
      setSelectedProduct(null);
      return true;
    },
    45
  );

  useBackHandler(
    accountOpen,
    () => {
      setAccountOpen(false);
      return true;
    },
    40
  );

  useBackHandler(
    cartOpen,
    () => {
      setCartOpen(false);
      return true;
    },
    35
  );

  useBackHandler(
    screen === 'contact' ||
      screen === 'live_status' ||
      (screen === 'store_home' && storeTab !== 'home'),
    () => {
      if (screen === 'contact') {
        setScreen(previousScreen);
        return true;
      }
      if (screen === 'live_status') {
        setScreen(liveReturnScreen);
        return true;
      }
      if (screen === 'store_home' && storeTab !== 'home') {
        setStoreTab('home');
        return true;
      }
      return false;
    },
    10
  );

  const handleOrderUpdated = useCallback((updated: OrderRecord) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === updated.id || o.order_code === updated.order_code ? { ...o, ...updated } : o
      )
    );
  }, []);

  const navigateWithHistory = (next: AppScreen) => {
    setPreviousScreen(screen);
    setScreen(next);
  };

  const routeJourneyToOrderingOrFallback = useCallback(
    async (_j: JourneyContext) => {
      await fetchStoreStatus(true);
      setScreen('store_home');
    },
    [fetchStoreStatus]
  );

  const navigateToLiveStatus = useCallback(
    (returnTo?: AppScreen) => {
      const origin = returnTo || (screenRef.current === 'live_status' ? liveReturnScreen : screenRef.current);
      setLiveReturnScreen(origin);
      setScreen('live_status');
    },
    [liveReturnScreen]
  );

  const handlePnrResolved = (j: JourneyContext) => {
    lastJourneyResolvedAtRef.current = Date.now();
    setJourney(j);
    if (!isJourneyFinished(j)) persistJourney(user?.id, j);
    routeJourneyToOrderingOrFallback(j);
  };

  const handleLiveResolved = (j: JourneyContext) => {
    lastJourneyResolvedAtRef.current = Date.now();
    setJourney(j);
    navigateToLiveStatus('pnr_entry');
  };

  const handleRefreshLiveStatus = async () => {
    const activeTarget = liveStatusJourney || journey;
    if (!activeTarget?.trainNumber) return;
    try {
      const json = await fetchLiveTrainClient(
        activeTarget.trainNumber,
        activeTarget.formattedDate,
        true,
        user
      );
      if (json.success && json.data) {
        const d = json.data;
        const mergeFields = (prev: JourneyContext | null): JourneyContext | null => {
          if (!prev) return prev;
          return {
            ...prev,
            statusNote: d.statusNote,
            lastUpdate: d.lastUpdate,
            currentStationCode: d.currentStationCode,
            progressPercent: d.progress?.percent,
            timeline: d.timeline || prev.timeline,
            routeStations: d.routeStations || prev.routeStations,
            coachPosition: d.coachPosition ?? prev.coachPosition,
            serviceability: d.serviceability || prev.serviceability,
          };
        };
        if (liveStatusJourney) {
          setLiveStatusJourney((prev) => mergeFields(prev));
        } else {
          setJourney((prev) => {
            const updated = mergeFields(prev);
            if (updated && updated.sourceType === 'pnr') persistJourney(user?.id, updated);
            return updated;
          });
        }
      }
    } catch {}
  };

  useEffect(() => {
    const u = userRef.current;
    if (!u?.id) return;
    const timer = window.setTimeout(() => {
      const latestUser = userRef.current;
      if (!latestUser) return;
      syncCartToSupabase({
        user: latestUser,
        cart,
        journey: journeyRef.current,
        location: userLocationRef.current,
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [cart, activeUserId]);

  const handleAddToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev[product.id];
      return {
        ...prev,
        [product.id]: {
          product,
          quantity: existing ? existing.quantity + 1 : 1,
        },
      };
    });
    trackUserEvent({
      user,
      eventType: 'cart_add',
      eventLabel: product.name,
      metadata: { product_id: product.id, price: product.price, category_id: product.category_id },
      journey,
      location: userLocation,
    });
  };

  const handleAddById = (productId: string) => {
    const item = cart[productId];
    if (item) handleAddToCart(item.product);
  };

  const handleRemoveFromCart = (productId: string) => {
    const target = cart[productId]?.product;
    setCart((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return {
        ...prev,
        [productId]: { ...existing, quantity: existing.quantity - 1 },
      };
    });
    if (target) {
      trackUserEvent({
        user,
        eventType: 'cart_remove',
        eventLabel: target.name,
        metadata: { product_id: target.id },
        journey,
        location: userLocation,
      });
    }
  };

  const handleCompleteOnboarding = async (chosenName: string, phoneTenDigits: string) => {
    if (!user) return { ok: false, error: 'Not signed in' };
    const nameRes = await saveUserProfileName(user, chosenName);
    if (!nameRes.ok) return { ok: false, error: nameRes.error };
    const updatedProfile: UserProfile = {
      ...user,
      fullName: nameRes.name,
      preferredName: nameRes.name,
    };
    const phoneRes = await saveUserProfilePhone(updatedProfile, phoneTenDigits);
    if (!phoneRes.ok) return { ok: false, error: phoneRes.error };

    try {
      window.localStorage.setItem(`rq_onboarded_${user.id}`, '1');
    } catch {}

    const completedUser: UserProfile = {
      ...updatedProfile,
      phone: phoneRes.phone,
      onboardingCompleted: true,
    };
    setUser(completedUser);

    void updateUserProfileFields(user.id, user.email, {
      preferred_name: nameRes.name,
      full_name: nameRes.name,
      phone: phoneRes.phone,
      onboarding_completed: true,
    });
    if (!shouldUseDirectSupabase()) {
      apiFetch('/api/app/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferred_name: nameRes.name,
          full_name: nameRes.name,
          phone: phoneRes.phone,
          onboarding_completed: true,
        }),
      }).catch(() => {});
    }

    const browseJourney = journey || createBrowseJourney();
    if (!journey) setJourney(browseJourney);

    trackUserEvent({
      user: completedUser,
      eventType: 'onboarding_completed',
      eventLabel: nameRes.name,
      metadata: { phone: phoneRes.phone },
      journey: browseJourney,
    });

    setScreen('store_home');
    refreshAndSyncLocation(completedUser, browseJourney, true);
    return { ok: true };
  };

  const handleSaveProfile = async (name: string, phone: string) => {
    if (!user) return { ok: false, error: 'Not signed in' };
    const phoneRes = await saveUserProfilePhone(user, phone);
    if (!phoneRes.ok) return { ok: false, error: phoneRes.error };
    const nameRes = await saveUserProfileName(user, name);
    if (!nameRes.ok) return { ok: false, error: nameRes.error };
    const updatedUser: UserProfile = {
      ...user,
      phone: phoneRes.phone,
      fullName: nameRes.name,
      preferredName: nameRes.name,
      onboardingCompleted: true,
    };
    setUser(updatedUser);
    void updateUserProfileFields(user.id, user.email, {
      preferred_name: nameRes.name,
      full_name: nameRes.name,
      phone: phoneRes.phone,
      onboarding_completed: true,
    });
    if (!shouldUseDirectSupabase()) {
      apiFetch('/api/app/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferred_name: nameRes.name,
          full_name: nameRes.name,
          phone: phoneRes.phone,
          onboarding_completed: true,
        }),
      }).catch(() => {});
    }
    return { ok: true };
  };

  const handleSignOut = async () => {
    clearSavedJourney(user?.id);
    await supabase.auth.signOut();
    setUser(null);
    setJourney(null);
    setCart({});
    setScreen('login');
  };

  return (
    <AppErrorBoundary>
      <div className="min-h-dvh w-full bg-slate-100 md:bg-gradient-to-b md:from-emerald-50/40 md:via-slate-100 md:to-slate-200/80 flex justify-center overflow-x-clip relative">
        <Link
          href="/"
          className="hidden md:inline-flex fixed top-4 left-4 z-30 items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 text-xs font-extrabold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>railquick.in</span>
        </Link>

        <div className="w-full max-w-[440px] sm:max-w-[430px] min-h-dvh relative md:shadow-[0_0_50px_rgba(15,23,42,0.14)] overflow-x-clip bg-white">
          <AnimatePresence>
            {livePopup && (
              <div className="fixed top-safe-4 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-32px)] max-w-[398px] rounded-2xl bg-[#06341A] border border-emerald-400/50 text-white px-4 py-3 shadow-2xl">
                <p className="text-xs font-black text-[#4ADE80]">{livePopup.title}</p>
                <p className="text-[11px] font-semibold text-white/90 mt-0.5">{livePopup.subtitle}</p>
              </div>
            )}
          </AnimatePresence>

          {broadcastPopup && (
            <div className="fixed inset-0 z-[95] bg-black/60 flex items-center justify-center p-5">
              <div className="w-full max-w-[360px] rounded-[26px] bg-white border border-slate-200 p-5 shadow-2xl text-slate-900">
                <div className="flex items-center gap-2.5 mb-2">
                  <img
                    src="/assets/railquick-logo.png"
                    alt="RailQuick"
                    className="w-8 h-8 rounded-xl object-contain bg-emerald-50 p-1"
                  />
                  <h3 className="text-[16px] font-black leading-snug">{broadcastPopup.title}</h3>
                </div>
                <p className="text-[13px] font-medium text-slate-600 leading-relaxed whitespace-pre-line">
                  {broadcastPopup.message}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        window.localStorage.setItem(`rq_seen_popup_${broadcastPopup.id}`, '1');
                      } catch {}
                      setBroadcastPopup(null);
                    }}
                    className="flex-1 h-10 rounded-xl bg-[#0C831F] hover:bg-[#0A6E1A] text-white text-xs font-black cursor-pointer"
                  >
                    {broadcastPopup.cta_label || 'Got it'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {screen === 'splash' && <SplashScreen key="splash" />}

            {screen === 'login' && <LoginScreen key="login" />}

            {screen === 'onboarding' && user && (
              <OnboardingScreen
                key="onboarding"
                user={user}
                theme={appTheme}
                onComplete={handleCompleteOnboarding}
              />
            )}

            {screen === 'pnr_entry' && user && (
              <PnrEntryScreen
                key="pnr_entry"
                user={user}
                publicConfig={publicConfig}
                onPnrResolved={handlePnrResolved}
                onLiveResolved={handleLiveResolved}
                onOpenContact={() => navigateWithHistory('contact')}
                onOpenAccount={() => setAccountOpen(true)}
              />
            )}

            {screen === 'live_status' && (liveStatusJourney || journey) && (
              <LiveStatusScreen
                key="live_status"
                journey={(liveStatusJourney || journey)!}
                onBack={() => {
                  setLiveStatusJourney(null);
                  setScreen(liveReturnScreen);
                }}
                onRefresh={handleRefreshLiveStatus}
                onOrderNow={() => {
                  const targetJ = liveStatusJourney || journey!;
                  lastJourneyResolvedAtRef.current = Date.now();
                  setJourney(targetJ);
                  if (!isJourneyFinished(targetJ)) persistJourney(user?.id, targetJ);
                  setLiveStatusJourney(null);
                  if (targetJ.serviceability?.isArrivingAtAnvt) {
                    setScreen('store_home');
                  } else {
                    setPnrModalOpen(true);
                    setScreen('store_home');
                  }
                }}
              />
            )}

            {screen === 'store_home' && user && journey && (
              <StoreHomeScreen
                key="store_home"
                theme={appTheme}
                user={user}
                userLocation={userLocation}
                locatingLocation={locatingLocation}
                journey={journey}
                storeSettings={storeSettings}
                anvtCutoff={anvtCutoff}
                categories={categories}
                products={products}
                spotlights={spotlights}
                cart={cart}
                orders={orders}
                activeTab={storeTab}
                onTabChange={(tab) => {
                  setStoreTab(tab);
                  trackUserEvent({
                    user,
                    eventType: 'tab_switch',
                    eventLabel: tab,
                    journey,
                    location: userLocation,
                  });
                }}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
                onSelectProduct={(p) => {
                  setSelectedProduct(p);
                  trackUserEvent({
                    user,
                    eventType: 'product_view',
                    eventLabel: p.name,
                    metadata: { product_id: p.id, price: p.price },
                    journey,
                    location: userLocation,
                  });
                }}
                onOpenCart={() => {
                  setCartOpen(true);
                  trackUserEvent({
                    user,
                    eventType: 'checkout_opened',
                    eventLabel: `Cart items: ${Object.values(cart).reduce((s, c) => s + c.quantity, 0)}`,
                    journey,
                    location: userLocation,
                  });
                }}
                isCheckoutOpen={cartOpen || accountOpen || pnrModalOpen || checkTrainOpen}
                onOpenPnrModal={() => setPnrModalOpen(true)}
                onOpenCheckTrain={(mode) => {
                  const resolvedMode = mode === 'coach' ? 'coach' : 'live';
                  setCheckTrainMode(resolvedMode);
                  setCheckTrainOpen(true);
                  trackUserEvent({
                    user,
                    eventType: resolvedMode === 'coach' ? 'coach_order_open' : 'check_train_open',
                    eventLabel: journey.trainNumber || 'quick_tools',
                    journey,
                    location: userLocation,
                  });
                }}
                onRefreshLocation={() => {
                  if (user) refreshAndSyncLocation(user, journey, true);
                }}
                onTrackBehavior={(eventType, label, meta) =>
                  trackUserEvent({
                    user,
                    eventType,
                    eventLabel: label,
                    metadata: meta,
                    journey,
                    location: userLocation,
                  })
                }
                onOpenAccount={(tab?: 'main' | 'orders' | 'refunds') => {
                  setAccountInitialTab(tab || 'main');
                  setAccountOpen(true);
                  trackUserEvent({
                    user,
                    eventType: 'account_open',
                    eventLabel: tab || 'main',
                    journey,
                    location: userLocation,
                  });
                }}
                onOpenContact={() => navigateWithHistory('contact')}
                onOrderUpdated={handleOrderUpdated}
                externalTrackingOrder={externalTrackingOrder}
                onClearExternalTracking={() => setExternalTrackingOrder(null)}
                onHeaderColorChange={setActiveTopColor}
                onSwitchTrain={() => {
                  setPnrModalOpen(true);
                  trackUserEvent({
                    user,
                    eventType: 'pnr_modal_opened',
                    eventLabel: 'switch_train',
                    journey,
                    location: userLocation,
                  });
                }}
                onUpdateSeat={(coach, seat) =>
                  setJourney((prev) => {
                    if (!prev) return prev;
                    const upd = { ...prev, coach, seatNumber: seat };
                    if (upd.sourceType === 'pnr') persistJourney(user?.id, upd);
                    if (user) {
                      void updateUserProfileFields(user.id, user.email, { last_coach: coach, last_seat: seat });
                    }
                    trackUserEvent({
                      user,
                      eventType: 'seat_updated',
                      eventLabel: `${coach} • ${seat}`,
                      journey: upd,
                      location: userLocation,
                    });
                    return upd;
                  })
                }
              />
            )}

            {screen === 'store_closed' && user && journey && (
              <StoreClosedScreen
                key="store_closed"
                user={user}
                journey={journey}
                storeSettings={storeSettings}
                onOpenAccount={() => setAccountOpen(true)}
                onOpenLiveStatus={() => navigateToLiveStatus('store_closed')}
                onOpenContact={() => navigateWithHistory('contact')}
                onSwitchTrain={() => {
                  persistJourney(user?.id, null);
                  setScreen('pnr_entry');
                }}
              />
            )}

            {screen === 'coming_soon' && user && journey && (
              <ComingSoonScreen
                key="coming_soon"
                user={user}
                journey={journey}
                publicConfig={publicConfig}
                onOpenAccount={() => setAccountOpen(true)}
                onOpenContact={() => navigateWithHistory('contact')}
                onOpenLiveStatus={() => navigateToLiveStatus('coming_soon')}
                onSwitchTrain={() => {
                  persistJourney(user?.id, null);
                  setScreen('pnr_entry');
                }}
              />
            )}

            {screen === 'contact' && user && (
              <ContactScreen
                key="contact"
                user={user}
                publicConfig={publicConfig}
                defaultPnr={journey?.pnr}
                defaultTrainNumber={journey?.trainNumber}
                onBack={() => setScreen(previousScreen)}
              />
            )}
          </AnimatePresence>

          {user && journey && (
            <CartSheet
              theme={appTheme}
              open={cartOpen}
              onClose={() => setCartOpen(false)}
              onBackToHome={() => {
                setCartOpen(false);
                setStoreTab('home');
              }}
              onOpenContact={() => {
                setCartOpen(false);
                navigateWithHistory('contact');
              }}
              user={user}
              userLocation={userLocation}
              journey={journey}
              storeSettings={storeSettings}
              anvtCutoff={anvtCutoff}
              activeTrainOrdersCount={
                orders.filter(
                  (o) =>
                    o.train_number === journey.trainNumber &&
                    !['delivered', 'completed', 'cancelled'].includes(String(o.status).toLowerCase())
                ).length
              }
              products={products}
              cart={cart}
              onAddProduct={handleAddToCart}
              onAdd={handleAddById}
              onRemove={handleRemoveFromCart}
              onRequestPnrVerify={() => setPnrModalOpen(true)}
              onSavePhone={async (digits) => {
                if (!user) return { ok: false, error: 'Not signed in' };
                const res = await saveUserProfilePhone(user, digits);
                if (res.ok) {
                  setUser((prev) => (prev ? { ...prev, phone: res.phone } : prev));
                  if (!shouldUseDirectSupabase()) {
                    apiFetch('/api/app/profile', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ phone: res.phone }),
                    }).catch(() => {});
                  }
                }
                return res;
              }}
              onUpdateSeat={(coach, seat) =>
                setJourney((prev) => {
                  if (!prev) return prev;
                  const upd = { ...prev, coach, seatNumber: seat };
                  if (upd.sourceType === 'pnr') persistJourney(user?.id, upd);
                  void updateUserProfileFields(user.id, user.email, { last_coach: coach, last_seat: seat });
                  trackUserEvent({
                    user,
                    eventType: 'seat_updated',
                    eventLabel: `${coach} • ${seat}`,
                    journey: upd,
                    location: userLocation,
                  });
                  return upd;
                })
              }
              onOrderSuccess={(ord) => {
                setOrders((prev) => [ord, ...prev]);
                setCart({});
                setStoreTab('orders');
              }}
              onOrderUpdated={handleOrderUpdated}
              onStoreClosedDuringCheckout={() => {
                fetchStoreStatus(true);
              }}
              onRefreshStoreStatus={() => fetchStoreStatus(true)}
            />
          )}

          {user && (
            <PnrQuickSheet
              open={pnrModalOpen}
              theme={appTheme}
              user={user}
              storeOpen={storeSettings.is_open}
              currentJourney={journey}
              onClose={() => setPnrModalOpen(false)}
              onTrackEvent={(eventType, label, meta) =>
                trackUserEvent({
                  user,
                  eventType,
                  eventLabel: label,
                  metadata: meta,
                  journey,
                  location: userLocation,
                })
              }
              onPnrVerified={(verifiedJ) => {
                lastJourneyResolvedAtRef.current = Date.now();
                setJourney(verifiedJ);
                persistJourney(user.id, verifiedJ);
                fetchStoreStatus(true);
                void updateUserProfileFields(user.id, user.email, {
                  last_pnr: verifiedJ.pnr || null,
                  last_train_no: verifiedJ.trainNumber || null,
                  last_train_name: verifiedJ.trainName || null,
                  last_coach: verifiedJ.coach || null,
                  last_seat: verifiedJ.seatNumber || null,
                });
                if (!shouldUseDirectSupabase()) {
                  apiFetch('/api/app/profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      last_pnr: verifiedJ.pnr || null,
                      last_train_no: verifiedJ.trainNumber || null,
                      last_train_name: verifiedJ.trainName || null,
                      last_coach: verifiedJ.coach || null,
                      last_seat: verifiedJ.seatNumber || null,
                    }),
                  }).catch(() => {});
                }
                trackUserEvent({
                  user,
                  eventType: 'pnr_verified',
                  eventLabel: `${verifiedJ.pnr} • #${verifiedJ.trainNumber}`,
                  journey: verifiedJ,
                  location: userLocation,
                });
                showToastPopup(
                  `PNR ${verifiedJ.pnr} Verified`,
                  `#${verifiedJ.trainNumber} • Coach ${verifiedJ.coach}, Seat ${verifiedJ.seatNumber} confirmed!`
                );
              }}
              onViewLiveStatus={(verifiedJ) => {
                setLiveStatusJourney(verifiedJ);
                navigateToLiveStatus('store_home');
              }}
            />
          )}

          {user && (
            <CheckTrainSheet
              open={checkTrainOpen}
              theme={appTheme}
              user={user}
              verifiedJourney={journey?.sourceType === 'pnr' ? journey : null}
              initialMode={checkTrainMode}
              onClose={() => setCheckTrainOpen(false)}
              onTrackEvent={(eventType, label, meta) =>
                trackUserEvent({
                  user,
                  eventType,
                  eventLabel: label,
                  metadata: meta,
                  journey,
                  location: userLocation,
                })
              }
              onTrainResolved={(liveJ) => {
                setLiveStatusJourney(liveJ);
                navigateToLiveStatus('store_home');
              }}
            />
          )}

          {user && (
            <ProductDetailSheet
              product={selectedProduct}
              quantity={selectedProduct ? cart[selectedProduct.id]?.quantity || 0 : 0}
              theme={appTheme}
              storeOpen={storeSettings.is_open}
              isOrderingClosed={anvtCutoff.isOrderingClosed}
              onClose={() => setSelectedProduct(null)}
              onAdd={handleAddToCart}
              onRemove={handleRemoveFromCart}
            />
          )}

          {user && (
            <AccountSheet
              open={accountOpen}
              initialSubView={accountInitialTab}
              onClose={() => {
                setAccountOpen(false);
                setAccountInitialTab('main');
              }}
              theme={appTheme}
              allowThemeToggle={true}
              onToggleTheme={handleToggleTheme}
              user={user}
              journey={journey}
              orders={orders}
              ordersCount={orders.length}
              publicConfig={publicConfig}
              onSaveProfile={handleSaveProfile}
              onTrackOrder={(ord) => {
                setAccountOpen(false);
                setExternalTrackingOrder(ord);
                setScreen('store_home');
              }}
              onViewOrders={() => {
                setStoreTab('orders');
                setScreen('store_home');
              }}
              onViewLiveStatus={() => {
                if (journey && journey.sourceType === 'pnr') navigateToLiveStatus(screen);
                else setCheckTrainOpen(true);
              }}
              onSwitchTrain={() => {
                if (DEFER_PNR_TO_CHECKOUT) {
                  setPnrModalOpen(true);
                } else {
                  persistJourney(user?.id, null);
                  setScreen('pnr_entry');
                }
              }}
              onOpenContact={() => navigateWithHistory('contact')}
              onSignOut={handleSignOut}
            />
          )}
        </div>
      </div>
    </AppErrorBoundary>
  );
}

export default RailQuickApp;
