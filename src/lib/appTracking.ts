import type { SupabaseClient } from '@supabase/supabase-js';

export interface AuthUserContext {
  id: string;
  email: string;
  fullName?: string;
  isPreview?: boolean;
}

export interface ActivityEventInput {
  user_name?: string;
  user_email?: string;
  user_phone?: string | null;
  event_type: string;
  event_label?: string | null;
  metadata?: Record<string, unknown>;
  train_number?: string | null;
  pnr_number?: string | null;
  location_lat?: number | null;
  location_lng?: number | null;
  location_label?: string | null;
}

export interface CartSyncInput {
  user_name?: string;
  user_email?: string;
  user_phone?: string | null;
  train_number?: string | null;
  pnr_number?: string | null;
  items: any[];
  item_count: number;
  item_total: number;
  status?: 'active' | 'checked_out' | 'cleared';
  location_label?: string | null;
}

export function isValidUuid(val?: string | null): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(val || '').trim()
  );
}

const memoryActivityLogs: any[] = [];
const memoryCartSessions = new Map<string, any>();
const userContactCache = new Map<string, { name?: string; phone?: string }>();

async function resolveCachedContact(
  supabaseAdmin: SupabaseClient | null,
  authUser: AuthUserContext,
  providedName?: string,
  providedPhone?: string | null
) {
  let cached = userContactCache.get(authUser.id);
  const cleanName = providedName?.trim();
  const cleanPhone = providedPhone?.trim();
  if (cleanName || cleanPhone) {
    cached = {
      name: cleanName || cached?.name || authUser.fullName,
      phone: cleanPhone || cached?.phone,
    };
    userContactCache.set(authUser.id, cached);
    return cached;
  }
  if (!cached && supabaseAdmin && !authUser.isPreview && isValidUuid(authUser.id)) {
    try {
      const { data } = await supabaseAdmin
        .from('profiles')
        .select('preferred_name, full_name, phone')
        .eq('id', authUser.id)
        .maybeSingle();
      if (data) {
        cached = {
          name: (data as any).preferred_name || (data as any).full_name || authUser.fullName,
          phone: (data as any).phone || undefined,
        };
        userContactCache.set(authUser.id, cached);
      }
    } catch {}
  }
  return {
    name: cached?.name || authUser.fullName || 'Passenger',
    phone: cached?.phone || null,
  };
}

export async function fetchUserProfileRow(
  supabaseAdmin: SupabaseClient | null,
  userId: string
) {
  if (!supabaseAdmin || !isValidUuid(userId)) return null;
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select(
        'id, email, full_name, preferred_name, phone, avatar_url, onboarding_completed, last_location, is_blocked, allow_ordering, vip_priority, custom_delivery_fee, custom_min_order, call_status, admin_notes'
      )
      .eq('id', userId)
      .maybeSingle();
    if (!error) return data || null;

    const fallback = await supabaseAdmin
      .from('profiles')
      .select('id, email, full_name, phone, avatar_url')
      .eq('id', userId)
      .maybeSingle();
    return fallback.data || null;
  } catch {
    return null;
  }
}

