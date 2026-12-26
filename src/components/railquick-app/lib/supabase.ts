import { createClient } from '@supabase/supabase-js';
import type { UserLocationInfo, UserProfile } from '../types';
import { validateIndianMobile } from './validation';

const supabaseUrl =
  process.env.NEXT_PUBLIC_APP_SUPABASE_URL || 'https://iywgzqgxgqjruaiojhnd.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_APP_SUPABASE_ANON_KEY ||
  'sb_publishable_IsbxXOl9mCehGfR2LvKdEA_oEm-Cvfh';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export function isCapacitorNative(): boolean {
  return false;
}

export function shouldUseDirectSupabase(): boolean {
  return false;
}

export async function getAuthHeaders(extra: Record<string, string> = {}): Promise<Record<string, string>> {
  const headers: Record<string, string> = { ...extra };
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {}
  return headers;
}

export async function showSystemNotification(options: {
  title: string;
  body: string;
  id?: number;
}): Promise<void> {
  if (!options.body) return;
  try {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(options.title || 'RailQuick', { body: options.body });
      }
    }
  } catch {}
}

export async function getNativeRailKitKey(): Promise<string> {
  try {
    const { data } = await supabase.rpc('get_railkit_config');
    if (data && typeof data === 'object' && (data as any).key) {
      return String((data as any).key).trim();
    }
  } catch {}
  return '';
}

export async function nativeHttpFetch(
  url: string,
  options: { method?: string; headers?: Record<string, string>; body?: string } = {}
): Promise<{ status: number; body: string; contentType?: string }> {
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: options.headers,
    body: options.body,
  });
  return {
    status: res.status,
    body: await res.text(),
    contentType: res.headers.get('content-type') || 'application/json',
  };
}

export async function nativeSpeechRecognition(): Promise<string | null> {
  return null;
}

export function updateNativeSystemBars(_options: {
  topColor: string;
  bottomColor: string;
  darkStatusIcons: boolean;
  darkNavIcons: boolean;
}) {
  // Web no-op
}

export function openInstagramDirect(url = 'https://www.instagram.com/railquick/') {
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function openWhatsAppDirect(phone = '918882779769', text = '') {
  const digits = phone.replace(/\D/g, '');
  const fullPhone = digits.length === 10 ? `91${digits}` : digits;
  window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}

export function openExternalDirect(url: string) {
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function shareContentNative(options: { title?: string; text: string }) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(options.text).catch(() => {});
    }
  } catch {}

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: options.title || 'RailQuick Live Train Status',
        text: options.text,
      });
      return { copied: true, shared: true };
    } catch {}
  }
  return { copied: true, shared: false };
}

export async function signInWithGoogleOAuth() {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin.replace(/\/+$/, '')
      : 'https://railquick.in';
  const redirectTo = `${origin}/app`;
  try {
    window.sessionStorage.setItem('rq_oauth_started_at', String(Date.now()));
  } catch {}
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });
  return { data, error };
}

const processedAuthUrls = new Set<string>();
let inFlightAuthExchange: Promise<{ ok: boolean; user?: any; error?: string }> | null = null;

