import { apiFetch, safeParseJson } from './api';
import { isValidUuid, shouldUseDirectSupabase, supabase } from './supabase';
import type { CartItem, JourneyContext, UserLocationInfo, UserProfile } from '../types';

function extractAnalyticsFields(eventType: string, eventLabel?: string, metadata?: Record<string, unknown>) {
  const m = metadata || {};
  const t = eventType.toLowerCase();
  const searchQuery =
    typeof m.search_query === 'string'
      ? m.search_query
      : typeof m.query === 'string'
      ? m.query
      : t.includes('search') || t.includes('voice')
      ? eventLabel || null
      : null;

  const productName =
    typeof m.product_name === 'string'
      ? m.product_name
      : typeof m.productName === 'string'
      ? m.productName
      : t.includes('product') || t.includes('cart')
      ? eventLabel || null
      : null;

  const categoryName =
    typeof m.category_name === 'string'
      ? m.category_name
      : typeof m.category === 'string'
      ? m.category
      : t.includes('category') || t.includes('banner') || t.includes('featured')
      ? eventLabel || null
      : null;

  return { searchQuery, productName, categoryName };
}

async function insertAnalyticsDirect(params: {
  user: UserProfile;
  eventType: string;
  eventLabel?: string;
  metadata?: Record<string, unknown>;
  journey?: JourneyContext | null;
  location?: UserLocationInfo | null;
}) {
  const { user, eventType, eventLabel, metadata, journey, location } = params;
  if (!user.id || user.isPreview || !isValidUuid(user.id)) return;
  const effectiveLocation = location || user.lastLocation || null;
  const { searchQuery, productName, categoryName } = extractAnalyticsFields(eventType, eventLabel, metadata);

  try {
    await supabase.from('user_activity_logs').insert({
      user_id: user.id,
      user_name: user.preferredName || user.fullName || null,
      user_email: user.email || null,
      user_phone: user.phone || null,
      event_type: eventType,
      event_label: eventLabel || null,
      search_query: searchQuery,
      product_name: productName,
      category_name: categoryName,
      metadata: metadata || {},
      station_code: 'ANVT',
      train_number: journey?.trainNumber || null,
      pnr_number: journey?.pnr || null,
      location_lat: effectiveLocation?.lat ?? null,
      location_lng: effectiveLocation?.lng ?? null,
      location_label: effectiveLocation?.label || null,
    });
  } catch {}
}

/**
 * Records passenger interactions (searches, voice queries, category taps, PNR/train checks, cart actions)
 * directly to Supabase in standalone APK builds or via backend API + fallback on web.
 */
export function trackUserEvent(params: {
  user?: UserProfile | null;
  eventType: string;
  eventLabel?: string;
  metadata?: Record<string, unknown>;
  journey?: JourneyContext | null;
  location?: UserLocationInfo | null;
}) {
  if (!params.user?.id || !params.eventType) return;
  const effectiveLocation = params.location || params.user.lastLocation || null;

  if (shouldUseDirectSupabase()) {
    void insertAnalyticsDirect({
      user: params.user,
      eventType: params.eventType,
      eventLabel: params.eventLabel,
      metadata: params.metadata,
      journey: params.journey,
      location: effectiveLocation,
    });
    return;
  }

  apiFetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_name: params.user.preferredName || params.user.fullName,
      user_email: params.user.email,
      user_phone: params.user.phone || null,
      event_type: params.eventType,
      event_label: params.eventLabel || null,
      metadata: params.metadata || {},
      train_number: params.journey?.trainNumber || null,
      pnr_number: params.journey?.pnr || null,
      location_lat: effectiveLocation?.lat ?? null,
      location_lng: effectiveLocation?.lng ?? null,
      location_label: effectiveLocation?.label || null,
    }),
  })
    .then(async (res) => {
      const json = await safeParseJson(res);
      if (!json?.success && params.user) {
        await insertAnalyticsDirect({
          user: params.user,
          eventType: params.eventType,
          eventLabel: params.eventLabel,
          metadata: params.metadata,
          journey: params.journey,
          location: effectiveLocation,
        });
      }
    })
    .catch(() => {
      if (params.user) {
        void insertAnalyticsDirect({
          user: params.user,
          eventType: params.eventType,
          eventLabel: params.eventLabel,
          metadata: params.metadata,
          journey: params.journey,
          location: effectiveLocation,
        });
      }
    });
}

async function upsertCartSessionDirect(params: {
  user: UserProfile;
  cart: Record<string, CartItem>;
  journey?: JourneyContext | null;
  location?: UserLocationInfo | null;
  status?: 'active' | 'checked_out' | 'cleared';
}) {
  const { user, cart, journey, location, status } = params;
  if (!user.id || user.isPreview || !isValidUuid(user.id)) return;
  const lines = Object.values(cart);
  const itemCount = lines.reduce((sum, entry) => sum + entry.quantity, 0);
  const itemTotal = lines.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const effectiveLocation = location || user.lastLocation || null;
  const itemNames = lines.map((entry) => `${entry.quantity}x ${entry.product.name}`).join(', ');
  const resolvedStatus = status || (lines.length === 0 ? 'cleared' : 'active');

  try {
    await supabase.from('cart_sessions').upsert(
      {
        session_key: `cart_${user.id}`,
        user_id: user.id,
        user_name: user.preferredName || user.fullName || null,
        user_email: user.email || null,
        user_phone: user.phone || null,
        train_number: journey?.trainNumber || null,
        pnr_number: journey?.pnr || null,
        item_names: itemNames || null,
        items: lines.map((entry) => ({
          id: entry.product.id,
          name: entry.product.name,
          unit: entry.product.unit,
          price: entry.product.price,
          quantity: entry.quantity,
          category_id: entry.product.category_id,
        })),
        item_count: itemCount,
        item_total: itemTotal,
        status: resolvedStatus,
        location_label: effectiveLocation?.label || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'session_key' }
    );
  } catch {}
}

