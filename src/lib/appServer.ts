import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  configure,
  checkPNRStatus,
  getTrainInfo,
  trackTrain,
  trackTrainV2,
  trainsByName,
  trainByNumber,
  liveAtStation,
} from 'railkit';
import { getRuntimeEnv, setWorkerRuntimeEnv } from '@/lib/runtimeEnv';
import { railkitRestGetWithStatus } from '@/lib/railkitClient';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '@/lib/appCatalogFallback';
import {
  fetchUserProfileRow,
  isValidUuid,
  markCartSessionCheckedOut,
  recordUserActivityEvent,
  syncCustomerCartSession,
  upsertUserProfileRow,
  type AuthUserContext,
} from '@/lib/appTracking';

const DEFAULT_APP_SUPABASE_URL = 'https://iywgzqgxgqjruaiojhnd.supabase.co';
const DEFAULT_APP_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_IsbxXOl9mCehGfR2LvKdEA_oEm-Cvfh';

function getAppSupabaseUrl(): string {
  return (
    getRuntimeEnv('NEXT_PUBLIC_APP_SUPABASE_URL') ||
    getRuntimeEnv('APP_SUPABASE_URL') ||
    DEFAULT_APP_SUPABASE_URL
  );
}

let cachedAdmin: { key: string; client: SupabaseClient } | null = null;
let cachedPublic: { key: string; client: SupabaseClient } | null = null;

function getAppSupabaseAdmin(): SupabaseClient | null {
  const secretKey = (
    getRuntimeEnv('APP_SUPABASE_SECRET_KEY') ||
    getRuntimeEnv('APP_SUPABASE_SERVICE_ROLE_KEY') ||
    getRuntimeEnv('SUPABASE_SECRET_KEY') ||
    ''
  ).trim();
  if (!secretKey) return null;
  if (cachedAdmin?.key === secretKey) return cachedAdmin.client;
  const client = createClient(getAppSupabaseUrl(), secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  cachedAdmin = { key: secretKey, client };
  return client;
}

function getAppSupabasePublic(): SupabaseClient {
  const key = (
    getRuntimeEnv('NEXT_PUBLIC_APP_SUPABASE_ANON_KEY') || DEFAULT_APP_SUPABASE_PUBLISHABLE_KEY
  ).trim();
  if (cachedPublic?.key === key) return cachedPublic.client;
  const client = createClient(getAppSupabaseUrl(), key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  cachedPublic = { key: secretKeyOrKey(key), client };
  return client;
}

function secretKeyOrKey(val: string) {
  return val;
}

function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('timeout')), ms);
    Promise.resolve(promise).then(
      (val) => {
        clearTimeout(id);
        resolve(val);
      },
      (err) => {
        clearTimeout(id);
        reject(err);
      }
    );
  });
}

function isTransientNetworkError(msg?: string): boolean {
  const s = String(msg || '').toLowerCase();
  return (
    s.includes('fetch failed') ||
    s.includes('timeout') ||
    s.includes('circuit open') ||
    s.includes('econn') ||
    s.includes('enotfound') ||
    s.includes('etimedout') ||
    s.includes('socket') ||
    s.includes('network')
  );
}

function validateIndianMobileServer(raw?: string | null): {
  ok: boolean;
  digits: string;
  normalized: string;
  error?: string;
} {
  const digitsRaw = String(raw || '').replace(/\D/g, '');
  const digits =
    digitsRaw.length === 12 && digitsRaw.startsWith('91')
      ? digitsRaw.slice(2)
      : digitsRaw.slice(0, 10);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      ok: false,
      digits,
      normalized: '',
      error: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    };
  }
  return { ok: true, digits, normalized: `+91 ${digits}` };
}

type AppAuthUser = AuthUserContext;

/** Verifies the customer's Supabase access token (Authorization: Bearer ...). */
async function resolveAppUser(request: Request): Promise<AppAuthUser | null> {
  const header = request.headers.get('authorization') || '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  if (token && token.length >= 20) {
    const client = getAppSupabaseAdmin() || getAppSupabasePublic();
    try {
      const { data, error } = await client.auth.getUser(token);
      if (!error && data?.user) {
        const meta = (data.user.user_metadata || {}) as Record<string, any>;
        return {
          id: data.user.id,
          email: data.user.email || '',
          fullName: meta.display_name || meta.full_name || meta.name || undefined,
        };
      }
    } catch {}
  }

  if (process.env.NODE_ENV !== 'production' && request.headers.get('x-dev-preview') === '1') {
    return {
      id: 'preview-user',
      email: 'preview@railquick.in',
      fullName: 'Kartik (ANVT Preview)',
      isPreview: true,
    };
  }

  return null;
}

async function readStoreSettings(): Promise<{ row: any | null; ok: boolean }> {
  const client = getAppSupabaseAdmin() || getAppSupabasePublic();
  try {
    const { data, error } = await withTimeout(
      client.from('store_settings').select('*').eq('station_code', 'ANVT').maybeSingle(),
      2800
    );
    if (error) return { row: null, ok: false };
    return { row: data || null, ok: true };
  } catch {
    return { row: null, ok: false };
  }
}

let cachedRailkitKey = '';
let lastKeyCheck = 0;

function isValidRailkitKey(val?: string | null): boolean {
  const s = String(val || '').trim();
  return /^irctc_[a-zA-Z0-9_-]{12,}$/.test(s);
}

export async function ensureAppRailkitKey(force = false): Promise<string> {
  const envKey = getRuntimeEnv('RAILKIT_API_KEY') || getRuntimeEnv('IRCTC_DEV_API_KEY');
  const now = Date.now();
  if (!force && now - lastKeyCheck < 30000 && isValidRailkitKey(cachedRailkitKey)) {
    configure(cachedRailkitKey);
    return cachedRailkitKey;
  }
  lastKeyCheck = now;

  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      const { data, error } = await withTimeout(
        supabaseAdmin.from('app_config').select('value').eq('key', 'railkit_api_key').maybeSingle(),
        2200
      );
      if (!error && isValidRailkitKey((data as any)?.value)) {
        cachedRailkitKey = String((data as any).value).trim();
      }
    } catch {}
  }

  if (!isValidRailkitKey(cachedRailkitKey)) {
    try {
      const { data } = await withTimeout(
        getAppSupabasePublic().rpc('get_railkit_config'),
        2200
      );
      if (data && typeof data === 'object' && isValidRailkitKey((data as any).key)) {
        cachedRailkitKey = String((data as any).key).trim();
      }
    } catch {}
  }

  if (!isValidRailkitKey(cachedRailkitKey) && envKey) {
    cachedRailkitKey = envKey.trim();
  }
  if (cachedRailkitKey) {
    setWorkerRuntimeEnv({ RAILKIT_API_KEY: cachedRailkitKey });
    configure(cachedRailkitKey);
  }
  return cachedRailkitKey;
}

const ANVT_VENDORS = {
  mart: {
    vendor_id: 'vendor-anvt-mart',
    vendor_name: 'ANVT Platform Mart (Snacks & Water)',
    vendor_zone: 'Platform 1 Concourse',
  },
  pharma: {
    vendor_id: 'vendor-anvt-pharma',
    vendor_name: 'ANVT Care Pharmacy (OTC & ORS)',
    vendor_zone: 'Main Concierge Counter',
  },
  tech: {
    vendor_id: 'vendor-anvt-tech',
    vendor_name: 'ANVT Travel Tech Desk',
    vendor_zone: 'Platform 2 Kiosk',
  },
};

function inferCategoryAndVendor(name: string, categoryId?: string) {
  const n = name.toLowerCase();
  const c = (categoryId || '').toLowerCase();

  if (
    c.includes('med') ||
    /dolo|paracetamol|calpol|crocin|ors|electral|saridon|disprin|strepsil|eno|digene|vicks|band-aid|nasoclear|tablet|syrup/.test(n)
  ) {
    return { inferredCategory: 'OTC Medicines & ORS', vendor: ANVT_VENDORS.pharma };
  }
  if (
    c.includes('elec') ||
    /cable|usb|type-c|power bank|powerbank|earphone|earbuds|tws|charger|adapter|lightning|iphone|lock/.test(n)
  ) {
    return { inferredCategory: 'Travel Tech', vendor: ANVT_VENDORS.tech };
  }
  if (
    c.includes('water') ||
    c.includes('drink') ||
    /bisleri|water|red bull|coke|sprite|thums|aamras|juice|tropicana|amul|lassi|jaljeera|milk|soda/.test(n)
  ) {
    return { inferredCategory: 'Water & Hydration', vendor: ANVT_VENDORS.mart };
  }
  if (
    c.includes('sleep') ||
    c.includes('comfort') ||
    /pillow|eye mask|earplug|odomos|repellent|lock|padlock|bedsheet|liner/.test(n)
  ) {
    return { inferredCategory: 'Sleep & Berth Comfort', vendor: ANVT_VENDORS.mart };
  }
  if (
    c.includes('hygiene') ||
    c.includes('baby') ||
    /napkin|tissue|wipe|sanitizer|dettol|savlon|colgate|dental|whisper|pad|pampers|diaper|toilet/.test(n)
  ) {
    return { inferredCategory: 'Hygiene & Napkins', vendor: ANVT_VENDORS.mart };
  }
  if (
    c.includes('sweet') ||
    c.includes('treat') ||
    /dairy milk|perk|chocolate|soan papdi|biscuit|bourbon|cookie/.test(n)
  ) {
    return { inferredCategory: 'Chocolates & Treats', vendor: ANVT_VENDORS.mart };
  }
  return { inferredCategory: 'Snacks & Biscuits', vendor: ANVT_VENDORS.mart };
}

