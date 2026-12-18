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
import { getRuntimeEnv } from '@/lib/runtimeEnv';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '@/lib/appCatalogFallback';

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

/** Publishable-key client: used only for public reads (store open/closed) if the secret is missing. */
function getAppSupabasePublic(): SupabaseClient {
  const key = (
    getRuntimeEnv('NEXT_PUBLIC_APP_SUPABASE_ANON_KEY') || DEFAULT_APP_SUPABASE_PUBLISHABLE_KEY
  ).trim();
  if (cachedPublic?.key === key) return cachedPublic.client;
  const client = createClient(getAppSupabaseUrl(), key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  cachedPublic = { key, client };
  return client;
}

type AppAuthUser = { id: string; email: string | null; name: string | null };

/** Verifies the customer's Supabase access token (Authorization: Bearer ...). */
async function resolveAppUser(request: Request): Promise<AppAuthUser | null> {
  const header = request.headers.get('authorization') || '';
  const token = header.toLowerCase().startsWith('bearer ') ? header.slice(7).trim() : '';
  if (!token || token.length < 20) return null;
  const client = getAppSupabaseAdmin() || getAppSupabasePublic();
  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user) return null;
    const meta = (data.user.user_metadata || {}) as Record<string, any>;
    return {
      id: data.user.id,
      email: data.user.email || null,
      name: meta.full_name || meta.name || null,
    };
  } catch {
    return null;
  }
}

async function readStoreSettings(): Promise<{ row: any | null; ok: boolean }> {
  const client = getAppSupabaseAdmin() || getAppSupabasePublic();
  try {
    const { data, error } = await client
      .from('store_settings')
      .select('*')
      .eq('station_code', 'ANVT')
      .maybeSingle();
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
  return /^irctc_[a-zA-Z0-9]{16,}$/.test(s);
}

export async function ensureAppRailkitKey(force = false): Promise<string> {
  const envKey = getRuntimeEnv('RAILKIT_API_KEY') || getRuntimeEnv('IRCTC_DEV_API_KEY');
  const now = Date.now();
  if (!force && now - lastKeyCheck < 15000 && isValidRailkitKey(cachedRailkitKey)) {
    configure(cachedRailkitKey);
    return cachedRailkitKey;
  }
  lastKeyCheck = now;
  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('app_config')
        .select('value')
        .eq('key', 'railkit_api_key')
        .maybeSingle();
      if (!error && isValidRailkitKey(data?.value)) {
        cachedRailkitKey = String(data?.value).trim();
      }
    } catch {
      // Table may not exist yet
    }
  }
  if (!isValidRailkitKey(cachedRailkitKey) && envKey) {
    cachedRailkitKey = envKey.trim();
  }
  if (cachedRailkitKey) {
    configure(cachedRailkitKey);
  }
  return cachedRailkitKey;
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