/**
 * Syncs live cart contents into Supabase `cart_sessions` keyed per signed-in customer.
 */
export function syncCartToSupabase(params: {
  user?: UserProfile | null;
  cart: Record<string, CartItem>;
  journey?: JourneyContext | null;
  location?: UserLocationInfo | null;
  status?: 'active' | 'checked_out' | 'cleared';
}) {
  if (!params.user?.id) return;

  if (shouldUseDirectSupabase()) {
    void upsertCartSessionDirect({
      user: params.user,
      cart: params.cart,
      journey: params.journey,
      location: params.location,
      status: params.status,
    });
    return;
  }

  const lines = Object.values(params.cart);
  const itemCount = lines.reduce((sum, entry) => sum + entry.quantity, 0);
  const itemTotal = lines.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const effectiveLocation = params.location || params.user.lastLocation || null;

  apiFetch('/api/cart/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_name: params.user.preferredName || params.user.fullName,
      user_email: params.user.email,
      user_phone: params.user.phone || null,
      train_number: params.journey?.trainNumber || null,
      pnr_number: params.journey?.pnr || null,
      location_label: effectiveLocation?.label || null,
      status: params.status || (lines.length === 0 ? 'cleared' : 'active'),
      item_count: itemCount,
      item_total: itemTotal,
      items: lines.map((entry) => ({
        id: entry.product.id,
        name: entry.product.name,
        unit: entry.product.unit,
        price: entry.product.price,
        quantity: entry.quantity,
        category_id: entry.product.category_id,
      })),
    }),
  })
    .then(async (res) => {
      const json = await safeParseJson(res);
      if (!json?.success && params.user) {
        await upsertCartSessionDirect({
          user: params.user,
          cart: params.cart,
          journey: params.journey,
          location: params.location,
          status: params.status,
        });
      }
    })
    .catch(() => {
      if (params.user) {
        void upsertCartSessionDirect({
          user: params.user,
          cart: params.cart,
          journey: params.journey,
          location: params.location,
          status: params.status,
        });
      }
    });
}

export async function submitProductSuggestionDirect(params: {
  user?: UserProfile | null;
  suggestionText: string;
  trainNumber?: string | null;
}): Promise<{ ok: boolean }> {
  const cleanText = params.suggestionText.trim();
  if (!cleanText) return { ok: false };
  const safeUserId = params.user?.id && !params.user.isPreview && isValidUuid(params.user.id) ? params.user.id : null;

  if (!shouldUseDirectSupabase()) {
    try {
      const res = await apiFetch('/api/suggest-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'essentials',
          suggestion_text: cleanText,
          train_number: params.trainNumber || null,
        }),
      });
      const json = await safeParseJson(res);
      if (json?.success) return { ok: true };
    } catch {}
  }

  try {
    const { error } = await supabase.from('product_suggestions').insert({
      user_id: safeUserId,
      user_name: params.user?.preferredName || params.user?.fullName || null,
      user_email: params.user?.email || null,
      user_phone: params.user?.phone || null,
      mode: 'essentials',
      suggestion_text: cleanText,
      train_number: params.trainNumber || null,
    });
    if (!error) return { ok: true };
  } catch {}
  return { ok: false };
}

export async function submitTrainRequestDirect(params: {
  user?: UserProfile | null;
  trainNumber?: string | null;
  trainName?: string | null;
  stationCode?: string | null;
  stationName?: string | null;
  pnrNumber?: string | null;
}): Promise<{ ok: boolean }> {
  const safeUserId = params.user?.id && !params.user.isPreview && isValidUuid(params.user.id) ? params.user.id : null;

  if (!shouldUseDirectSupabase()) {
    try {
      const res = await apiFetch('/api/train-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          train_number: params.trainNumber || null,
          train_name: params.trainName || null,
          station_code: params.stationCode || null,
          station_name: params.stationName || null,
          pnr_number: params.pnrNumber || null,
        }),
      });
      const json = await safeParseJson(res);
      if (json?.success) return { ok: true };
    } catch {}
  }

  try {
    const { error } = await supabase.from('train_requests').insert({
      user_id: safeUserId,
      user_name: params.user?.preferredName || params.user?.fullName || null,
      user_email: params.user?.email || null,
      user_phone: params.user?.phone || null,
      train_number: params.trainNumber || null,
      train_name: params.trainName || null,
      station_code: params.stationCode || null,
      station_name: params.stationName || null,
      pnr_number: params.pnrNumber || null,
    });
    if (!error) return { ok: true };
  } catch {}
  return { ok: false };
}

export async function submitContactMessageDirect(params: {
  user?: UserProfile | null;
  fullName: string;
  topic: string;
  pnrNumber?: string | null;
  message: string;
}): Promise<{ ok: boolean }> {
  const safeUserId = params.user?.id && !params.user.isPreview && isValidUuid(params.user.id) ? params.user.id : null;
  try {
    const { error } = await supabase.from('contact_messages').insert({
      user_id: safeUserId,
      full_name: params.fullName.trim() || params.user?.fullName || 'RailQuick Passenger',
      email: params.user?.email || 'passenger@railquick.in',
      phone: params.user?.phone || null,
      topic: params.topic,
      pnr_number: params.pnrNumber || null,
      message: params.message.trim() || params.topic,
      status: 'open',
    });
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}