function buildOrderGroupingAndSplits(
  rawItems: any[],
  catalogProducts: any[],
  pricingOverrides?: {
    minFreeDelivery?: number | null;
    deliveryFee?: number | null;
    discountedDeliveryFee?: number | null;
    handlingFee?: number | null;
    customDeliveryFee?: number | null;
  }
) {
  const catalogById = new Map(catalogProducts.map((p) => [String(p.id), p]));
  const enrichedItems: any[] = [];
  const unavailable: string[] = [];
  const catMap = new Map<string, { category: string; item_count: number; subtotal: number; items: any[] }>();
  const vendorMap = new Map<
    string,
    {
      vendor_id: string;
      vendor_name: string;
      vendor_zone: string;
      inferred_categories: Set<string>;
      items: any[];
      subtotal: number;
      status: string;
      confirmed_at: string | null;
    }
  >();

  let itemTotal = 0;

  for (const raw of rawItems) {
    const id = String(raw?.id || '').trim();
    const product = catalogById.get(id);
    if (!product || product.in_stock === false) {
      unavailable.push(String(raw?.name || id || 'item'));
      continue;
    }
    const qty = Math.max(1, Math.min(25, Math.floor(Number(raw?.quantity) || 1)));
    const unitPrice = Number(product.price) || 0;
    const name = String(product.name || raw?.name || 'Item');
    const categoryId = String(product.category_id || raw?.category_id || '');
    const { inferredCategory, vendor } = inferCategoryAndVendor(name, categoryId);

    const lineSubtotal = unitPrice * qty;
    itemTotal += lineSubtotal;

    const line = {
      id,
      name,
      unit: String(product.unit || raw?.unit || '1 unit'),
      price: unitPrice,
      quantity: qty,
      image_url: String(product.image_url || raw?.image_url || '/products/bisleri-1l.png'),
      category_id: categoryId,
      inferred_category: inferredCategory,
      vendor_id: vendor.vendor_id,
      vendor_name: vendor.vendor_name,
      preferences: Array.isArray(raw?.preferences) ? raw.preferences.slice(0, 8).map(String) : [],
      note: raw?.note ? String(raw.note).slice(0, 200) : undefined,
    };
    enrichedItems.push(line);

    const cGroup = catMap.get(inferredCategory) || {
      category: inferredCategory,
      item_count: 0,
      subtotal: 0,
      items: [],
    };
    cGroup.item_count += qty;
    cGroup.subtotal += lineSubtotal;
    cGroup.items.push(line);
    catMap.set(inferredCategory, cGroup);

    const vGroup = vendorMap.get(vendor.vendor_id) || {
      vendor_id: vendor.vendor_id,
      vendor_name: vendor.vendor_name,
      vendor_zone: vendor.vendor_zone,
      inferred_categories: new Set<string>(),
      items: [],
      subtotal: 0,
      status: 'pending_vendor',
      confirmed_at: null,
    };
    vGroup.inferred_categories.add(inferredCategory);
    vGroup.items.push(line);
    vGroup.subtotal += lineSubtotal;
    vendorMap.set(vendor.vendor_id, vGroup);
  }

  const movThreshold =
    typeof pricingOverrides?.minFreeDelivery === 'number' && pricingOverrides.minFreeDelivery >= 0
      ? pricingOverrides.minFreeDelivery
      : 149;
  const stdDelivery =
    typeof pricingOverrides?.deliveryFee === 'number' && pricingOverrides.deliveryFee >= 0
      ? pricingOverrides.deliveryFee
      : 20;
  const discDelivery =
    typeof pricingOverrides?.discountedDeliveryFee === 'number' && pricingOverrides.discountedDeliveryFee >= 0
      ? pricingOverrides.discountedDeliveryFee
      : 5;
  const handlingFee =
    typeof pricingOverrides?.handlingFee === 'number' && pricingOverrides.handlingFee >= 0
      ? pricingOverrides.handlingFee
      : 5;

  const gstAmount = Math.round(itemTotal * 0.05);
  let deliveryFee = itemTotal >= movThreshold ? discDelivery : stdDelivery;
  if (
    typeof pricingOverrides?.customDeliveryFee === 'number' &&
    pricingOverrides.customDeliveryFee >= 0
  ) {
    deliveryFee = pricingOverrides.customDeliveryFee;
  }
  const grandTotal = itemTotal + gstAmount + handlingFee + deliveryFee;

  const categorizedItems = Array.from(catMap.values());
  const vendorAssignments = Array.from(vendorMap.values()).map((v) => ({
    ...v,
    inferred_categories: Array.from(v.inferred_categories),
  }));

  return {
    unavailable,
    enrichedItems,
    categorizedItems,
    vendorAssignments,
    itemTotal,
    gstAmount,
    handlingFee,
    deliveryFee,
    grandTotal,
  };
}

function toDDMMYYYY(dateInput?: string): string {
  if (!dateInput) {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000);
    const dd = String(ist.getUTCDate()).padStart(2, '0');
    const mm = String(ist.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = ist.getUTCFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }
  if (/^\d{2}-\d{2}-\d{4}$/.test(dateInput.trim())) return dateInput.trim();
  const parsed = new Date(dateInput);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }
  return toDDMMYYYY();
}

function offsetDDMMYYYY(baseDDMMYYYY: string, deltaDays: number): string {
  const [dd, mm, yyyy] = baseDDMMYYYY.split('-').map(Number);
  const dt = new Date(Date.UTC(yyyy, mm - 1, dd));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return `${String(dt.getUTCDate()).padStart(2, '0')}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${dt.getUTCFullYear()}`;
}

const liveTrainServerCache = new Map<string, { ts: number; payload: any }>();
const LIVE_SERVER_CACHE_MS = 45 * 1000;
const storeStatusCache: { ts: number; data: any } = { ts: 0, data: null };
const STORE_STATUS_CACHE_TTL_MS = 2_000;
const catalogCache: { ts: number; data: any } = { ts: 0, data: null };
const CATALOG_CACHE_TTL_MS = 30_000;
const orderIdempotencyCache = new Map<string, { ts: number; order: any }>();
const ORDER_IDEM_TTL_MS = 10 * 60_000;
const memoryOrders = new Map<string, any>();

async function trackTrainSmart(trainNo: string, requestedDate: string, allowAutoPrevDays = true) {
  if (!allowAutoPrevDays) {
    try {
      const v1 = await withTimeout(trackTrain(trainNo, requestedDate), 8000);
      if (v1?.success && v1?.data) return { data: v1.data, usedDate: requestedDate };
    } catch {}
    try {
      const v2 = await withTimeout(trackTrainV2(trainNo, requestedDate), 8000);
      if (v2?.success && v2?.data) return { data: v2.data, usedDate: requestedDate };
    } catch {}
    return { data: null, usedDate: requestedDate };
  }

  const prevDate = offsetDDMMYYYY(requestedDate, -1);
  const [todayRes, yestRes] = await Promise.allSettled([
    withTimeout(trackTrain(trainNo, requestedDate), 8000),
    withTimeout(trackTrain(trainNo, prevDate), 8000),
  ]);
  const todayData = todayRes.status === 'fulfilled' && todayRes.value?.success ? todayRes.value.data : null;
  const yestData = yestRes.status === 'fulfilled' && yestRes.value?.success ? yestRes.value.data : null;

  const isRunning = (d: any) =>
    Boolean(d && (d.progress?.journeyStatus === 'running' || d.currentStationCode));
  const todayStarted = isRunning(todayData) && todayData?.progress?.journeyStatus !== 'not_started';
  const yestRunning = yestData?.progress?.journeyStatus === 'running';

  if (yestData && (yestRunning || (!todayStarted && isRunning(yestData)))) {
    return { data: yestData, usedDate: prevDate };
  }
  if (todayData) {
    if (
      (!Array.isArray(todayData.coachPosition) || todayData.coachPosition.length === 0) &&
      Array.isArray(yestData?.coachPosition) &&
      yestData.coachPosition.length > 0
    ) {
      todayData.coachPosition = yestData.coachPosition;
    }
    return { data: todayData, usedDate: requestedDate };
  }
  if (yestData) {
    return { data: yestData, usedDate: prevDate };
  }

  try {
    const v2 = await withTimeout(trackTrainV2(trainNo, requestedDate), 8000);
    if (v2?.success && v2?.data) {
      return { data: v2.data, usedDate: requestedDate };
    }
  } catch {}

  return { data: null, usedDate: requestedDate };
}