export async function upsertUserProfileRow(
  supabaseAdmin: SupabaseClient | null,
  authUser: AuthUserContext,
  payload: {
    preferred_name?: string;
    full_name?: string;
    phone?: string;
    onboarding_completed?: boolean;
    last_location?: Record<string, unknown>;
    last_pnr?: string | null;
    last_train_no?: string | null;
    last_train_name?: string | null;
    last_coach?: string | null;
    last_seat?: string | null;
  }
): Promise<{ ok: boolean; error?: string; duplicatePhone?: boolean }> {
  const preferredName = payload.preferred_name?.trim().slice(0, 40);
  const fullName = (payload.full_name || preferredName)?.trim().slice(0, 40);
  const phone = payload.phone?.trim().slice(0, 20);
  if (supabaseAdmin && phone && !authUser.isPreview && isValidUuid(authUser.id)) {
    try {
      const digitsRaw = phone.replace(/\D/g, '');
      const cleanDigits =
        digitsRaw.length === 12 && digitsRaw.startsWith('91')
          ? digitsRaw.slice(2)
          : digitsRaw.slice(-10);
      if (cleanDigits.length === 10) {
        const { data: dupRows } = await supabaseAdmin
          .from('profiles')
          .select('id, phone')
          .neq('id', authUser.id)
          .ilike('phone', `%${cleanDigits}`)
          .limit(5);
        const match = (dupRows || []).find((r: any) => {
          const d = String(r.phone || '').replace(/\D/g, '');
          return d.slice(-10) === cleanDigits;
        });
        if (match) {
          return {
            ok: false,
            duplicatePhone: true,
            error: 'This mobile number is already linked to another RailQuick account. Please use a different mobile number.',
          };
        }
      }
    } catch {}
  }
  if (fullName || phone) {
    const prev = userContactCache.get(authUser.id);
    userContactCache.set(authUser.id, {
      name: fullName || prev?.name || authUser.fullName,
      phone: phone || prev?.phone,
    });
  }

  if (!supabaseAdmin || authUser.isPreview || !isValidUuid(authUser.id)) return { ok: true };

  const nowIso = new Date().toISOString();
  const upsertRow: Record<string, unknown> = {
    id: authUser.id,
    email: authUser.email,
    updated_at: nowIso,
    last_seen_at: nowIso,
  };
  if (fullName) upsertRow.full_name = fullName;
  if (preferredName) upsertRow.preferred_name = preferredName;
  if (phone) upsertRow.phone = phone;
  if (typeof payload.onboarding_completed === 'boolean') {
    upsertRow.onboarding_completed = payload.onboarding_completed;
  }
  if (payload.last_location) upsertRow.last_location = payload.last_location;
  if (payload.last_pnr !== undefined) upsertRow.last_pnr = payload.last_pnr;
  if (payload.last_train_no !== undefined) upsertRow.last_train_no = payload.last_train_no;
  if (payload.last_train_name !== undefined) upsertRow.last_train_name = payload.last_train_name;
  if (payload.last_coach !== undefined) upsertRow.last_coach = payload.last_coach;
  if (payload.last_seat !== undefined) upsertRow.last_seat = payload.last_seat;

  try {
    let result = await supabaseAdmin.from('profiles').upsert(upsertRow, { onConflict: 'id' });
    if (result.error && /schema cache|column/i.test(result.error.message || '')) {
      const legacyRow: Record<string, unknown> = {
        id: authUser.id,
        email: authUser.email,
        updated_at: nowIso,
      };
      if (fullName) legacyRow.full_name = fullName;
      if (phone) legacyRow.phone = phone;
      result = await supabaseAdmin.from('profiles').upsert(legacyRow, { onConflict: 'id' });
    }
    if (result.error) {
      const dup = /duplicate_phone|23505|unique|already linked/i.test(result.error.message || '');
      return {
        ok: false,
        duplicatePhone: dup,
        error: dup
          ? 'This mobile number is already linked to another RailQuick account. Please use a different mobile number.'
          : result.error.message,
      };
    }
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Unable to update profile' };
  }
}

