import { createClient } from '@supabase/supabase-js';
import type { UserProfile } from '../types';

const supabaseUrl =
  process.env.NEXT_PUBLIC_APP_SUPABASE_URL || 'https://iywgzqgxgqjruaiojhnd.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_APP_SUPABASE_ANON_KEY ||
  'sb_publishable_IsbxXOl9mCehGfR2LvKdEA_oEm-Cvfh';

export function isCapacitorNative(): boolean {
  return false;
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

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

export async function getAppAuthHeaders(
  extra: Record<string, string> = {}
): Promise<Record<string, string>> {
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
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error('Google sign-in timed out. Please try again.')), ms)),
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

export async function syncUserProfileToSupabase(profile: UserProfile) {
  try {
    await supabase.from('profiles').upsert(
      {
        id: profile.id,
        email: profile.email,
        full_name: profile.fullName,
        avatar_url: profile.avatarUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch {
    // Graceful no-op
  }
}

export async function fetchUserProfilePhone(userId: string): Promise<string | null> {
  const localKey = `rq_phone_${userId}`;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('phone')
      .eq('id', userId)
      .maybeSingle();
    if (!error && data?.phone && String(data.phone).trim()) {
      const cleaned = String(data.phone).trim();
      try {
        window.localStorage.setItem(localKey, cleaned);
      } catch {}
      return cleaned;
    }
  } catch {}
  try {
    const cached = window.localStorage.getItem(localKey);
    return cached && cached.trim() ? cached.trim() : null;
  } catch {
    return null;
  }
}

export async function saveUserProfilePhone(
  profile: UserProfile,
  phone: string
): Promise<{ ok: boolean; phone: string; error?: string }> {
  const cleaned = phone.replace(/[^\d+]/g, '').trim();
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 10) {
    return { ok: false, phone: '', error: 'Please enter a valid 10-digit mobile number.' };
  }
  const normalized =
    digits.length === 10
      ? `+91 ${digits}`
      : digits.length === 12 && digits.startsWith('91')
        ? `+91 ${digits.slice(2)}`
        : cleaned;

  const localKey = `rq_phone_${profile.id}`;
  try {
    window.localStorage.setItem(localKey, normalized);
  } catch {}

  try {
    const { error } = await supabase.from('profiles').upsert(
      {
        id: profile.id,
        email: profile.email,
        full_name: profile.fullName,
        avatar_url: profile.avatarUrl,
        phone: normalized,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    supabase.auth.updateUser({ data: { phone: normalized } }).catch(() => {});
    if (error) {
      return { ok: false, phone: normalized, error: error.message };
    }
  } catch {}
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
  try {
    supabase.auth.updateUser({ data: { display_name: cleaned } }).catch(() => {});
    const { error } = await supabase.from('profiles').upsert(
      {
        id: profile.id,
        email: profile.email,
        full_name: cleaned,
        avatar_url: profile.avatarUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) return { ok: true, name: cleaned };
  } catch {}
  return { ok: true, name: cleaned };
}

export function extractUserProfile(user: any): UserProfile | null {
  if (!user) return null;
  const meta = user.user_metadata || {};
  let cachedPhone: string | null = null;
  let cachedName: string | null = null;
  try {
    cachedPhone = window.localStorage.getItem(`rq_phone_${user.id}`);
    cachedName = window.localStorage.getItem(`rq_name_${user.id}`);
  } catch {}
  return {
    id: user.id,
    email: user.email || '',
    fullName:
      meta.display_name ||
      cachedName ||
      meta.full_name ||
      meta.name ||
      (user.email ? user.email.split('@')[0] : 'RailQuick Passenger'),
    avatarUrl: meta.avatar_url || meta.picture || null,
    phone: meta.phone || cachedPhone || null,
  };
}