function extractRouteStations(trainInfoData: any): Array<{
  stnCode: string;
  stnName: string;
  arrival: string;
  departure: string;
  halt: string;
  day: string;
  platform?: string | number;
}> {
  const route = trainInfoData?.route || trainInfoData?.stations || [];
  if (!Array.isArray(route)) return [];
  return route.map((s: any) => ({
    stnCode: String(s.stnCode || s.stationCode || s.code || '').toUpperCase(),
    stnName: String(s.stnName || s.stationName || s.name || ''),
    arrival: String(s.arrival || '--'),
    departure: String(s.departure || '--'),
    halt: String(s.halt || `${s.haltMinutes ?? 0} min`),
    day: String(s.day || '1'),
    platform: s.platform,
  }));
}

function evaluateAnvtServiceability(params: {
  routeStations: Array<{ stnCode: string; stnName: string; arrival: string; departure: string; halt: string }>;
  liveTimeline?: any[];
  boardingCode?: string;
  destinationCode?: string;
}) {
  const { routeStations, liveTimeline, boardingCode, destinationCode } = params;

  const isAnvt = (code?: string, name?: string) => {
    const c = (code || '').trim().toUpperCase();
    const n = (name || '').trim().toUpperCase();
    return c === 'ANVT' || n.includes('ANAND VIHAR TERMINAL') || n.includes('ANAND VIHAR TRM');
  };

  let anvtInRoute = false;
  let anvtStopDetails: { stnCode: string; stnName: string; arrival: string; departure: string; halt: string } | null = null;
  let anvtStatus: 'upcoming' | 'current' | 'passed' | 'scheduled' = 'scheduled';

  if (Array.isArray(liveTimeline) && liveTimeline.length > 0) {
    const liveIdx = liveTimeline.findIndex(
      (pt) => pt.type !== 'intermediate' && isAnvt(pt.stationCode || pt.stnCode, pt.stationName || pt.stnName)
    );
    if (liveIdx !== -1) {
      anvtInRoute = true;
      const pt = liveTimeline[liveIdx];
      const st = String(pt.status || '').toLowerCase();
      if (st === 'passed') anvtStatus = 'passed';
      else if (st === 'current') anvtStatus = 'current';
      else anvtStatus = 'upcoming';

      anvtStopDetails = {
        stnCode: 'ANVT',
        stnName: pt.stationName || 'ANAND VIHAR TERMINAL',
        arrival: pt.arrival?.actual || pt.arrival?.scheduled || '--',
        departure: pt.departure?.actual || pt.departure?.scheduled || '--',
        halt: pt.halt || 'Halt',
      };
    }
  }

  const routeIdx = routeStations.findIndex((s) => isAnvt(s.stnCode, s.stnName));
  if (routeIdx !== -1) {
    anvtInRoute = true;
    if (!anvtStopDetails) {
      anvtStopDetails = routeStations[routeIdx];
    }
    if (boardingCode && destinationCode) {
      const bIdx = routeStations.findIndex((s) => s.stnCode === boardingCode.toUpperCase());
      const dIdx = routeStations.findIndex((s) => s.stnCode === destinationCode.toUpperCase());
      if (bIdx !== -1 && dIdx !== -1) {
        if (routeIdx < bIdx || routeIdx > dIdx) {
          return {
            isAnvtOnRoute: true,
            isArrivingAtAnvt: false,
            reason: `Your journey segment (${boardingCode} -> ${destinationCode}) does not stop at our currently active station.`,
            anvtStopDetails,
            anvtStatus,
          };
        }
      }
    }
  }

  if (!anvtInRoute) {
    return {
      isAnvtOnRoute: false,
      isArrivingAtAnvt: false,
      reason: 'This train is not on our active station route yet.',
      anvtStopDetails: null,
      anvtStatus: 'scheduled' as const,
    };
  }

  if (anvtStatus === 'passed') {
    return {
      isAnvtOnRoute: true,
      isArrivingAtAnvt: false,
      reason: 'Train has already departed from the active delivery station.',
      anvtStopDetails,
      anvtStatus,
    };
  }

  return {
    isAnvtOnRoute: true,
    isArrivingAtAnvt: true,
    reason:
      anvtStatus === 'current'
        ? 'Train is currently at Anand Vihar Terminal (ANVT).'
        : 'Train is scheduled to arrive at Anand Vihar Terminal (ANVT).',
    anvtStopDetails,
    anvtStatus,
  };
}