async function trackTrainSmart(trainNo: string, requestedDate: string, allowAutoPrevDays = true) {
  if (!allowAutoPrevDays) {
    try {
      const v1 = await trackTrain(trainNo, requestedDate);
      if (v1?.success && v1?.data) return { data: v1.data, usedDate: requestedDate };
    } catch {}
    try {
      const v2 = await trackTrainV2(trainNo, requestedDate);
      if (v2?.success && v2?.data) return { data: v2.data, usedDate: requestedDate };
    } catch {}
    return { data: null, usedDate: requestedDate };
  }

  const prevDate = offsetDDMMYYYY(requestedDate, -1);
  const [todayRes, yestRes] = await Promise.allSettled([
    trackTrain(trainNo, requestedDate),
    trackTrain(trainNo, prevDate),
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
    const v2 = await trackTrainV2(trainNo, requestedDate);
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
            reason: `Your journey segment (${boardingCode} → ${destinationCode}) does not pass through Anand Vihar Terminal (ANVT).`,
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
      reason: 'This train does not halt at Anand Vihar Terminal (ANVT).',
      anvtStopDetails: null,
      anvtStatus: 'scheduled' as const,
    };
  }

  if (anvtStatus === 'passed') {
    return {
      isAnvtOnRoute: true,
      isArrivingAtAnvt: false,
      reason: 'Train has already departed from Anand Vihar Terminal (ANVT).',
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

export async function handleAppStoreStatus(): Promise<Response> {
  const fallbackStore = {
    station_code: 'ANVT',
    station_name: 'Anand Vihar Terminal',
    is_open: true,
    closed_message: 'The store was closed',
    open_hours: '06:00 AM - 11:30 PM',
    min_free_delivery: 199,
    delivery_fee: 19,
  };
  const fallbackPublicConfig = {
    instagram_url: 'https://www.instagram.com/railquick/',
    support_email: 'support@railquick.in',
    support_phone: '+91 8882779769',
  };

  const { row: storeRow, ok: storeOk } = await readStoreSettings();
  // If the database cannot be reached, fail CLOSED so nobody orders while the station is off.
  const store = storeRow || {
    ...fallbackStore,
    is_open: storeOk ? fallbackStore.is_open : false,
    closed_message: storeOk ? fallbackStore.closed_message : 'Ordering is paused for a moment. Please try again shortly.',
  };

  const configMap = { ...fallbackPublicConfig };
  const supabaseAdmin = getAppSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      const cfgRes = await supabaseAdmin
        .from('app_config')
        .select('key,value')
        .in('key', ['instagram_url', 'support_email', 'support_phone']);
      if (Array.isArray(cfgRes.data)) {
        for (const row of cfgRes.data) {
          if (row.key in configMap && row.value) {
            (configMap as any)[row.key] = row.value;
          }
        }
      }
    } catch {}
  }

  return jsonNoStore({ store, config: configMap, source: storeRow ? 'supabase' : 'fallback' });
}

export async function handleAppCatalog(): Promise<Response> {
  const supabaseClient = getAppSupabaseAdmin() || getAppSupabasePublic();
  try {
    const [catRes, prodRes] = await Promise.all([
      supabaseClient.from('categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
      supabaseClient.from('products').select('*').eq('in_stock', true).order('sort_order', { ascending: true }),
    ]);

    const categories = !catRes.error && catRes.data?.length ? catRes.data : FALLBACK_CATEGORIES;
    const products = !prodRes.error && prodRes.data?.length ? prodRes.data : FALLBACK_PRODUCTS;

    return jsonNoStore({
      categories,
      products,
      source: prodRes.data?.length ? 'supabase' : 'fallback',
    });
  } catch {
    return jsonNoStore({ categories: FALLBACK_CATEGORIES, products: FALLBACK_PRODUCTS, source: 'fallback' });
  }
}

export async function handleAppPnr(request: Request, rawPnr: string): Promise<Response> {
  const pnr = String(rawPnr || '').replace(/\D/g, '');
  if (pnr.length !== 10) {
    return jsonNoStore({ success: false, error: 'Please enter a valid 10-digit PNR number.' }, 400);
  }

  try {
    await ensureAppRailkitKey();
    const pnrRes = await checkPNRStatus(pnr);

    if (!pnrRes || !pnrRes.success || !pnrRes.data) {
      return jsonNoStore(
        {
          success: false,
          error: pnrRes?.error || 'Could not find valid PNR details. Please verify your 10-digit PNR.',
        },
        404
      );
    }

    const pnrData = pnrRes.data;
    const trainNumber = String(pnrData?.train?.number || '').trim();
    const trainName = String(pnrData?.train?.name || 'Express Train').trim();
    const dateOfJourney = pnrData?.journey?.dateOfJourney || '';
    const formattedDate = toDDMMYYYY(dateOfJourney);

    const firstPassenger = Array.isArray(pnrData.passengers) ? pnrData.passengers[0] : null;
    const coach =
      firstPassenger?.current?.coach ||
      firstPassenger?.booking?.coach ||
      pnrData?.journey?.class ||
      'Coach';
    const berthNo = firstPassenger?.current?.berthNo || firstPassenger?.booking?.berthNo || '';
    const berthCode = firstPassenger?.current?.berthCode || firstPassenger?.booking?.berthCode || '';
    const seatDisplay = berthNo ? `${berthNo}${berthCode ? ` (${berthCode})` : ''}` : 'Confirmed';

    let routeStations: ReturnType<typeof extractRouteStations> = [];
    let liveTimeline: any[] = [];
    let liveData: any = null;

    if (trainNumber) {
      const [infoRes, liveRes] = await Promise.allSettled([
        getTrainInfo(trainNumber),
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
          user_id: userId,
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
        liveStatus: liveData,
        serviceability,
      },
    });
  } catch (err: any) {
    return jsonNoStore(
      {
        success: false,
        error: err?.message || 'RailKit API error while verifying PNR.',
      },
      500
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
      getTrainInfo(trainNo),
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
          user_id: userId,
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
  const supabaseAdmin = getAppSupabaseAdmin();
  if (!supabaseAdmin) {
    return jsonNoStore({ success: false, orders: [], error: 'Orders service is not configured.' }, 503);
  }
  const user = await resolveAppUser(request);
  if (!user) {
    return jsonNoStore({ success: false, orders: [], error: 'Please sign in again to see your orders.' }, 401);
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
  const trainNumber = String(payload.train_number || '').trim().slice(0, 10);
  const coach = String(payload.coach || '').trim().toUpperCase().slice(0, 8);
  const seatNumber = String(payload.seat_number || '').trim().slice(0, 8);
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

  const supabaseAdmin = getAppSupabaseAdmin();
  if (!supabaseAdmin) {
    return jsonNoStore(
      { success: false, error: 'Ordering is paused for a moment. Please try again shortly.' },
      503
    );
  }

  const user = await resolveAppUser(request);
  if (!user) {
    return jsonNoStore({ success: false, error: 'Your session expired. Please sign in again to order.' }, 401);
  }

  // 1. Station must be ON in store_settings (fail closed if it cannot be read)
  const { row: storeRow, ok: storeOk } = await readStoreSettings();
  if (!storeOk || !storeRow || storeRow.is_open === false) {
    return jsonNoStore(
      {
        success: false,
        storeClosed: true,
        error: storeRow?.closed_message || 'The store was closed',
      },
      409
    );
  }

  // 2. Re-price every item from the live catalog (never trust client prices)
  const ids = Array.from(new Set(rawItems.map((i) => String(i?.id || '').trim()).filter(Boolean)));
  const priceMap = new Map<string, any>();
  try {
    const { data: dbProducts } = await supabaseAdmin
      .from('products')
      .select('id,name,unit,price,category_id,mode,image_url,in_stock')
      .in('id', ids);
    for (const p of dbProducts || []) priceMap.set(String(p.id), p);
  } catch {}
  for (const p of FALLBACK_PRODUCTS as any[]) {
    if (!priceMap.has(String(p.id))) priceMap.set(String(p.id), p);
  }

  const items: any[] = [];
  const unavailable: string[] = [];
  for (const raw of rawItems) {
    const id = String(raw?.id || '').trim();
    const product = priceMap.get(id);
    if (!product || product.in_stock === false) {
      unavailable.push(String(raw?.name || id || 'item'));
      continue;
    }
    const quantity = Math.max(1, Math.min(20, Math.floor(Number(raw?.quantity) || 1)));
    items.push({
      id,
      name: String(product.name || raw?.name || ''),
      unit: String(product.unit || raw?.unit || ''),
      price: Number(product.price) || 0,
      quantity,
      image_url: String(product.image_url || raw?.image_url || ''),
      category_id: String(product.category_id || ''),
      mode: String(product.mode || raw?.mode || 'essentials'),
      preferences: Array.isArray(raw?.preferences) ? raw.preferences.slice(0, 8).map(String) : [],
      note: raw?.note ? String(raw.note).slice(0, 200) : '',
    });
  }
  if (unavailable.length > 0 || items.length === 0) {
    return jsonNoStore(
      {
        success: false,
        error: `Some items are no longer available: ${unavailable.slice(0, 3).join(', ')}. Please update your cart.`,
      },
      409
    );
  }

  const itemTotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const minFree = Number(storeRow.min_free_delivery ?? 199);
  const fee = Number(storeRow.delivery_fee ?? 19);
  const deliveryFee = itemTotal >= minFree ? 0 : fee;
  const categoryIds = Array.from(new Set(items.map((i) => i.category_id).filter(Boolean)));

  const baseRecord: Record<string, any> = {
    user_id: user.id,
    user_email: user.email || (payload.user_email ? String(payload.user_email) : null),
    user_name: payload.user_name ? String(payload.user_name).slice(0, 80) : user.name,
    pnr_number: payload.pnr_number ? String(payload.pnr_number).slice(0, 10) : null,
    journey_date: payload.journey_date ? String(payload.journey_date).slice(0, 20) : null,
    train_number: trainNumber,
    train_name: String(payload.train_name || '').slice(0, 80),
    coach,
    seat_number: seatNumber,
    station_code: 'ANVT',
    station_name: storeRow.station_name || 'Anand Vihar Terminal',
    items,
    item_total: itemTotal,
    delivery_fee: deliveryFee,
    grand_total: itemTotal + deliveryFee,
    payment_method: String(payload.payment_method || 'UPI / Cash on Seat').slice(0, 40),
    status: 'confirmed',
    category_ids: categoryIds,
  };

  let lastError = 'Could not place order. Please try again.';
  for (let attempt = 0; attempt < 3; attempt++) {
    const record = { ...baseRecord, order_code: makeOrderCode() };
    let { data, error } = await supabaseAdmin.from('orders').insert(record).select().single();
    if (error && /category_ids/i.test(error.message || '')) {
      // Vendor SQL not applied yet: save without the category_ids column
      const { category_ids: _omit, ...withoutCats } = record;
      ({ data, error } = await supabaseAdmin.from('orders').insert(withoutCats).select().single());
    }
    if (!error && data) {
      return jsonNoStore({ success: true, order: data });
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
  // Customers may only cancel their order or confirm they received it. Vendors update the rest.
  const allowed = new Set(['delivered', 'cancelled']);
  if (!idOrCode || !allowed.has(nextStatus)) {
    return jsonNoStore({ success: false, error: 'Valid order id and status are required.' }, 400);
  }

  const supabaseAdmin = getAppSupabaseAdmin();
  if (!supabaseAdmin) {
    return jsonNoStore({ success: false, error: 'Orders service is not configured.' }, 503);
  }
  const user = await resolveAppUser(request);
  if (!user) {
    return jsonNoStore({ success: false, error: 'Please sign in again.' }, 401);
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
  if (nextStatus === 'cancelled' && !['confirmed', 'preparing'].includes(String(existing.status))) {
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
        user_id: payload.user_id || null,
        user_email: payload.user_email || null,
        mode: payload.mode === 'cafe' ? 'cafe' : 'essentials',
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
        user_id: payload.user_id || null,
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
        user_id: payload.user_id || null,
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
