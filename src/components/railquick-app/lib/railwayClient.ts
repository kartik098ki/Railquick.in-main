import { apiFetch, safeParseJson } from './api';
import type { UserProfile } from '../types';

const liveTrainClientCache = new Map<string, { ts: number; data: any }>();
const pnrClientCache = new Map<string, { ts: number; data: any }>();
const CACHE_TTL_MS = 45 * 1000;

export async function lookupPnrClient(
  rawPnr: string,
  user?: UserProfile | null
): Promise<{ success: boolean; data?: any; error?: string }> {
  const pnr = String(rawPnr || '').replace(/\D/g, '');
  if (pnr.length !== 10) {
    return { success: false, error: 'Please enter a valid 10-digit PNR number.' };
  }

  const cached = pnrClientCache.get(pnr);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { success: true, data: cached.data };
  }

  try {
    const headers: Record<string, string> = {};
    if (user?.id) headers['x-user-id'] = user.id;
    const res = await apiFetch(`/api/app/pnr/${pnr}`, { headers });
    const json = await safeParseJson<{ success?: boolean; data?: any; error?: string }>(res);
    if (json) {
      if (json.success && json.data) {
        pnrClientCache.set(pnr, { ts: Date.now(), data: json.data });
        return { success: true, data: json.data };
      }
      return { success: false, error: json.error || 'Could not verify PNR right now. Please try again.' };
    }
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Unable to verify PNR right now. Please try again.',
    };
  }

  return { success: false, error: 'Unable to verify PNR right now. Please try again.' };
}

export async function searchTrainsClient(
  rawQuery: string
): Promise<{ success: boolean; trains: any[]; error?: string }> {
  const q = String(rawQuery || '').trim();
  if (q.length < 2) return { success: true, trains: [] };

  try {
    const res = await apiFetch(`/api/app/train/search?q=${encodeURIComponent(q)}`);
    const json = await safeParseJson<{ success?: boolean; trains?: any[]; error?: string }>(res);
    if (json) {
      return {
        success: Boolean(json.success),
        trains: Array.isArray(json.trains) ? json.trains : [],
        error: json.error,
      };
    }
  } catch (err: any) {
    return { success: false, trains: [], error: err?.message || 'Could not search trains right now.' };
  }

  return { success: false, trains: [], error: 'Could not search trains right now.' };
}

export async function fetchLiveTrainClient(
  rawTrainNumber: string,
  date?: string,
  exact = false,
  user?: UserProfile | null
): Promise<{ success: boolean; data?: any; error?: string }> {
  const trainNo = String(rawTrainNumber || '').replace(/\D/g, '');
  if (trainNo.length !== 5) {
    return { success: false, error: 'Please enter a valid 5-digit train number.' };
  }

  const cacheKey = `${trainNo}:${exact ? date || 'auto' : 'auto'}`;
  const cached = liveTrainClientCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return { success: true, data: cached.data };
  }

  try {
    const qParts: string[] = [];
    if (date) qParts.push(`date=${encodeURIComponent(date)}`);
    if (exact) qParts.push('exact=1');
    const url = `/api/app/train/${trainNo}/live${qParts.length ? `?${qParts.join('&')}` : ''}`;
    const headers: Record<string, string> = {};
    if (user?.id) headers['x-user-id'] = user.id;
    const res = await apiFetch(url, { headers });
    const json = await safeParseJson<{ success?: boolean; data?: any; error?: string }>(res);
    if (json) {
      if (json.success && json.data) {
        liveTrainClientCache.set(cacheKey, { ts: Date.now(), data: json.data });
        return { success: true, data: json.data };
      }
      return { success: false, error: json.error || 'Could not load train status.' };
    }
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Unable to fetch live train status right now.',
    };
  }

  return { success: false, error: 'Unable to fetch live train status right now.' };
}