function jsonNoStore(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export async function handleAppHealth(): Promise<Response> {
  const supabaseAdmin = getAppSupabaseAdmin();
  const [{ row: storeRow }, key] = await Promise.all([
    readStoreSettings(),
    ensureAppRailkitKey(),
  ]);
  return jsonNoStore({
    ok: true,
    supabaseConnected: Boolean(supabaseAdmin),
    storeStatusSource: storeRow ? 'supabase' : 'unavailable',
    storeOpen: storeRow ? Boolean(storeRow.is_open) : false,
    railkitConfigured: Boolean(key),
    railkitKeyPrefix: key ? `${key.slice(0, 10)}...` : null,
  });
}

export async function handleAppStoreStatus(request?: Request): Promise<Response> {
  const forceFresh = request ? new URL(request.url).searchParams.get('fresh') === '1' : false;
  if (!forceFresh && storeStatusCache.data && Date.now() - storeStatusCache.ts < STORE_STATUS_CACHE_TTL_MS) {
    return jsonNoStore(storeStatusCache.data);
  }

  const fallbackStore = {
    station_code: 'ANVT',
    station_name: 'Anand Vihar Terminal',
    is_open: true,
    closed_message: 'Due to high demand',
    open_hours: '06:00 AM - 11:30 PM',
    min_free_delivery: 149,
    delivery_fee: 20,
    discounted_delivery_fee: 5,
    handling_fee: 5,
  };
  const fallbackPublicConfig = {
    instagram_url: 'https://www.instagram.com/railquick/',
    support_email: 'support@railquick.in',
    support_phone: '+91 8882779769',
  };

  const { row: rawStore, ok: storeOk } = await readStoreSettings();
  const rawClosedMsg = String(rawStore?.closed_message || '').trim();
  const compactClosedMsg =
    !rawClosedMsg || /temporarily paused|reopens shortly|store is currently closed|the store was closed/i.test(rawClosedMsg)
      ? 'Due to high demand'
      : rawClosedMsg;

  // Fail CLOSED if the database could not be reached so nobody places paid/live orders blindly.
  const store = rawStore
    ? {
        ...fallbackStore,
        ...rawStore,
        closed_message: compactClosedMsg,
        min_free_delivery: rawStore.min_free_delivery ?? 149,
        delivery_fee: rawStore.delivery_fee ?? 20,
        discounted_delivery_fee: rawStore.discounted_delivery_fee ?? 5,
        handling_fee: rawStore.handling_fee ?? 5,
      }
    : {
        ...fallbackStore,
        is_open: storeOk ? fallbackStore.is_open : false,
        closed_message: storeOk ? fallbackStore.closed_message : 'Ordering is paused for a moment. Please try again shortly.',
      };

  const configMap = { ...fallbackPublicConfig };
  const supabaseClient = getAppSupabaseAdmin() || getAppSupabasePublic();
  try {
    const cfgRes = await withTimeout(
      supabaseClient
        .from('app_config')
        .select('key,value')
        .in('key', ['instagram_url', 'support_email', 'support_phone']),
      2200
    );
    if (Array.isArray(cfgRes.data)) {
      for (const row of cfgRes.data) {
        if (row.key in configMap && row.value) {
          (configMap as any)[row.key] = row.value;
        }
      }
    }
  } catch {}

  const payload = { store, config: configMap, source: rawStore ? 'supabase' : 'fallback' };
  storeStatusCache.ts = Date.now();
  storeStatusCache.data = payload;
  return jsonNoStore(payload);
}

export async function handleAppLocationReverse(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get('lat'));
  const lng = Number(url.searchParams.get('lng'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return jsonNoStore({ success: false, error: 'Valid lat & lng coordinates required.' }, 400);
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`,
      {
        signal: controller.signal,
        headers: {
          'User-Agent': 'RailQuickWeb/1.0 (https://railquick.in)',
          'Accept-Language': 'en-IN,en;q=0.9',
        },
      }
    );
    clearTimeout(timer);
    if (nomRes.ok) {
      const json: any = await nomRes.json();
      const addr = json?.address || {};
      const area =
        addr.neighbourhood ||
        addr.suburb ||
        addr.quarter ||
        addr.residential ||
        addr.city_district ||
        addr.town ||
        addr.village ||
        addr.road;
      const city = addr.city || addr.town || addr.state_district || addr.state;
      if (area && city && String(area).toLowerCase() !== String(city).toLowerCase()) {
        return jsonNoStore({ success: true, label: `${area}, ${city}`, city: String(city), provider: 'nominatim' });
      }
      if (area || city) {
        return jsonNoStore({ success: true, label: String(area || city), city: String(city || area), provider: 'nominatim' });
      }
    }
  } catch {}

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=en`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (bdcRes.ok) {
      const d: any = await bdcRes.json();
      const area = d?.locality;
      const city = d?.city || d?.principalSubdivision;
      if (area && city && String(area).toLowerCase() !== String(city).toLowerCase()) {
        return jsonNoStore({ success: true, label: `${area}, ${city}`, city: String(city), provider: 'bigdatacloud' });
      }
      if (city || area) {
        return jsonNoStore({ success: true, label: String(city || area), city: String(city || area), provider: 'bigdatacloud' });
      }
    }
  } catch {}

  return jsonNoStore({
    success: true,
    label: `GPS ${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E`,
    provider: 'coords',
  });
}

export async function handleAppLocationIp(request: Request): Promise<Response> {
  // 1. Cloudflare Workers automatically attaches edge geo coordinates & city on `request.cf`
  const cfGeo = (request as any).cf as
    | { city?: string; region?: string; latitude?: string | number; longitude?: string | number }
    | undefined;
  const cfLat = Number(cfGeo?.latitude);
  const cfLng = Number(cfGeo?.longitude);
  const cfCity = String(cfGeo?.city || request.headers.get('cf-ipcity') || '').trim();
  const cfRegion = String(cfGeo?.region || request.headers.get('cf-region') || '').trim();

  if (Number.isFinite(cfLat) && Number.isFinite(cfLng) && Math.abs(cfLat) <= 90 && Math.abs(cfLng) <= 180) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(cfLat)}&lon=${encodeURIComponent(cfLng)}&zoom=16&addressdetails=1`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'RailQuickWeb/1.0 (https://railquick.in)',
            'Accept-Language': 'en-IN,en;q=0.9',
          },
        }
      );
      clearTimeout(timer);
      if (nomRes.ok) {
        const j: any = await nomRes.json();
        const addr = j?.address || {};
        const area =
          addr.neighbourhood ||
          addr.suburb ||
          addr.city_district ||
          addr.town ||
          addr.village ||
          cfCity;
        const city = addr.city || addr.town || addr.state_district || cfCity || cfRegion;
        if (area && city && String(area).toLowerCase() !== String(city).toLowerCase()) {
          return jsonNoStore({
            success: true,
            label: `${area}, ${city}`,
            city: String(city),
            lat: cfLat,
            lng: cfLng,
            provider: 'cloudflare-nominatim',
          });
        }
      }
    } catch {}
  }

  if (cfCity || cfRegion) {
    const label =
      cfCity && cfRegion && cfCity.toLowerCase() !== cfRegion.toLowerCase()
        ? `${cfCity}, ${cfRegion}`
        : cfCity || cfRegion;
    return jsonNoStore({
      success: true,
      label,
      city: cfCity || cfRegion,
      lat: Number.isFinite(cfLat) ? cfLat : undefined,
      lng: Number.isFinite(cfLng) ? cfLng : undefined,
      provider: 'cloudflare-cf',
    });
  }

  const cfIp = request.headers.get('cf-connecting-ip') || '';
  const fwd = String(request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  const rawIp = cfIp || fwd || '';
  const isPrivate =
    !rawIp ||
    rawIp === '127.0.0.1' ||
    rawIp === '::1' ||
    rawIp.startsWith('10.') ||
    rawIp.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(rawIp);

  const providers = [
    isPrivate ? 'https://ipwho.is/' : `https://ipwho.is/${encodeURIComponent(rawIp)}`,
    isPrivate ? 'https://ipapi.co/json/' : `https://ipapi.co/${encodeURIComponent(rawIp)}/json/`,
  ];

  for (const endpoint of providers) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const ipRes = await fetch(endpoint, {
        signal: controller.signal,
        headers: { 'User-Agent': 'RailQuickWeb/1.0 (https://railquick.in)' },
      });
      clearTimeout(timer);
      if (ipRes.ok) {
        const d: any = await ipRes.json();
        if (d?.success !== false && !d?.error && (d?.city || d?.region)) {
          const city = String(d.city || d.region || '').trim();
          const region = String(d.region || '').trim();
          const label = city && region && city.toLowerCase() !== region.toLowerCase() ? `${city}, ${region}` : city || region;
          return jsonNoStore({
            success: true,
            label,
            city: city || region,
            lat: typeof d.latitude === 'number' ? d.latitude : undefined,
            lng: typeof d.longitude === 'number' ? d.longitude : undefined,
            provider: endpoint.includes('ipwho') ? 'ipwho' : 'ipapi',
          });
        }
      }
    } catch {}
  }

  return jsonNoStore({ success: false, label: 'Current Location', city: '' });
}

export async function handleAppCatalog(request?: Request): Promise<Response> {
  const url = request ? new URL(request.url) : null;
  const fresh = url?.searchParams.get('fresh') === '1';
  const rawLimit = Number(url?.searchParams.get('limit'));
  const rawOffset = Number(url?.searchParams.get('offset'));
  const hasPagination = Number.isFinite(rawLimit) && rawLimit > 0;
  const limit = hasPagination ? Math.min(200, Math.floor(rawLimit)) : null;
  const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;

  const respond = (basePayload: any) => {
    const allProds = basePayload.products || [];
    const pagedProds = limit !== null ? allProds.slice(offset, offset + limit) : allProds;
    return jsonNoStore({
      ...basePayload,
      products: pagedProds,
      pagination: {
        total: allProds.length,
        limit: limit ?? allProds.length,
        offset,
        hasMore: limit !== null ? offset + limit < allProds.length : false,
      },
    });
  };

  if (!fresh && catalogCache.data && Date.now() - catalogCache.ts < CATALOG_CACHE_TTL_MS) {
    return respond(catalogCache.data);
  }

  const supabaseClient = getAppSupabaseAdmin() || getAppSupabasePublic();
  try {
    const [catRes, prodRes, spotRes] = await withTimeout(
      Promise.all([
        supabaseClient.from('categories').select('*').order('sort_order', { ascending: true }),
        supabaseClient.from('products').select('*').order('sort_order', { ascending: true }),
        supabaseClient.from('featured_spotlights').select('*').order('sort_order', { ascending: true }),
      ]),
      2800
    );

    const hasDbCats = !catRes.error && Array.isArray(catRes.data) && catRes.data.length > 0;
    const hasDbProds = !prodRes.error && Array.isArray(prodRes.data) && prodRes.data.length > 0;

    const categories = (hasDbCats ? catRes.data! : FALLBACK_CATEGORIES)
      .filter((c: any) => c.is_active !== false && c.mode !== 'cafe' && !String(c.id).startsWith('cafe-'))
      .sort((a: any, b: any) => Number(a.sort_order ?? 99) - Number(b.sort_order ?? 99));

    const fallbackProdById = new Map(FALLBACK_PRODUCTS.map((p) => [p.id, p]));
    const products = (hasDbProds ? prodRes.data! : FALLBACK_PRODUCTS)
      .filter((p: any) => p.in_stock !== false && p.mode !== 'cafe' && !String(p.id).startsWith('cafe-'))
      .map((p: any) => {
        const fb = fallbackProdById.get(p.id);
        return {
          ...p,
          category_id: p.category_id || fb?.category_id || 'snacks',
          image_url: p.image_url || fb?.image_url || '/products/bisleri-1l.png',
        };
      })
      .sort((a: any, b: any) => Number(a.sort_order ?? 999) - Number(b.sort_order ?? 999));

    const hasDbSpotlights = !spotRes.error && Array.isArray(spotRes.data) && spotRes.data.length > 0;
    const spotlights = hasDbSpotlights
      ? spotRes.data!.filter((s: any) => s.is_active !== false)
      : null;

    const payload = {
      categories,
      products,
      spotlights,
      source: hasDbProds ? 'supabase' : 'fallback',
    };
    catalogCache.ts = Date.now();
    catalogCache.data = payload;
    return respond(payload);
  } catch {
    const fb = catalogCache.data || {
      categories: FALLBACK_CATEGORIES,
      products: FALLBACK_PRODUCTS,
      spotlights: null,
      source: 'fallback',
    };
    return respond(fb);
  }
}