export async function recordUserActivityEvent(
  supabaseAdmin: SupabaseClient | null,
  authUser: AuthUserContext,
  input: ActivityEventInput,
  skipPersist = false
) {
  const eventType = String(input.event_type || '').trim().slice(0, 64);
  if (!eventType) return;

  const contact = await resolveCachedContact(
    supabaseAdmin,
    authUser,
    input.user_name,
    input.user_phone
  );
  const meta = typeof input.metadata === 'object' && input.metadata ? input.metadata : {};
  const rawLabel = input.event_label ? String(input.event_label).slice(0, 200) : null;

  const derivedSearchQuery =
    eventType === 'search_typed' || eventType === 'voice_search' || eventType === 'product_request'
      ? rawLabel || (meta.query ? String(meta.query).slice(0, 200) : null)
      : meta.query
      ? String(meta.query).slice(0, 200)
      : null;

  const derivedProductName =
    eventType === 'add_to_cart' ||
    eventType === 'remove_from_cart' ||
    eventType === 'product_view' ||
    eventType === 'search_suggestion_click'
      ? rawLabel || (meta.product_name ? String(meta.product_name).slice(0, 200) : null)
      : meta.product_name
      ? String(meta.product_name).slice(0, 200)
      : null;

  const derivedCategoryName =
    eventType === 'category_view'
      ? rawLabel
      : meta.category_id || meta.category
      ? String(meta.category_id || meta.category).slice(0, 100)
      : null;

  const safeUuid = !authUser.isPreview && isValidUuid(authUser.id) ? authUser.id : null;
  const entry: Record<string, any> = {
    user_id: safeUuid,
    user_name: String(contact.name || 'Passenger').slice(0, 80),
    user_email: authUser.email || (input.user_email ? String(input.user_email) : null),
    user_phone: contact.phone ? String(contact.phone).slice(0, 24) : null,
    event_type: eventType,
    event_label: rawLabel,
    search_query: derivedSearchQuery,
    product_name: derivedProductName,
    category_name: derivedCategoryName,
    metadata: meta,
    station_code: 'ANVT',
    train_number: input.train_number ? String(input.train_number).slice(0, 12) : null,
    pnr_number: input.pnr_number ? String(input.pnr_number).slice(0, 16) : null,
    location_lat: typeof input.location_lat === 'number' ? input.location_lat : null,
    location_lng: typeof input.location_lng === 'number' ? input.location_lng : null,
    location_label: input.location_label ? String(input.location_label).slice(0, 160) : null,
    created_at: new Date().toISOString(),
  };

  memoryActivityLogs.unshift(entry);
  if (memoryActivityLogs.length > 250) memoryActivityLogs.length = 250;

  if (supabaseAdmin && !skipPersist) {
    try {
      const res = await supabaseAdmin.from('user_activity_logs').insert(entry);
      if (res.error && /schema cache|column|search_query|product_name|category_name/i.test(res.error.message || '')) {
        const { search_query: _sq, product_name: _pn, category_name: _cn, ...legacyEntry } = entry;
        await supabaseAdmin.from('user_activity_logs').insert(legacyEntry);
      }
      if (safeUuid) {
        supabaseAdmin
          .from('profiles')
          .update({ last_seen_at: entry.created_at })
          .eq('id', safeUuid)
          .then(() => {}, () => {});
      }
    } catch {}
  }
}

export async function syncCustomerCartSession(
  supabaseAdmin: SupabaseClient | null,
  authUser: AuthUserContext,
  input: CartSyncInput,
  skipPersist = false
) {
  const sessionKey = `user:${authUser.id}`;
  const items = Array.isArray(input.items) ? input.items : [];
  const status =
    input.status === 'checked_out'
      ? 'checked_out'
      : items.length === 0
      ? 'cleared'
      : 'active';

  const contact = await resolveCachedContact(
    supabaseAdmin,
    authUser,
    input.user_name,
    input.user_phone
  );

  const itemNames =
    items.length > 0
      ? items
          .map((it: any) => `${Number(it.quantity || 1)}x ${String(it.name || 'Item')} (₹${Number(it.price || 0)})`)
          .join(', ')
          .slice(0, 600)
      : 'Empty';

  const safeUuid = !authUser.isPreview && isValidUuid(authUser.id) ? authUser.id : null;
  const row: Record<string, any> = {
    session_key: sessionKey,
    user_id: safeUuid,
    user_name: String(contact.name || 'Passenger').slice(0, 80),
    user_email: authUser.email || (input.user_email ? String(input.user_email) : null),
    user_phone: contact.phone ? String(contact.phone).slice(0, 24) : null,
    train_number: input.train_number ? String(input.train_number).slice(0, 12) : null,
    pnr_number: input.pnr_number ? String(input.pnr_number).slice(0, 16) : null,
    item_names: itemNames,
    items,
    item_count: Number(input.item_count || 0),
    item_total: Number(input.item_total || 0),
    status,
    location_label: input.location_label ? String(input.location_label).slice(0, 160) : null,
    updated_at: new Date().toISOString(),
  };

  memoryCartSessions.set(sessionKey, row);
  if (supabaseAdmin && !skipPersist) {
    try {
      const res = await supabaseAdmin.from('cart_sessions').upsert(row, { onConflict: 'session_key' });
      if (res.error && /schema cache|column|item_names/i.test(res.error.message || '')) {
        const { item_names: _in, ...legacyRow } = row;
        await supabaseAdmin.from('cart_sessions').upsert(legacyRow, { onConflict: 'session_key' });
      }
    } catch {}
  }
}

export function markCartSessionCheckedOut(
  supabaseAdmin: SupabaseClient | null,
  userId: string
) {
  if (!supabaseAdmin || !userId) return;
  supabaseAdmin
    .from('cart_sessions')
    .update({ status: 'checked_out', updated_at: new Date().toISOString() })
    .eq('session_key', `user:${userId}`)
    .then(() => {}, () => {});
}