export async function handleOAuthRedirectUrl(rawUrl: string): Promise<{ ok: boolean; user?: any; error?: string }> {
  if (!rawUrl) return { ok: false };
  const cleaned = rawUrl.trim();
  if (processedAuthUrls.has(cleaned)) return { ok: true };

  let queryStr = '';
  let hashStr = '';
  const qIdx = cleaned.indexOf('?');
  const hIdx = cleaned.indexOf('#');
  if (hIdx !== -1) hashStr = cleaned.slice(hIdx + 1);
  if (qIdx !== -1) {
    queryStr = hIdx !== -1 && hIdx > qIdx ? cleaned.slice(qIdx + 1, hIdx) : cleaned.slice(qIdx + 1);
  }

  const queryParams = new URLSearchParams(queryStr);
  const hashParams = new URLSearchParams(hashStr);

  const errDesc =
    queryParams.get('error_description') ||
    hashParams.get('error_description') ||
    queryParams.get('error') ||
    hashParams.get('error');
  if (errDesc) {
    window.dispatchEvent(new CustomEvent('railquick:oauth-error', { detail: errDesc }));
    return { ok: false, error: errDesc };
  }

  const code = queryParams.get('code');
  const accessToken = hashParams.get('access_token') || queryParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token') || queryParams.get('refresh_token');

  if (!code && !(accessToken && refreshToken)) {
    return { ok: false };
  }
  if (inFlightAuthExchange) {
    return inFlightAuthExchange;
  }
  if (code && processedAuthUrls.has(`code:${code}`)) {
    return { ok: true };
  }

  processedAuthUrls.add(cleaned);
  if (code) processedAuthUrls.add(`code:${code}`);
  window.dispatchEvent(new CustomEvent('railquick:oauth-exchanging'));

  inFlightAuthExchange = (async () => {
    const withTimeout = <T,>(promise: Promise<T>, ms = 11000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error('Google sign-in timed out. Please try again.')), ms)
        ),
      ]);

    try {
      if (code) {
        const { data, error } = await withTimeout(supabase.auth.exchangeCodeForSession(code));
        if (error) {
          window.dispatchEvent(new CustomEvent('railquick:oauth-error', { detail: error.message }));
          return { ok: false, error: error.message };
        }
        window.dispatchEvent(new CustomEvent('railquick:oauth-done'));
        return { ok: true, user: data?.session?.user };
      } else if (accessToken && refreshToken) {
        const { data, error } = await withTimeout(
          supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
        );
        if (error) {
          window.dispatchEvent(new CustomEvent('railquick:oauth-error', { detail: error.message }));
          return { ok: false, error: error.message };
        }
        window.dispatchEvent(new CustomEvent('railquick:oauth-done'));
        return { ok: true, user: data?.session?.user };
      }
      return { ok: true };
    } catch (e: any) {
      const msg = e?.message || 'Unable to complete Google sign-in.';
      window.dispatchEvent(new CustomEvent('railquick:oauth-error', { detail: msg }));
      return { ok: false, error: msg };
    } finally {
      inFlightAuthExchange = null;
    }
  })();

  return inFlightAuthExchange;
}

export function isValidUuid(val?: string | null): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(val || '').trim()
  );
}

export async function syncUserProfileToSupabase(profile: UserProfile) {
  if (!isValidUuid(profile.id)) return;
  try {
    const nowIso = new Date().toISOString();
    const base: Record<string, any> = {
      id: profile.id,
      email: profile.email,
      avatar_url: profile.avatarUrl,
      last_seen_at: nowIso,
      updated_at: nowIso,
    };
    if (!profile.preferredName && profile.fullName) {
      base.full_name = profile.fullName;
    }
    const res = await supabase.from('profiles').upsert(base, { onConflict: 'id' });
    if (res.error && /schema cache|column|last_seen_at/i.test(res.error.message || '')) {
      const { last_seen_at: _lsa, ...legacyBase } = base;
      await supabase.from('profiles').upsert(legacyBase, { onConflict: 'id' });
    }
  } catch {}
}