export async function handleAppPnr(request: Request, rawPnr: string): Promise<Response> {
  const pnr = String(rawPnr || '').replace(/\D/g, '');
  if (pnr.length !== 10) {
    return jsonNoStore({ success: false, error: 'Please enter a valid 10-digit PNR number.' }, 400);
  }

  try {
    await ensureAppRailkitKey();
    const restRes = await railkitRestGetWithStatus(`/api/v1/pnr/${pnr}`, 18000, false);
    let pnrData: any = restRes.ok ? restRes.json?.data || restRes.json : null;
    let pnrErr = String(restRes.json?.error || restRes.json?.message || '').trim();

    if (!pnrData && (restRes.status === 0 || restRes.status >= 500)) {
      const sdkRes = await withTimeout(checkPNRStatus(pnr), 14000).catch(() => null);
      if (sdkRes?.success && sdkRes?.data) {
        pnrData = sdkRes.data;
      } else if (sdkRes?.error) {
        pnrErr = String(sdkRes.error).trim();
      }
    }

    const trainNumber = String(
      pnrData?.train?.number || pnrData?.trainNumber || pnrData?.train_number || ''
    ).trim();

    if (!pnrData || !trainNumber) {
      const isNotFound =
        restRes.status === 400 ||
        restRes.status === 404 ||
        /flushed|not yet generated|not found|invalid/i.test(pnrErr);
      const isTimeout = /timeout|abort/i.test(pnrErr);
      return jsonNoStore(
        {
          success: false,
          error:
            pnrErr ||
            'Could not find valid PNR details. Please verify your 10-digit PNR.',
        },
        isTimeout ? 504 : isNotFound ? 404 : restRes.status || 404
      );
    }

    const trainName = String(
      pnrData?.train?.name || pnrData?.trainName || pnrData?.train_name || 'Express Train'
    ).trim();
    const dateOfJourney =
      pnrData?.journey?.dateOfJourney ||
      pnrData?.journeyDate ||
      pnrData?.date_of_journey ||
      pnrData?.doj ||
      '';
    const formattedDate = toDDMMYYYY(dateOfJourney);

    const firstPassenger = Array.isArray(pnrData.passengers) ? pnrData.passengers[0] : null;
    const coach =
      firstPassenger?.current?.coach ||
      firstPassenger?.booking?.coach ||
      firstPassenger?.coach ||
      pnrData?.journey?.class ||
      'Coach';
    const berthNo =
      firstPassenger?.current?.berthNo ||
      firstPassenger?.booking?.berthNo ||
      firstPassenger?.berth_number ||
      '';
    const berthCode =
      firstPassenger?.current?.berthCode ||
      firstPassenger?.booking?.berthCode ||
      firstPassenger?.berth_type ||
      '';
    const seatDisplay = berthNo ? `${berthNo}${berthCode ? ` (${berthCode})` : ''}` : 'Confirmed';

    let routeStations: ReturnType<typeof extractRouteStations> = [];
    let liveTimeline: any[] = [];
    let liveData: any = null;

    if (trainNumber) {
      const [infoRes, liveRes] = await Promise.allSettled([
        withTimeout(getTrainInfo(trainNumber), 8000),
        trackTrainSmart(trainNumber, formattedDate, true),
      ]);

      if (infoRes.status === 'fulfilled' && infoRes.value?.success && infoRes.value?.data) {
        routeStations = extractRouteStations(infoRes.value.data);
      }
      if (liveRes.status === 'fulfilled' && liveRes.value?.data) {
        liveData = liveRes.value.data;
        liveTimeline = Array.isArray(liveData.timeline) ? liveData.timeline : [];
      }
    }

    const serviceability = evaluateAnvtServiceability({
      routeStations,
      liveTimeline,
      boardingCode: pnrData?.journey?.boardingPoint?.code || pnrData?.journey?.source?.code,
      destinationCode: pnrData?.journey?.destination?.code,
    });

    const userId = request.headers.get('x-user-id') || null;
    const supabaseAdmin = getAppSupabaseAdmin();
    if (supabaseAdmin) {
      supabaseAdmin
        .from('pnr_checks')
        .insert({
          user_id: isValidUuid(userId) ? userId : null,
          lookup_type: 'pnr',
          pnr_number: pnr,
          train_number: trainNumber,
          train_name: trainName,
          journey_date: formattedDate,
          coach: String(coach),
          seat_number: String(seatDisplay),
          is_anvt_serviceable: serviceability.isArrivingAtAnvt,
          raw_summary: {
            source: pnrData?.journey?.source,
            destination: pnrData?.journey?.destination,
            boardingPoint: pnrData?.journey?.boardingPoint,
            chart: pnrData?.chart,
          },
        })
        .then(() => {}, () => {});
    }

    return jsonNoStore({
      success: true,
      data: {
        pnr,
        trainNumber,
        trainName,
        coach: String(coach),
        seatNumber: String(seatDisplay),
        travelClass: pnrData?.journey?.class || '',
        dateOfJourney,
        formattedDate,
        source: pnrData?.journey?.source || null,
        destination: pnrData?.journey?.destination || null,
        boardingPoint: pnrData?.journey?.boardingPoint || null,
        chartStatus: pnrData?.chart?.status || '',
        passengers: pnrData?.passengers || [],
        routeStations,
        coachPosition: Array.isArray(liveData?.coachPosition) ? liveData.coachPosition : null,
        liveStatus: liveData,
        serviceability,
      },
    });
  } catch (err: any) {
    const isTimeout = /timeout|abort/i.test(String(err?.message || ''));
    return jsonNoStore(
      {
        success: false,
        error: isTimeout
          ? 'PNR verification timed out. Please check your 10-digit PNR and try again.'
          : err?.message || 'Unable to verify PNR right now. Please try again.',
      },
      isTimeout ? 504 : 500
    );
  }
}

export async function handleAppTrainLive(request: Request, rawTrainNo: string): Promise<Response> {
  const trainNo = String(rawTrainNo || '').replace(/\D/g, '');
  const url = new URL(request.url);
  const rawDate = String(url.searchParams.get('date') || '');
  const dateStr = toDDMMYYYY(rawDate);
  const autoFallback = url.searchParams.get('exact') !== '1';

  if (trainNo.length !== 5) {
    return jsonNoStore({ success: false, error: 'Please enter a valid 5-digit train number.' }, 400);
  }

  try {
    const cacheKey = `${trainNo}:${autoFallback ? 'auto' : dateStr}`;
    const cached = liveTrainServerCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < LIVE_SERVER_CACHE_MS) {
      return jsonNoStore(cached.payload);
    }

    await ensureAppRailkitKey();
    const [smartLive, infoRes] = await Promise.allSettled([
      trackTrainSmart(trainNo, dateStr, autoFallback),
      withTimeout(getTrainInfo(trainNo), 8000),
    ]);

    const liveData = smartLive.status === 'fulfilled' ? smartLive.value.data : null;
    const usedDate = smartLive.status === 'fulfilled' ? smartLive.value.usedDate : dateStr;

    const infoData = infoRes.status === 'fulfilled' && infoRes.value?.success ? infoRes.value.data : null;
    const routeStations = infoData ? extractRouteStations(infoData) : [];

    if (!liveData && (!infoData || !autoFallback)) {
      return jsonNoStore(
        {
          success: false,
          error: !autoFallback
            ? `No active running train found for #${trainNo} on ${dateStr}. Select a running departure date.`
            : 'No live status or schedule found for this train number.',
        },
        404
      );
    }

    const timeline = Array.isArray(liveData?.timeline) ? liveData.timeline : [];
    const trainName =
      liveData?.trainName ||
      infoData?.trainInfo?.train_name ||
      `Train #${trainNo}`;

    const serviceability = evaluateAnvtServiceability({
      routeStations,
      liveTimeline: timeline,
    });

    const userId = request.headers.get('x-user-id') || null;
    const supabaseAdmin = getAppSupabaseAdmin();
    if (supabaseAdmin) {
      supabaseAdmin
        .from('pnr_checks')
        .insert({
          user_id: isValidUuid(userId) ? userId : null,
          lookup_type: 'live_status',
          train_number: trainNo,
          train_name: trainName,
          journey_date: usedDate,
          is_anvt_serviceable: serviceability.isArrivingAtAnvt,
          raw_summary: {
            statusNote: liveData?.statusNote || null,
            currentStationCode: liveData?.currentStationCode || null,
          },
        })
        .then(() => {}, () => {});
    }

    const payload = {
      success: true,
      data: {
        trainNumber: trainNo,
        trainName,
        date: usedDate,
        statusNote: liveData?.statusNote || 'Scheduled timetable loaded (Live run starts near departure)',
        lastUpdate: liveData?.lastUpdate || null,
        currentStationCode: liveData?.currentStationCode || null,
        progress: liveData?.progress || null,
        timeline,
        routeStations,
        coachPosition: Array.isArray(liveData?.coachPosition) ? liveData.coachPosition : null,
        trainInfo: infoData?.trainInfo || null,
        serviceability,
      },
    };
    liveTrainServerCache.set(cacheKey, { ts: Date.now(), payload });
    return jsonNoStore(payload);
  } catch (err: any) {
    return jsonNoStore(
      {
        success: false,
        error: err?.message || 'Error fetching live train status.',
      },
      500
    );
  }
}

export async function handleAppTrainSearch(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const q = String(url.searchParams.get('q') || '').trim();
  if (q.length < 2) {
    return jsonNoStore({ success: true, trains: [] });
  }
  try {
    await ensureAppRailkitKey();
    const result = /^\d+$/.test(q) ? await trainByNumber(q) : await trainsByName(q);
    const list = Array.isArray(result?.data)
      ? result.data
      : Array.isArray(result?.data?.trains)
      ? result.data.trains
      : [];
    return jsonNoStore({ success: true, trains: list });
  } catch (err: any) {
    return jsonNoStore({ success: false, error: err?.message || 'Train search failed', trains: [] }, 500);
  }
}

