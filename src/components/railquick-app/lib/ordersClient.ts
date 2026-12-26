import { apiFetch, safeParseJson } from './api';
import { trackUserEvent } from './analytics';
import { computeOrderPricing, groupItemsForDisplay, type PricingOverrides } from './orderCategorizer';
import { isValidUuid, shouldUseDirectSupabase, supabase } from './supabase';
import type { OrderRecord as OrderRecordType, UserLocationInfo, UserProfile } from '../types';

function normalizeIndianPhoneDigits(raw?: string | null): { ok: boolean; normalized: string | null; error?: string } {
  if (!raw || !raw.trim()) return { ok: true, normalized: null };
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      ok: false,
      normalized: null,
      error: 'Enter a valid 10-digit Indian mobile number (starting with 6-9).',
    };
  }
  return { ok: true, normalized: `+91 ${digits}` };
}

export async function fetchUserOrdersClient(user: UserProfile): Promise<OrderRecordType[] | null> {
  if (!shouldUseDirectSupabase()) {
    try {
      const res = await apiFetch('/api/orders');
      const json = await safeParseJson<{ success?: boolean; orders?: OrderRecordType[] }>(res);
      if (json?.success && Array.isArray(json.orders)) {
        return json.orders;
      }
    } catch {}
  }

  if (!user.id || user.isPreview || !isValidUuid(user.id)) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);
    if (!error && Array.isArray(data)) {
      return data as OrderRecordType[];
    }
  } catch {}

  return null;
}