export async function fetchUserProfileDetails(userId: string): Promise<{
  phone: string | null;
  preferredName: string | null;
  onboardingCompleted: boolean;
  allowOrdering: boolean;
  vipPriority: boolean;
  customDeliveryFee: number | null;
  customMinOrder: number | null;
  isBlocked: boolean;
  callStatus: string | null;
  adminNotes: string | null;
  lastPnr: string | null;
  lastTrainNo: string | null;
  lastTrainName: string | null;
  lastCoach: string | null;
  lastSeat: string | null;
  lastLocation: UserLocationInfo | null;
}> {
  const localPhoneKey = `rq_phone_${userId}`;
  const localNameKey = `rq_name_${userId}`;
  const localOnboardKey = `rq_onboarded_${userId}`;
  let phone: string | null = null;
  let preferredName: string | null = null;
  let onboardingCompleted = false;
  let allowOrdering = true;
  let vipPriority = false;
  let customDeliveryFee: number | null = null;
  let customMinOrder: number | null = null;
  let isBlocked = false;
  let callStatus: string | null = null;
  let adminNotes: string | null = null;
  let lastPnr: string | null = null;
  let lastTrainNo: string | null = null;
  let lastTrainName: string | null = null;
  let lastCoach: string | null = null;
  let lastSeat: string | null = null;
  let lastLocation: UserLocationInfo | null = null;

  try {
    const cachedPhone = window.localStorage.getItem(localPhoneKey);
    const cachedName = window.localStorage.getItem(localNameKey);
    const cachedFlag = window.localStorage.getItem(localOnboardKey);
    if (cachedPhone && cachedPhone.trim()) phone = cachedPhone.trim();
    if (cachedName && cachedName.trim()) preferredName = cachedName.trim();
    if (cachedFlag === '1' && phone && phone.replace(/\D/g, '').length >= 10 && preferredName) {
      onboardingCompleted = true;
    }
  } catch {}

  if (!isValidUuid(userId)) {
    return {
      phone,
      preferredName,
      onboardingCompleted,
      allowOrdering,
      vipPriority,
      customDeliveryFee,
      customMinOrder,
      isBlocked,
      callStatus,
      adminNotes,
      lastPnr,
      lastTrainNo,
      lastTrainName,
      lastCoach,
      lastSeat,
      lastLocation,
    };
  }

  try {
    const queryPromise = supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    const { data, error } = await Promise.race([
      queryPromise,
      new Promise<{ data: null; error: { message: string } }>((resolve) =>
        setTimeout(() => resolve({ data: null, error: { message: 'timeout' } }), 1800)
      ),
    ]);

    if (!error && data) {
      if (typeof (data as any).allow_ordering === 'boolean') allowOrdering = (data as any).allow_ordering;
      if (typeof (data as any).vip_priority === 'boolean') vipPriority = (data as any).vip_priority;
      if (typeof (data as any).custom_delivery_fee === 'number') customDeliveryFee = (data as any).custom_delivery_fee;
      if (typeof (data as any).custom_min_order === 'number') customMinOrder = (data as any).custom_min_order;
      if (typeof (data as any).is_blocked === 'boolean') isBlocked = (data as any).is_blocked;
      if ((data as any).call_status) callStatus = String((data as any).call_status);
      if ((data as any).admin_notes) adminNotes = String((data as any).admin_notes);
      if ((data as any).last_pnr) lastPnr = String((data as any).last_pnr);
      if ((data as any).last_train_no) lastTrainNo = String((data as any).last_train_no);
      if ((data as any).last_train_name) lastTrainName = String((data as any).last_train_name);
      if ((data as any).last_coach) lastCoach = String((data as any).last_coach);
      if ((data as any).last_seat) lastSeat = String((data as any).last_seat);
      if ((data as any).last_location && typeof (data as any).last_location === 'object') {
        lastLocation = (data as any).last_location;
      }
      if (data.phone && String(data.phone).trim()) {
        phone = String(data.phone).trim();
        try {
          window.localStorage.setItem(localPhoneKey, phone);
        } catch {}
      } else {
        phone = null;
        try {
          window.localStorage.removeItem(localPhoneKey);
        } catch {}
      }
      const chosenName = (data as any).preferred_name || data.full_name;
      if (chosenName && String(chosenName).trim()) {
        preferredName = String(chosenName).trim();
        try {
          window.localStorage.setItem(localNameKey, preferredName);
        } catch {}
      }
      const hasValidDigits = Boolean(phone && phone.replace(/\D/g, '').length >= 10);
      if ((data as any).onboarding_completed && hasValidDigits) {
        onboardingCompleted = true;
        try {
          window.localStorage.setItem(localOnboardKey, '1');
        } catch {}
      } else if (!hasValidDigits) {
        onboardingCompleted = false;
        try {
          window.localStorage.removeItem(localOnboardKey);
        } catch {}
      } else if (hasValidDigits && preferredName) {
        onboardingCompleted = true;
      }
    }
  } catch {}

  return {
    phone,
    preferredName,
    onboardingCompleted,
    allowOrdering,
    vipPriority,
    customDeliveryFee,
    customMinOrder,
    isBlocked,
    callStatus,
    adminNotes,
    lastPnr,
    lastTrainNo,
    lastTrainName,
    lastCoach,
    lastSeat,
    lastLocation,
  };
}