export async function handleAppStationLive(request: Request, rawCode: string): Promise<Response> {
  const code = String(rawCode || 'ANVT').toUpperCase();
  const url = new URL(request.url);
  const hours = Number(url.searchParams.get('hours') || 4);
  const validHours = hours === 2 || hours === 8 ? hours : 4;
  try {
    await ensureAppRailkitKey();
    const result = await liveAtStation(code, validHours);
    return jsonNoStore(result);
  } catch (err: any) {
    return jsonNoStore({ success: false, error: err?.message || 'Live station error' }, 500);
  }
}

export async function handleAppGetOrders(request: Request): Promise<Response> {
  const user = await resolveAppUser(request);
  if (!user) {
    return jsonNoStore({ success: false, orders: [], error: 'Please sign in again to see your orders.' }, 401);
  }
  if (user.isPreview) {
    const mine = Array.from(memoryOrders.values())
      .filter((o) => o.user_id === user.id)
      .sort((a, b) => Date.parse(b.created_at || '') - Date.parse(a.created_at || ''));
    return jsonNoStore({ success: true, orders: mine });
  }

  const supabaseAdmin = getAppSupabaseAdmin();
  if (!supabaseAdmin) {
    return jsonNoStore({ success: false, orders: [], error: 'Orders service is not configured.' }, 503);
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) return jsonNoStore({ success: false, orders: [], error: error.message }, 500);
    return jsonNoStore({ success: true, orders: data || [] });
  } catch (e: any) {
    return jsonNoStore({ success: false, orders: [], error: e?.message || 'Could not load orders.' }, 500);
  }
}

function makeOrderCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const n = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
  return `RQ-${100000 + (n % 900000)}`;
}

export async function handleAppCreateOrder(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => ({}));
  const user = await resolveAppUser(request);
  if (!user) {
    return jsonNoStore({ success: false, error: 'Your session expired. Please sign in again to order.' }, 401);
  }

  const idemRaw = String(request.headers.get('x-idempotency-key') || payload.idempotency_key || '').trim();
  const idemCacheKey = idemRaw ? `${user.id}:${idemRaw}` : '';
  if (idemCacheKey) {
    const existing = orderIdempotencyCache.get(idemCacheKey);
    if (existing && Date.now() - existing.ts < ORDER_IDEM_TTL_MS) {
      return jsonNoStore({ success: true, order: existing.order, idempotentReplay: true });
    }
  }

  const trainNumber = String(payload.train_number || '').trim().slice(0, 10);
  const coach = String(payload.coach || '').trim().toUpperCase().slice(0, 8);
  const seatNumber = String(payload.seat_number || '').trim().slice(0, 12);
  const rawItems: any[] = Array.isArray(payload.items) ? payload.items.slice(0, 40) : [];

  if (!trainNumber || rawItems.length === 0) {
    return jsonNoStore(
      { success: false, error: 'Valid train run and at least one cart item are required to place an order.' },
      400
    );
  }
  if (!coach || coach.toLowerCase() === 'coach' || !seatNumber || seatNumber.toLowerCase() === 'select seat') {
    return jsonNoStore(
      { success: false, error: 'Please enter a valid Coach and Seat number before placing your order.' },
      400
    );
  }

  if (typeof payload.anvt_minutes_remaining === 'number' && payload.anvt_minutes_remaining <= 20) {
    return jsonNoStore(
      {
        success: false,
        cutoffLocked: true,
        error: 'Ordering portal locked — Orders close 20 mins before station arrival.',
      },
      409
    );
  }

  let validatedPhone: string | null = null;
  if (payload.user_phone) {
    const phoneCheck = validateIndianMobileServer(String(payload.user_phone));
    if (!phoneCheck.ok) {
      return jsonNoStore({ success: false, error: phoneCheck.error }, 400);
    }
    validatedPhone = phoneCheck.normalized;
  }

  const supabaseAdmin = getAppSupabaseAdmin();
  let catalogProducts: any[] = FALLBACK_PRODUCTS;
  let storeFeeOverrides: any = {};
  let userProfileOverrides: any = {};
  let stationName = 'Anand Vihar Terminal';

  if (supabaseAdmin && !user.isPreview) {
    const safeUserId = isValidUuid(user.id) ? user.id : null;
    try {
      const [storeRes, profRes, prodsRes] = await withTimeout(
        Promise.all([
          supabaseAdmin
            .from('store_settings')
            .select('is_open, closed_message, station_name, min_free_delivery, delivery_fee, discounted_delivery_fee, handling_fee')
            .eq('station_code', 'ANVT')
            .maybeSingle(),
          safeUserId
            ? supabaseAdmin
                .from('profiles')
                .select('is_blocked, allow_ordering, custom_delivery_fee, custom_min_order')
                .eq('id', safeUserId)
                .maybeSingle()
            : Promise.resolve({ data: null }),
          supabaseAdmin.from('products').select('*').eq('in_stock', true),
        ]),
        6000
      );

      const storeRow = (storeRes as any)?.data;
      if ((storeRes as any)?.error || !storeRow || storeRow.is_open === false) {
        return jsonNoStore(
          {
            success: false,
            storeClosed: true,
            error: storeRow?.closed_message || 'Currently unavailable due to high demand',
          },
          409
        );
      }
      if (storeRow.station_name) stationName = storeRow.station_name;
      storeFeeOverrides = {
        minFreeDelivery: storeRow.min_free_delivery,
        deliveryFee: storeRow.delivery_fee,
        discountedDeliveryFee: storeRow.discounted_delivery_fee,
        handlingFee: storeRow.handling_fee,
      };

      const prof = (profRes as any)?.data;
      if (prof && (prof.is_blocked || prof.allow_ordering === false)) {
        return jsonNoStore(
          {
            success: false,
            orderingPausedForUser: true,
            error: 'Checkout is currently paused for your account. Contact RailQuick support.',
          },
          403
        );
      }
      if (prof) userProfileOverrides = prof;
      if (Array.isArray((prodsRes as any)?.data) && (prodsRes as any).data.length > 0) {
        catalogProducts = (prodsRes as any).data;
      }
    } catch {
      return jsonNoStore(
        {
          success: false,
          storeClosed: true,
          error: 'Ordering is paused for a moment. Please try again shortly.',
        },
        503
      );
    }
  } else if (!user.isPreview && !supabaseAdmin) {
    return jsonNoStore(
      { success: false, error: 'Ordering is paused for a moment. Please try again shortly.' },
      503
    );
  }

  const {
    unavailable,
    enrichedItems,
    categorizedItems,
    vendorAssignments,
    itemTotal,
    gstAmount,
    handlingFee,
    deliveryFee,
    grandTotal,
  } = buildOrderGroupingAndSplits(rawItems, catalogProducts, {
    ...storeFeeOverrides,
    minFreeDelivery: userProfileOverrides.custom_min_order ?? storeFeeOverrides.minFreeDelivery,
    customDeliveryFee: userProfileOverrides.custom_delivery_fee,
  });

  if (unavailable.length > 0 || enrichedItems.length === 0) {
    return jsonNoStore(
      {
        success: false,
        error: `Some items are no longer available: ${unavailable.slice(0, 3).join(', ')}. Please update your cart.`,
      },
      409
    );
  }

  const categoryIds = Array.from(new Set(enrichedItems.map((i) => i.category_id).filter(Boolean)));
  const nowIso = new Date().toISOString();
  const baseRecord: Record<string, any> = {
    user_id: isValidUuid(user.id) ? user.id : null,
    user_email: user.email || (payload.user_email ? String(payload.user_email) : null),
    user_name: payload.user_name ? String(payload.user_name).slice(0, 80) : user.fullName || 'RailQuick Passenger',
    user_phone: validatedPhone,
    customer_phone: validatedPhone,
    delivery_location: payload.delivery_location || null,
    pnr_number: payload.pnr_number ? String(payload.pnr_number).slice(0, 10) : null,
    journey_date: payload.journey_date ? String(payload.journey_date).slice(0, 20) : null,
    train_number: trainNumber,
    train_name: String(payload.train_name || '').slice(0, 80),
    coach,
    seat_number: seatNumber,
    station_code: 'ANVT',
    station_name: stationName,
    items: enrichedItems,
    categorized_items: categorizedItems,
    vendor_assignments: vendorAssignments,
    category_ids: categoryIds,
    item_total: itemTotal,
    gst_amount: gstAmount,
    handling_fee: handlingFee,
    delivery_fee: deliveryFee,
    grand_total: grandTotal,
    payment_method: String(payload.payment_method || 'UPI Payment (Razorpay)').slice(0, 40),
    status: 'confirmed',
    created_at: nowIso,
  };

  if (user.isPreview || !supabaseAdmin) {
    const orderCode = makeOrderCode();
    const memOrd = { ...baseRecord, id: orderCode, order_code: orderCode, user_id: user.id };
    memoryOrders.set(orderCode, memOrd);
    if (idemCacheKey) orderIdempotencyCache.set(idemCacheKey, { ts: Date.now(), order: memOrd });
    return jsonNoStore({ success: true, order: memOrd });
  }

  let lastError = 'Could not place order. Please try again.';
  for (let attempt = 0; attempt < 3; attempt++) {
    const record = { ...baseRecord, order_code: makeOrderCode() };
    let { data, error } = await supabaseAdmin.from('orders').insert(record).select().single();
    if (
      error &&
      /column|user_phone|customer_phone|delivery_location|gst_amount|handling_fee|categorized_items|vendor_assignments|category_ids/i.test(
        error.message || ''
      )
    ) {
      const legacy: Record<string, any> = { ...record };
      delete legacy.user_phone;
      delete legacy.customer_phone;
      delete legacy.delivery_location;
      delete legacy.gst_amount;
      delete legacy.handling_fee;
      delete legacy.categorized_items;
      delete legacy.vendor_assignments;
      delete legacy.category_ids;
      ({ data, error } = await supabaseAdmin.from('orders').insert(legacy).select().single());
    }
    if (!error && data) {
      const splitRows = vendorAssignments.map((v) => ({
        order_id: data.id,
        order_code: data.order_code,
        vendor_id: v.vendor_id,
        vendor_name: v.vendor_name,
        inferred_categories: v.inferred_categories,
        items: v.items,
        subtotal: v.subtotal,
        status: 'pending_vendor',
      }));
      supabaseAdmin.from('vendor_order_splits').insert(splitRows).then(() => {}, () => {});
      markCartSessionCheckedOut(supabaseAdmin, user.id);
      recordUserActivityEvent(
        supabaseAdmin,
        user,
        {
          user_name: baseRecord.user_name,
          user_email: baseRecord.user_email,
          user_phone: baseRecord.user_phone,
          event_type: 'order_placed',
          event_label: `${data.order_code} • ₹${grandTotal}`,
          train_number: trainNumber,
          pnr_number: payload.pnr_number || null,
          location_label: payload.delivery_location?.label || null,
          metadata: { items: enrichedItems, grand_total: grandTotal },
        },
        request.headers.get('x-skip-analytics') === '1'
      );
      if (idemCacheKey) orderIdempotencyCache.set(idemCacheKey, { ts: Date.now(), order: data });
      return jsonNoStore({ success: true, order: { ...data, user_phone: baseRecord.user_phone } });
    }
    lastError = error?.message || lastError;
    if (!/duplicate|unique/i.test(lastError)) break;
  }
  return jsonNoStore({ success: false, error: `Could not place order: ${lastError}` }, 500);
}