export async function createOrderClient(params: {
  user: UserProfile;
  payload: {
    idempotency_key?: string;
    pnr_number?: string;
    journey_date?: string;
    train_number: string;
    train_name: string;
    coach: string;
    seat_number: string;
    user_phone?: string;
    delivery_location?: UserLocationInfo | null;
    items: Array<{ id: string; quantity: number }>;
    payment_method?: string;
    anvt_minutes_remaining?: number;
  };
}): Promise<{
  success: boolean;
  order?: OrderRecordType;
  storeClosed?: boolean;
  orderingPausedForUser?: boolean;
  error?: string;
}> {
  const { user, payload } = params;

  if (!shouldUseDirectSupabase()) {
    try {
      const res = await apiFetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(payload.idempotency_key ? { 'x-idempotency-key': payload.idempotency_key } : {}),
        },
        body: JSON.stringify(payload),
      });
      const json = await safeParseJson<any>(res);
      if (json) {
        if (!res.ok || !json.success) {
          return {
            success: false,
            storeClosed: Boolean(json.storeClosed),
            orderingPausedForUser: Boolean(json.orderingPausedForUser),
            error: json.error || 'Could not place order.',
          };
        }
        if (json.order) {
          return { success: true, order: json.order as OrderRecordType };
        }
      }
    } catch {}
  }

  // Direct Supabase order placement for standalone native APK or server fallback
  const trainNumber = String(payload.train_number || '').trim();
  const coach = String(payload.coach || '').trim().toUpperCase();
  const seatNumber = String(payload.seat_number || '').trim();
  const items = Array.isArray(payload.items) ? payload.items : [];

  if (!trainNumber || items.length === 0) {
    return { success: false, error: 'Valid train run and at least one cart item are required.' };
  }
  if (!coach || coach === 'COACH' || !seatNumber || seatNumber.toLowerCase() === 'select seat') {
    return { success: false, error: 'Please enter a valid Coach and Seat number before placing your order.' };
  }
  if (typeof payload.anvt_minutes_remaining === 'number' && payload.anvt_minutes_remaining <= 20) {
    return {
      success: false,
      error: 'Ordering portal locked — Orders close 20 mins before ANVT arrival.',
    };
  }

  const phoneCheck = normalizeIndianPhoneDigits(payload.user_phone || user.phone);
  if (!phoneCheck.ok) {
    return { success: false, error: phoneCheck.error || 'Valid mobile number required.' };
  }

  const safeUserId = user.id && !user.isPreview && isValidUuid(user.id) ? user.id : null;
  let storeFeeOverrides: PricingOverrides = {};
  let catalogProducts: any[] = [];

  try {
    const { data: storeRow } = await supabase
      .from('store_settings')
      .select('is_open, closed_message, min_free_delivery, delivery_fee, discounted_delivery_fee, handling_fee')
      .eq('station_code', 'ANVT')
      .maybeSingle();

    if (storeRow && storeRow.is_open === false) {
      return {
        success: false,
        storeClosed: true,
        error: storeRow.closed_message || 'Due to high demand',
      };
    }

    if (storeRow) {
      storeFeeOverrides = {
        minFreeDelivery: storeRow.min_free_delivery,
        deliveryFee: storeRow.delivery_fee,
        discountedDeliveryFee: storeRow.discounted_delivery_fee,
        handlingFee: storeRow.handling_fee,
      };
    }

    if (safeUserId) {
      const { data: prof } = await supabase
        .from('profiles')
        .select('is_blocked, allow_ordering, custom_delivery_fee, custom_min_order')
        .eq('id', safeUserId)
        .maybeSingle();

      if (prof && (prof.is_blocked || prof.allow_ordering === false)) {
        return {
          success: false,
          orderingPausedForUser: true,
          error: 'Checkout is currently paused for your account. Contact RailQuick support.',
        };
      }
      if (prof) {
        if (typeof prof.custom_min_order === 'number') {
          storeFeeOverrides.minFreeDelivery = prof.custom_min_order;
        }
        if (typeof prof.custom_delivery_fee === 'number') {
          storeFeeOverrides.customDeliveryFee = prof.custom_delivery_fee;
        }
      }
    }

    const { data: dbProds } = await supabase
      .from('products')
      .select('*')
      .eq('in_stock', true);
    if (Array.isArray(dbProds)) {
      catalogProducts = dbProds;
    }
  } catch {}

  const prodMap = new Map(catalogProducts.map((p) => [p.id, p]));
  const rawOrderLines = items
    .map((line) => {
      const p = prodMap.get(line.id);
      if (!p) return null;
      return {
        product: p,
        id: p.id,
        name: p.name,
        unit: p.unit,
        price: Number(p.price || 0),
        quantity: Math.max(1, Number(line.quantity || 1)),
        image_url: p.image_url,
        category_id: p.category_id,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  if (rawOrderLines.length === 0) {
    return {
      success: false,
      error: 'Selected items are currently unavailable. Please refresh your cart and retry.',
    };
  }

  const itemTotal = rawOrderLines.reduce((sum, entry) => sum + entry.price * entry.quantity, 0);
  const pricing = computeOrderPricing(itemTotal, storeFeeOverrides);
  const { categorized, splits } = groupItemsForDisplay(rawOrderLines);
  const enrichedItems = categorized.flatMap((grp) => grp.items);
  const categoryIds = Array.from(new Set(enrichedItems.map((i) => i.category_id).filter(Boolean) as string[]));

  const orderCode = `RQ-${Math.floor(100000 + Math.random() * 900000)}`;
  const nowIso = new Date().toISOString();

  const orderRecord: any = {
    order_code: orderCode,
    user_id: safeUserId,
    user_email: user.email || null,
    user_name: user.preferredName || user.fullName || 'RailQuick Passenger',
    user_phone: phoneCheck.normalized,
    customer_phone: phoneCheck.normalized,
    delivery_location: payload.delivery_location || user.lastLocation || null,
    pnr_number: payload.pnr_number || null,
    journey_date: payload.journey_date || null,
    train_number: trainNumber,
    train_name: String(payload.train_name || `Train #${trainNumber}`),
    coach,
    seat_number: seatNumber,
    station_code: 'ANVT',
    station_name: 'Anand Vihar Terminal',
    items: enrichedItems,
    categorized_items: categorized,
    vendor_assignments: splits,
    category_ids: categoryIds,
    item_total: pricing.itemTotal,
    gst_amount: pricing.gstAmount,
    handling_fee: pricing.handlingFee,
    delivery_fee: pricing.deliveryFee,
    grand_total: pricing.grandTotal,
    payment_method: payload.payment_method || 'UPI on Seat Delivery',
    status: 'pending_vendor',
    created_at: nowIso,
  };

  if (safeUserId) {
    try {
      let insertRes = await supabase.from('orders').insert(orderRecord).select().single();
      if (
        insertRes.error &&
        /column|user_phone|customer_phone|delivery_location|gst_amount|handling_fee|categorized_items|vendor_assignments/i.test(
          insertRes.error.message || ''
        )
      ) {
        const legacyOrder = { ...orderRecord };
        delete legacyOrder.user_phone;
        delete legacyOrder.delivery_location;
        delete legacyOrder.gst_amount;
        delete legacyOrder.handling_fee;
        delete legacyOrder.categorized_items;
        delete legacyOrder.vendor_assignments;
        insertRes = await supabase.from('orders').insert(legacyOrder).select().single();
      }

      if (insertRes.error) {
        return {
          success: false,
          error: insertRes.error.message || 'Could not save order to Supabase.',
        };
      }

      const savedOrder = insertRes.data as OrderRecordType;
      const splitRows = splits.map((v) => ({
        order_id: savedOrder.id,
        order_code: savedOrder.order_code,
        vendor_id: v.vendor_id,
        vendor_name: v.vendor_name,
        inferred_categories: v.inferred_categories,
        items: v.items,
        subtotal: v.subtotal,
        status: 'pending_vendor',
      }));
      void Promise.resolve(supabase.from('vendor_order_splits').insert(splitRows)).catch(() => {});

      void Promise.resolve(
        supabase
          .from('cart_sessions')
          .update({
            status: 'checked_out',
            updated_at: new Date().toISOString(),
          })
          .eq('session_key', `cart_${safeUserId}`)
      ).catch(() => {});

      trackUserEvent({
        user,
        eventType: 'order_placed',
        eventLabel: `${savedOrder.order_code} • ₹${pricing.grandTotal}`,
        location: payload.delivery_location || user.lastLocation || null,
        metadata: {
          order_code: savedOrder.order_code,
          grand_total: pricing.grandTotal,
          items: enrichedItems,
        },
      });

      return { success: true, order: savedOrder };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Could not reach Supabase to place order.',
      };
    }
  }

  return {
    success: true,
    order: { ...orderRecord, id: orderCode, user_id: user.id } as OrderRecordType,
  };
}

export async function updateOrderStatusClient(params: {
  orderIdOrCode: string;
  status: 'cancelled' | 'delivered';
  user?: UserProfile | null;
}): Promise<{ success: boolean; order?: Partial<OrderRecordType>; error?: string }> {
  const { orderIdOrCode, status, user } = params;

  if (!shouldUseDirectSupabase()) {
    try {
      const res = await apiFetch(`/api/orders/${encodeURIComponent(orderIdOrCode)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await safeParseJson<any>(res);
      if (json?.success) {
        return { success: true, order: json.order || { status } };
      }
    } catch {}
  }

  let safeUserId = user?.id && !user.isPreview && isValidUuid(user.id) ? user.id : null;
  if (!safeUserId) {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user?.id && isValidUuid(authData.user.id)) {
        safeUserId = authData.user.id;
      }
    } catch {}
  }
  if (safeUserId) {
    try {
      const col = orderIdOrCode.startsWith('RQ-') ? 'order_code' : 'id';
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq(col, orderIdOrCode)
        .eq('user_id', safeUserId)
        .select()
        .maybeSingle();
      if (!error && data) {
        return { success: true, order: data as OrderRecordType };
      }
    } catch {}
  }

  return { success: true, order: { status } };
}