export async function checkPhoneAvailability(
  phoneInput: string,
  userId?: string
): Promise<{ available: boolean; reason?: string }> {
  const phoneCheck = validateIndianMobile(phoneInput);
  if (!phoneCheck.ok) {
    return {
      available: false,
      reason: phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.',
    };
  }
  if (!isValidUuid(userId)) {
    return { available: true };
  }
  try {
    const { data, error } = await supabase.rpc('check_phone_available', {
      p_phone: phoneCheck.digits,
      p_user_id: userId,
    });
    if (!error && data && typeof data === 'object' && typeof (data as any).available === 'boolean') {
      return {
        available: Boolean((data as any).available),
        reason: (data as any).reason ? String((data as any).reason) : undefined,
      };
    }
  } catch {}
  return { available: true };
}

export async function updateUserProfileFields(
  userId: string,
  email: string,
  fields: {
    preferred_name?: string;
    full_name?: string;
    phone?: string;
    onboarding_completed?: boolean;
    last_location?: UserLocationInfo | Record<string, unknown>;
    last_pnr?: string | null;
    last_train_no?: string | null;
    last_train_name?: string | null;
    last_coach?: string | null;
    last_seat?: string | null;
  }
): Promise<{ ok: boolean; duplicatePhone?: boolean; error?: string }> {
  if (!isValidUuid(userId)) return { ok: true };
  const nowIso = new Date().toISOString();
  const payload: Record<string, any> = {
    id: userId,
    email: email || undefined,
    updated_at: nowIso,
    last_seen_at: nowIso,
    ...fields,
  };
  try {
    let { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });
    if (error && /schema cache|column/i.test(error.message || '')) {
      const {
        last_pnr: _lp,
        last_train_no: _ltn,
        last_train_name: _ltm,
        last_coach: _lc,
        last_seat: _ls,
        last_location: _ll,
        last_seen_at: _lsa,
        ...core
      } = payload;
      const retry = await supabase.from('profiles').upsert(core, { onConflict: 'id' });
      error = retry.error;
    }
    if (error) {
      const dup = /duplicate_phone|23505|unique|already linked/i.test(error.message || '');
      return {
        ok: false,
        duplicatePhone: dup,
        error: dup
          ? 'This mobile number is already linked to another RailQuick account. Please enter a different mobile number.'
          : error.message,
      };
    }
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Unable to sync profile to Supabase' };
  }
}

export async function fetchUserProfilePhone(userId: string): Promise<string | null> {
  const res = await fetchUserProfileDetails(userId);
  return res.phone;
}