export async function handleAppUpdateOrderStatus(request: Request, rawId: string): Promise<Response> {
  const idOrCode = decodeURIComponent(String(rawId || '').trim());
  const body = await request.json().catch(() => ({}));
  const nextStatus = String(body?.status || '').trim().toLowerCase();
  const allowed = new Set(['delivered', 'cancelled']);
  if (!idOrCode || !allowed.has(nextStatus)) {
    return jsonNoStore({ success: false, error: 'Valid order id and status are required.' }, 400);
  }

  const user = await resolveAppUser(request);
  if (!user) {
    return jsonNoStore({ success: false, error: 'Please sign in again.' }, 401);
  }

  if (user.isPreview) {
    const existing = memoryOrders.get(idOrCode);
    if (existing && existing.user_id === user.id) {
      const updated = { ...existing, status: nextStatus };
      memoryOrders.set(idOrCode, updated);
      return jsonNoStore({ success: true, order: updated });
    }
  }

  const supabaseAdmin = getAppSupabaseAdmin();
  if (!supabaseAdmin) {
    return jsonNoStore({ success: false, error: 'Orders service is not configured.' }, 503);
  }

  const col = idOrCode.startsWith('RQ-') ? 'order_code' : 'id';
  const { data: existing, error: readErr } = await supabaseAdmin
    .from('orders')
    .select('id,status,user_id')
    .eq(col, idOrCode)
    .maybeSingle();
  if (readErr || !existing || existing.user_id !== user.id) {
    return jsonNoStore({ success: false, error: 'Order not found.' }, 404);
  }
  if (nextStatus === 'cancelled' && !['pending_vendor', 'confirmed', 'preparing'].includes(String(existing.status))) {
    return jsonNoStore({ success: false, error: 'This order can no longer be cancelled.' }, 409);
  }

  const { data, error } = await supabaseAdmin
    .from('orders')
    .update({ status: nextStatus })
    .eq('id', existing.id)
    .select()
    .maybeSingle();
  if (error || !data) {
    return jsonNoStore({ success: false, error: error?.message || 'Could not update order.' }, 500);
  }
  return jsonNoStore({ success: true, order: data });
}

export async function handleAppGetProfile(request: Request): Promise<Response> {
  const user = await resolveAppUser(request);
  if (!user) return jsonNoStore({ success: false, error: 'Unauthorized' }, 401);
  if (user.isPreview) return jsonNoStore({ success: true, profile: null });
  const profile = await fetchUserProfileRow(getAppSupabaseAdmin(), user.id);
  return jsonNoStore({ success: true, profile });
}

export async function handleAppSaveProfile(request: Request): Promise<Response> {
  const user = await resolveAppUser(request);
  if (!user) return jsonNoStore({ success: false, error: 'Unauthorized' }, 401);
  const payload = await request.json().catch(() => ({}));
  let normalizedPhone: string | undefined;
  if (payload.phone) {
    const check = validateIndianMobileServer(String(payload.phone));
    if (!check.ok) {
      return jsonNoStore({ success: false, error: check.error }, 400);
    }
    normalizedPhone = check.normalized;
  }
  const result = await upsertUserProfileRow(getAppSupabaseAdmin(), user, {
    preferred_name: payload.preferred_name ? String(payload.preferred_name) : undefined,
    full_name: payload.full_name ? String(payload.full_name) : undefined,
    phone: normalizedPhone,
    onboarding_completed:
      typeof payload.onboarding_completed === 'boolean' ? payload.onboarding_completed : undefined,
    last_location:
      payload.last_location && typeof payload.last_location === 'object' ? payload.last_location : undefined,
    last_pnr: payload.last_pnr !== undefined ? (payload.last_pnr ? String(payload.last_pnr) : null) : undefined,
    last_train_no:
      payload.last_train_no !== undefined ? (payload.last_train_no ? String(payload.last_train_no) : null) : undefined,
    last_train_name:
      payload.last_train_name !== undefined ? (payload.last_train_name ? String(payload.last_train_name) : null) : undefined,
    last_coach: payload.last_coach !== undefined ? (payload.last_coach ? String(payload.last_coach) : null) : undefined,
    last_seat: payload.last_seat !== undefined ? (payload.last_seat ? String(payload.last_seat) : null) : undefined,
  });
  if (!result.ok) {
    return jsonNoStore(
      {
        success: false,
        duplicatePhone: Boolean(result.duplicatePhone),
        error: result.error,
      },
      result.duplicatePhone ? 409 : 500
    );
  }
  return jsonNoStore({ success: true });
}

export async function handleAppAnalyticsEvent(request: Request): Promise<Response> {
  const user = await resolveAppUser(request);
  if (!user) return jsonNoStore({ success: false, error: 'Unauthorized' }, 401);
  const p = await request.json().catch(() => ({}));
  if (!p?.event_type) {
    return jsonNoStore({ success: false, error: 'event_type required' }, 400);
  }
  await recordUserActivityEvent(getAppSupabaseAdmin(), user, p, request.headers.get('x-skip-analytics') === '1');
  return jsonNoStore({ success: true });
}

export async function handleAppCartSync(request: Request): Promise<Response> {
  const user = await resolveAppUser(request);
  if (!user) return jsonNoStore({ success: false, error: 'Unauthorized' }, 401);
  const p = await request.json().catch(() => ({}));
  await syncCustomerCartSession(
    getAppSupabaseAdmin(),
    user,
    {
      user_name: p.user_name,
      user_email: p.user_email,
      user_phone: p.user_phone,
      train_number: p.train_number,
      pnr_number: p.pnr_number,
      items: Array.isArray(p.items) ? p.items : [],
      item_count: Number(p.item_count || 0),
      item_total: Number(p.item_total || 0),
      status: p.status,
      location_label: p.location_label,
    },
    request.headers.get('x-skip-analytics') === '1'
  );
  return jsonNoStore({ success: true });
}

let voiceKeysCache: { ts: number; groq: string; gemini: string; openai: string } = {
  ts: 0,
  groq: '',
  gemini: '',
  openai: '',
};

function cleanApiKey(val?: string | null): string {
  const s = String(val || '').trim();
  if (!s || /REPLACE_WITH/i.test(s)) return '';
  return s;
}

