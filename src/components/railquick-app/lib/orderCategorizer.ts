import type { CategorizedItemGroup, OrderItemLine, ProductItem, VendorOrderSplit } from '../types';

export const MOV_THRESHOLD = 149;
export const HANDLING_FEE = 5;
export const DELIVERY_FEE_DISCOUNTED = 5;
export const DELIVERY_FEE_STANDARD = 20;
export const GST_RATE = 0.05;

export interface PricingOverrides {
  minFreeDelivery?: number | null;
  deliveryFee?: number | null;
  discountedDeliveryFee?: number | null;
  handlingFee?: number | null;
  customDeliveryFee?: number | null;
}

export function computeOrderPricing(itemTotal: number, overrides?: PricingOverrides) {
  const movThreshold =
    typeof overrides?.minFreeDelivery === 'number' && overrides.minFreeDelivery >= 0
      ? overrides.minFreeDelivery
      : MOV_THRESHOLD;
  const baseDeliveryFee =
    typeof overrides?.deliveryFee === 'number' && overrides.deliveryFee >= 0
      ? overrides.deliveryFee
      : DELIVERY_FEE_STANDARD;
  const discountedFee =
    typeof overrides?.discountedDeliveryFee === 'number' && overrides.discountedDeliveryFee >= 0
      ? overrides.discountedDeliveryFee
      : DELIVERY_FEE_DISCOUNTED;
  const handlingFeeVal =
    typeof overrides?.handlingFee === 'number' && overrides.handlingFee >= 0
      ? overrides.handlingFee
      : HANDLING_FEE;

  const gstAmount = Math.round(itemTotal * GST_RATE);
  const handlingFee = itemTotal > 0 ? handlingFeeVal : 0;
  let deliveryFee =
    itemTotal === 0 ? 0 : itemTotal >= movThreshold ? discountedFee : baseDeliveryFee;
  if (itemTotal > 0 && typeof overrides?.customDeliveryFee === 'number' && overrides.customDeliveryFee >= 0) {
    deliveryFee = overrides.customDeliveryFee;
  }
  const grandTotal = itemTotal + gstAmount + handlingFee + deliveryFee;
  const amountToMov = Math.max(0, movThreshold - itemTotal);
  const movUnlocked = itemTotal >= movThreshold;
  return {
    itemTotal,
    gstAmount,
    handlingFee,
    deliveryFee,
    grandTotal,
    amountToMov,
    movUnlocked,
  };
}

export function inferCategoryAndVendorClient(name: string, categoryId?: string) {
  const n = name.toLowerCase();
  const c = (categoryId || '').toLowerCase();

  if (
    c.includes('med') ||
    /dolo|paracetamol|calpol|crocin|ors|electral|saridon|disprin|strepsil|eno|digene|vicks|band-aid|nasoclear|odomos|tablet|syrup/.test(n)
  ) {
    return {
      inferredCategory: 'OTC Medicines & ORS',
      vendor_id: 'vendor-anvt-pharma',
      vendor_name: 'ANVT Care Pharmacy (OTC & ORS)',
      vendor_zone: 'Main Concierge Counter',
    };
  }

  if (
    c.includes('elec') ||
    /cable|usb|type-c|power bank|powerbank|earphone|earbuds|tws|charger|adapter|lightning|iphone|lock/.test(n)
  ) {
    return {
      inferredCategory: 'Travel Tech',
      vendor_id: 'vendor-anvt-tech',
      vendor_name: 'ANVT Travel Tech Desk',
      vendor_zone: 'Platform 2 Kiosk',
    };
  }

  if (
    c.includes('water') ||
    c.includes('drink') ||
    /bisleri|water|red bull|coke|sprite|thums|aamras|juice|tropicana|amul|lassi|jaljeera|milk|soda/.test(n)
  ) {
    return {
      inferredCategory: 'Water & Hydration',
      vendor_id: 'vendor-anvt-mart',
      vendor_name: 'ANVT Platform Mart (Snacks & Water)',
      vendor_zone: 'Platform 1 Concourse',
    };
  }

  if (
    c.includes('sleep') ||
    c.includes('comfort') ||
    /pillow|eye mask|earplug|odomos|repellent|lock|padlock|bedsheet|liner/.test(n)
  ) {
    return {
      inferredCategory: 'Sleep & Berth Comfort',
      vendor_id: 'vendor-anvt-mart',
      vendor_name: 'ANVT Platform Mart (Snacks & Water)',
      vendor_zone: 'Platform 1 Concourse',
    };
  }

  if (
    c.includes('hygiene') ||
    c.includes('baby') ||
    /napkin|tissue|wipe|sanitizer|dettol|savlon|colgate|dental|whisper|pad|pampers|diaper|toilet/.test(n)
  ) {
    return {
      inferredCategory: 'Hygiene & Napkins',
      vendor_id: 'vendor-anvt-mart',
      vendor_name: 'ANVT Platform Mart (Snacks & Water)',
      vendor_zone: 'Platform 1 Concourse',
    };
  }

  return {
    inferredCategory: 'Snacks & Biscuits',
    vendor_id: 'vendor-anvt-mart',
    vendor_name: 'ANVT Platform Mart (Snacks & Water)',
    vendor_zone: 'Platform 1 Concourse',
  };
}

export function groupItemsForDisplay(
  rawItems: Array<{ product?: ProductItem; id?: string; name?: string; unit?: string; price?: number; quantity: number; image_url?: string; category_id?: string }>
): {
  categorized: CategorizedItemGroup[];
  splits: VendorOrderSplit[];
} {
  const catMap = new Map<string, CategorizedItemGroup>();
  const vMap = new Map<string, VendorOrderSplit>();

  for (const row of rawItems) {
    const p = row.product;
    const id = p?.id || row.id || '';
    const name = p?.name || row.name || 'Item';
    const unit = p?.unit || row.unit || '1 unit';
    const price = Number(p?.price ?? row.price ?? 0);
    const qty = row.quantity || 1;
    const image_url = p?.image_url || row.image_url || '/products/bisleri-1l.png';
    const category_id = p?.category_id || row.category_id || '';

    const inf = inferCategoryAndVendorClient(name, category_id);
    const line: OrderItemLine = {
      id,
      name,
      unit,
      price,
      quantity: qty,
      image_url,
      category_id,
      inferred_category: inf.inferredCategory,
      vendor_id: inf.vendor_id,
      vendor_name: inf.vendor_name,
    };

    const existingCat = catMap.get(inf.inferredCategory) || {
      category: inf.inferredCategory,
      items: [],
      subtotal: 0,
      item_count: 0,
    };
    existingCat.items.push(line);
    existingCat.item_count += qty;
    existingCat.subtotal += price * qty;
    catMap.set(inf.inferredCategory, existingCat);

    const existingVendor = vMap.get(inf.vendor_id) || {
      vendor_id: inf.vendor_id,
      vendor_name: inf.vendor_name,
      vendor_zone: inf.vendor_zone,
      inferred_categories: [],
      items: [],
      subtotal: 0,
      status: 'pending_vendor' as const,
      confirmed_at: null,
    };
    if (!existingVendor.inferred_categories.includes(inf.inferredCategory)) {
      existingVendor.inferred_categories.push(inf.inferredCategory);
    }
    existingVendor.items.push(line);
    existingVendor.subtotal += price * qty;
    vMap.set(inf.vendor_id, existingVendor);
  }

  return {
    categorized: Array.from(catMap.values()),
    splits: Array.from(vMap.values()),
  };
}