export async function saveUserProfilePhone(
  profile: UserProfile,
  phone: string
): Promise<{ ok: boolean; phone: string; error?: string }> {
  const phoneCheck = validateIndianMobile(phone);
  if (!phoneCheck.ok) {
    return {
      ok: false,
      phone: '',
      error: phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.',
    };
  }
  const normalized = phoneCheck.normalized;
  const localKey = `rq_phone_${profile.id}`;

  if (!isValidUuid(profile.id)) {
    try {
      window.localStorage.setItem(localKey, normalized);
      window.localStorage.setItem(`rq_onboarded_${profile.id}`, '1');
    } catch {}
    return { ok: true, phone: normalized };
  }

  const avail = await checkPhoneAvailability(normalized, profile.id);
  if (!avail.available) {
    return {
      ok: false,
      phone: '',
      error:
        avail.reason ||
        'This mobile number is already linked to another RailQuick account. Please use a different number.',
    };
  }

  try {
    let { error } = await supabase.from('profiles').upsert(
      {
        id: profile.id,
        email: profile.email,
        full_name: profile.preferredName || profile.fullName,
        preferred_name: profile.preferredName || profile.fullName,
        avatar_url: profile.avatarUrl,
        phone: normalized,
        onboarding_completed: true,
        last_seen_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error && /schema cache|column|preferred_name|onboarding_completed|last_seen_at/i.test(error.message || '')) {
      const legacyRes = await supabase.from('profiles').upsert(
        {
          id: profile.id,
          email: profile.email,
          full_name: profile.preferredName || profile.fullName,
          avatar_url: profile.avatarUrl,
          phone: normalized,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
      error = legacyRes.error;
    }
    if (error) {
      const dup = /duplicate_phone|23505|unique|already linked/i.test(error.message || '');
      return {
        ok: false,
        phone: '',
        error: dup
          ? 'This mobile number is already linked to another RailQuick account. Please enter your own mobile number.'
          : error.message,
      };
    }

    try {
      window.localStorage.setItem(localKey, normalized);
      window.localStorage.setItem(`rq_onboarded_${profile.id}`, '1');
    } catch {}

    supabase.auth
      .updateUser({
        data: {
          phone: normalized,
          display_name: profile.preferredName || profile.fullName,
          onboarding_completed: true,
        },
      })
      .catch(() => {});
  } catch (e: any) {
    return {
      ok: false,
      phone: '',
      error: e?.message || 'Unable to save mobile number right now. Please try again.',
    };
  }
  return { ok: true, phone: normalized };
}

export async function saveUserProfileName(
  profile: UserProfile,
  name: string
): Promise<{ ok: boolean; name: string; error?: string }> {
  const cleaned = name.trim().replace(/\s+/g, ' ').slice(0, 40);
  if (cleaned.length < 2) {
    return { ok: false, name: profile.fullName, error: 'Please enter your name.' };
  }
  try {
    window.localStorage.setItem(`rq_name_${profile.id}`, cleaned);
  } catch {}
  if (!isValidUuid(profile.id)) {
    return { ok: true, name: cleaned };
  }
  try {
    supabase.auth.updateUser({ data: { display_name: cleaned } }).catch(() => {});
    let { error } = await supabase.from('profiles').upsert(
      {
        id: profile.id,
        email: profile.email,
        full_name: cleaned,
        preferred_name: cleaned,
        avatar_url: profile.avatarUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error && /schema cache|column|preferred_name/i.test(error.message || '')) {
      await supabase.from('profiles').upsert(
        {
          id: profile.id,
          email: profile.email,
          full_name: cleaned,
          avatar_url: profile.avatarUrl,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
    }
    if (error) return { ok: true, name: cleaned };
  } catch {}
  return { ok: true, name: cleaned };
}

export function extractUserProfile(user: any): UserProfile | null {
  if (!user) return null;
  const meta = user.user_metadata || {};
  let cachedPhone: string | null = null;
  let cachedName: string | null = null;
  let cachedOnboarded = false;
  try {
    cachedPhone = window.localStorage.getItem(`rq_phone_${user.id}`);
    cachedName = window.localStorage.getItem(`rq_name_${user.id}`);
    cachedOnboarded = window.localStorage.getItem(`rq_onboarded_${user.id}`) === '1';
  } catch {}
  const resolvedName =
    meta.display_name ||
    cachedName ||
    meta.full_name ||
    meta.name ||
    (user.email ? user.email.split('@')[0] : 'RailQuick Passenger');
  const resolvedPhone = meta.phone || cachedPhone || null;
  return {
    id: user.id,
    email: user.email || '',
    fullName: resolvedName,
    preferredName: meta.display_name || cachedName || null,
    avatarUrl: meta.avatar_url || meta.picture || null,
    phone: resolvedPhone,
    onboardingCompleted:
      cachedOnboarded ||
      Boolean(meta.onboarding_completed) ||
      Boolean((meta.display_name || cachedName) && resolvedPhone && resolvedPhone.replace(/\D/g, '').length >= 10),
  };
}