async function resolveVoiceProviderKeys() {
  if (Date.now() - voiceKeysCache.ts < 60_000 && (voiceKeysCache.groq || voiceKeysCache.gemini || voiceKeysCache.openai)) {
    return voiceKeysCache;
  }
  let groq = cleanApiKey(getRuntimeEnv('GROQ_API_KEY'));
  let gemini = cleanApiKey(getRuntimeEnv('GEMINI_API_KEY'));
  let openai = cleanApiKey(getRuntimeEnv('OPENAI_API_KEY'));

  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin && (!groq || !gemini || !openai)) {
    try {
      const { data } = await withTimeout(
        supabaseAdmin
          .from('app_config')
          .select('key, value')
          .in('key', ['groq_api_key', 'gemini_api_key', 'openai_api_key']),
        2200
      );
      if (Array.isArray(data)) {
        for (const row of data) {
          const v = cleanApiKey(row.value);
          if (!v) continue;
          if (row.key === 'groq_api_key' && !groq) groq = v;
          if (row.key === 'gemini_api_key' && !gemini) gemini = v;
          if (row.key === 'openai_api_key' && !openai) openai = v;
        }
      }
    } catch {}
  }

  voiceKeysCache = { ts: Date.now(), groq, gemini, openai };
  return voiceKeysCache;
}

function decodeBase64ToBytes(b64: string): Uint8Array {
  const binStr = atob(b64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

export async function handleAppVoiceCapabilities(): Promise<Response> {
  const keys = await resolveVoiceProviderKeys();
  const provider = keys.groq
    ? 'groq-whisper-large-v3-turbo'
    : keys.gemini
    ? 'gemini-2.5-flash'
    : keys.openai
    ? 'openai-gpt-4o-mini-transcribe'
    : null;
  return jsonNoStore({
    cloudSttAvailable: Boolean(provider),
    provider,
  });
}

export async function handleAppVoiceTranscribe(request: Request): Promise<Response> {
  const user = await resolveAppUser(request);
  if (!user) return jsonNoStore({ success: false, error: 'Authentication required' }, 401);
  const body = await request.json().catch(() => ({}));
  const b64 = String(body?.audioBase64 || '')
    .replace(/^data:audio\/[a-zA-Z0-9.+-]+;base64,/, '')
    .trim();
  if (!b64) {
    return jsonNoStore({ success: false, error: 'Recorded audio payload is required.' }, 400);
  }

  let bytes: Uint8Array;
  try {
    bytes = decodeBase64ToBytes(b64);
  } catch {
    return jsonNoStore({ success: false, error: 'Invalid base64 audio payload.' }, 400);
  }
  if (bytes.length < 200 || bytes.length > 3 * 1024 * 1024) {
    return jsonNoStore({ success: false, error: 'Audio recording length invalid.' }, 400);
  }

  const keys = await resolveVoiceProviderKeys();
  if (!keys.groq && !keys.gemini && !keys.openai) {
    return jsonNoStore(
      {
        success: false,
        needsProviderKey: true,
        error: 'Cloud voice-to-text key not configured yet.',
      },
      503
    );
  }

  const rawMime = String(body?.mimeType || '');
  const safeMime = rawMime.startsWith('audio/') ? rawMime : 'audio/webm';
  const ext = safeMime.includes('mp4') ? 'm4a' : safeMime.includes('ogg') ? 'ogg' : 'webm';
  const vocabHint =
    'Indian train store items: Bisleri, Kurkure, Lays Magic Masala, Good Day, Bourbon, Dolo 650, Electral ORS, Maggi Cuppa, Red Bull, Coca-Cola, Sprite, Dettol, Paper Napkins, Whisper, Vicks VapoRub, Saridon, iPhone 20W charger, Earbuds, Neck pillow, Paani, Dawai.';
  const audioBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

  if (keys.groq) {
    try {
      const fd = new FormData();
      fd.append('file', new Blob([audioBuffer], { type: safeMime }), `voice.${ext}`);
      fd.append('model', 'whisper-large-v3-turbo');
      fd.append('response_format', 'json');
      fd.append('prompt', vocabHint);
      const r = await withTimeout(
        fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${keys.groq}` },
          body: fd,
        }),
        8000
      );
      if (r.ok) {
        const j: any = await r.json();
        let text = String(j?.text || '').trim();
        if (text && (/[\u0900-\u097F]/.test(text) || text.split(/\s+/).length > 4)) {
          try {
            const normRes = await withTimeout(
              fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${keys.groq}`,
                },
                body: JSON.stringify({
                  model: 'llama-3.1-8b-instant',
                  temperature: 0,
                  max_tokens: 24,
                  messages: [
                    {
                      role: 'system',
                      content:
                        'Convert the spoken Indian train store voice request into a 1-3 word English product search query. Output ONLY the short search keywords, zero punctuation.',
                    },
                    { role: 'user', content: text },
                  ],
                }),
              }),
              2500
            );
            if (normRes.ok) {
              const nj: any = await normRes.json();
              const cleanKw = String(nj?.choices?.[0]?.message?.content || '')
                .replace(/["`.,!?]/g, '')
                .trim();
              if (cleanKw) text = cleanKw;
            }
          } catch {}
        }
        if (text) return jsonNoStore({ success: true, text, provider: 'groq-whisper-large-v3-turbo' });
      }
    } catch {}
  }

  if (keys.gemini) {
    try {
      const r = await withTimeout(
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(keys.gemini)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Transcribe the spoken product search query in Roman English / Hindi concisely with ZERO quotes or explanation. Context: ${vocabHint}`,
                    },
                    { inlineData: { mimeType: safeMime, data: b64 } },
                  ],
                },
              ],
            }),
          }
        ),
        9000
      );
      if (r.ok) {
        const j: any = await r.json();
        const text = String(j?.candidates?.[0]?.content?.parts?.[0]?.text || '')
          .replace(/["`]/g, '')
          .trim();
        if (text) return jsonNoStore({ success: true, text, provider: 'gemini-2.5-flash' });
      }
    } catch {}
  }

  if (keys.openai) {
    try {
      const fd = new FormData();
      fd.append('file', new Blob([audioBuffer], { type: safeMime }), `voice.${ext}`);
      fd.append('model', 'gpt-4o-mini-transcribe');
      fd.append('prompt', vocabHint);
      const r = await withTimeout(
        fetch('https://api.openai.com/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${keys.openai}` },
          body: fd,
        }),
        8000
      );
      if (r.ok) {
        const j: any = await r.json();
        const text = String(j?.text || '').trim();
        if (text) return jsonNoStore({ success: true, text, provider: 'openai-gpt-4o-mini-transcribe' });
      }
    } catch {}
  }

  return jsonNoStore(
    {
      success: false,
      error: 'Could not transcribe voice audio cleanly right now. Please try again or type your search.',
    },
    502
  );
}

export async function handleAppSuggestProduct(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => ({}));
  const queryText = String(payload.suggestion_text || '').trim();
  if (!queryText) {
    return jsonNoStore({ success: false, error: 'Please type a product suggestion.' }, 400);
  }
  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      await supabaseAdmin.from('product_suggestions').insert({
        user_id: isValidUuid(payload.user_id) ? payload.user_id : null,
        user_email: payload.user_email || null,
        user_name: payload.user_name ? String(payload.user_name).slice(0, 80) : null,
        user_phone: payload.user_phone ? String(payload.user_phone).slice(0, 24) : null,
        mode: 'essentials',
        suggestion_text: queryText,
        train_number: payload.train_number ? String(payload.train_number) : null,
      });
    } catch {}
  }
  return jsonNoStore({ success: true });
}

export async function handleAppTrainRequest(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => ({}));
  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      await supabaseAdmin.from('train_requests').insert({
        user_id: isValidUuid(payload.user_id) ? payload.user_id : null,
        user_email: payload.user_email || null,
        train_number: payload.train_number || null,
        train_name: payload.train_name || null,
        station_code: payload.station_code || null,
        station_name: payload.station_name || null,
        pnr_number: payload.pnr_number || null,
      });
    } catch {}
  }
  return jsonNoStore({ success: true });
}

export async function handleAppContact(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => ({}));
  if (!payload.full_name || !payload.email || !payload.message) {
    return jsonNoStore({ success: false, error: 'Name, email, and message are required.' }, 400);
  }
  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      const { error } = await supabaseAdmin.from('contact_messages').insert({
        user_id: isValidUuid(payload.user_id) ? payload.user_id : null,
        full_name: String(payload.full_name),
        email: String(payload.email),
        phone: payload.phone ? String(payload.phone) : null,
        topic: String(payload.topic || 'General Inquiry'),
        pnr_number: payload.pnr_number ? String(payload.pnr_number) : null,
        message: String(payload.message),
      });
      if (error) {
        return jsonNoStore({ success: false, error: error.message }, 500);
      }
    } catch (e: any) {
      return jsonNoStore({ success: false, error: e?.message || 'Failed to save message' }, 500);
    }
  }
  return jsonNoStore({ success: true });
}
