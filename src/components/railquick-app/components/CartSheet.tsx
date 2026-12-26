import React, { useEffect, useLayoutEffect, useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Plus,
  Minus,
  TrainFront,
  Loader2,
  CheckCircle2,
  FileText,
  Truck,
  ShoppingBag,
  Clock,
  Share2,
  ChevronDown,
  ChevronUp,
  Navigation,
  Sparkles,
  Lock,
  ShieldCheck,
  Store,
  Receipt,
} from 'lucide-react';
import type {
  AppTheme,
  CartItem,
  JourneyContext,
  OrderRecord,
  ProductItem,
  StoreSettings,
  UserLocationInfo,
  UserProfile,
} from '../types';
import { BlinkitOrderTracker } from './BlinkitOrderTracker';
import { useBackHandler } from '../lib/backHandler';
import { shareContentNative } from '../lib/supabase';
import { createOrderClient } from '../lib/ordersClient';
import { extractIndianMobileDigits, validateIndianMobile } from '../lib/validation';
import type { AnvtCutoffState } from '../lib/anvtTimer';
import { computeOrderPricing } from '../lib/orderCategorizer';

interface CartSheetProps {
  theme: AppTheme;
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  userLocation?: UserLocationInfo | null;
  journey: JourneyContext;
  storeSettings: StoreSettings;
  anvtCutoff?: AnvtCutoffState;
  products: ProductItem[];
  cart: Record<string, CartItem>;
  onAddProduct: (product: ProductItem) => void;
  onAdd: (productId: string) => void;
  onRemove: (productId: string) => void;
  onUpdateSeat: (coach: string, seat: string) => void;
  onRequestPnrVerify?: () => void;
  onSavePhone?: (digits: string) => Promise<{ ok: boolean; error?: string }>;
  onOrderSuccess: (order: OrderRecord) => void;
  onOrderUpdated?: (order: OrderRecord) => void;
  onStoreClosedDuringCheckout: () => void;
  onRefreshStoreStatus?: () => Promise<boolean | null>;
  onBackToHome?: () => void;
  onOpenContact?: () => void;
  onOpenVendorPortal?: () => void;
  activeTrainOrdersCount?: number;
}

export const CartSheet: React.FC<CartSheetProps> = ({
  theme,
  open,
  onClose,
  user,
  userLocation,
  journey,
  storeSettings,
  anvtCutoff,
  products,
  cart,
  onAddProduct,
  onAdd,
  onRemove,
  onUpdateSeat,
  onRequestPnrVerify,
  onSavePhone,
  onOrderSuccess,
  onOrderUpdated,
  onStoreClosedDuringCheckout,
  onRefreshStoreStatus,
  onBackToHome,
  onOpenContact,
  onOpenVendorPortal,
  activeTrainOrdersCount = 0,
}) => {
  const isDark = theme === 'dark';
  const [coach, setCoach] = useState(
    journey.coach === 'Coach' || !journey.coach ? 'B2' : journey.coach.replace(/^Coach\s*/i, '')
  );
  const [cartShareCopied, setCartShareCopied] = useState(false);
  const [seat, setSeat] = useState(
    journey.seatNumber === 'Select Seat' || !journey.seatNumber ? '45' : journey.seatNumber
  );
  const [editingSeat, setEditingSeat] = useState(false);
  const [mobileInput, setMobileInput] = useState(() => extractIndianMobileDigits(user.phone || ''));
  const [editingMobile, setEditingMobile] = useState(false);
  const [savingMobile, setSavingMobile] = useState(false);
  const [chargesExpanded, setChargesExpanded] = useState(false);
  const [paymentMethod] = useState<'UPI Payment (Razorpay)'>('UPI Payment (Razorpay)');
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [showLiveTracker, setShowLiveTracker] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [upsellCat, setUpsellCat] = useState<
    'all' | 'water-drinks' | 'snacks' | 'medicines' | 'hygiene-baby' | 'sweets-treats' | 'electronics' | 'sleep-comfort'
  >('all');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const upsellSectionRef = useRef<HTMLDivElement | null>(null);
  const upsellAnchorTopRef = useRef<number | null>(null);
  const cartRef = useRef(cart);
  cartRef.current = cart;
  const [lockedUpsellIds, setLockedUpsellIds] = useState<string[]>([]);

  useEffect(() => {
    setCoach(
      journey.coach === 'Coach' || !journey.coach ? 'B2' : journey.coach.replace(/^Coach\s*/i, '')
    );
    setSeat(
      journey.seatNumber === 'Select Seat' || !journey.seatNumber ? '45' : journey.seatNumber
    );
  }, [journey.coach, journey.seatNumber]);

  useEffect(() => {
    const clean = extractIndianMobileDigits(user.phone || '');
    if (validateIndianMobile(clean).ok && !editingMobile) {
      setMobileInput(clean);
    }
  }, [user.phone, editingMobile]);

  useBackHandler(
    open,
    () => {
      if (placedOrder && showLiveTracker) {
        setPlacedOrder(null);
        setShowLiveTracker(false);
        (onBackToHome || onClose)();
        return true;
      }
      if (editingSeat) {
        setEditingSeat(false);
        return true;
      }
      onClose();
      return true;
    },
    38
  );

  // Brief celebratory confirmation flash -> opens Blinkit-style Live Tracker
  useEffect(() => {
    if (!placedOrder || showLiveTracker) return;
    const timer = setTimeout(() => setShowLiveTracker(true), 1400);
    return () => clearTimeout(timer);
  }, [placedOrder, showLiveTracker]);

  const items = Object.values(cart);
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const itemTotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const mrpTotal = items.reduce(
    (sum, i) => sum + Math.max(i.product.mrp, i.product.price) * i.quantity,
    0
  );
  const totalSavings = Math.max(0, mrpTotal - itemTotal);
  const pricing = computeOrderPricing(itemTotal, {
    minFreeDelivery: user.customMinOrder ?? storeSettings.min_free_delivery,
    deliveryFee: storeSettings.delivery_fee,
    discountedDeliveryFee: storeSettings.discounted_delivery_fee,
    handlingFee: storeSettings.handling_fee,
    customDeliveryFee: user.customDeliveryFee,
  });
  const deliveryFeeDiscount =
    itemTotal >= (user.customMinOrder ?? storeSettings.min_free_delivery ?? 149)
      ? Math.max(0, (storeSettings.delivery_fee || 20) - pricing.deliveryFee)
      : 0;
  const totalCombinedSavings = totalSavings + deliveryFeeDiscount;

  // Build stable upsell slots only when Cart opens or user switches upsell category — never evict items when qty changes!
  useEffect(() => {
    if (!open) return;
    const currentCart = cartRef.current;
    const unadded = products.filter((p) => !currentCart[p.id]);
    const added = products.filter((p) => Boolean(currentCart[p.id]));
    const orderedPool = [...unadded, ...added];

    if (upsellCat === 'all') {
      const ids = [
        'bisleri-1l',
        'kurkure-masala-munch',
        'lays-magic-masala',
        'good-day',
        'dolo-650',
        'electral-ors',
        'paper-napkins',
        'dettol-sanitizer',
        'toilet-sanitizer',
        'eye-mask-earplugs',
      ];
      const preferred = orderedPool.filter((p) => ids.includes(p.id));
      const rest = orderedPool.filter((p) => !ids.includes(p.id));
      setLockedUpsellIds([...preferred, ...rest].slice(0, 6).map((p) => p.id));
    } else {
      setLockedUpsellIds(
        orderedPool
          .filter((p) => p.category_id === upsellCat)
          .slice(0, 6)
          .map((p) => p.id)
      );
    }
  }, [open, upsellCat, products]);

  const upsells = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return lockedUpsellIds
      .map((id) => byId.get(id))
      .filter((p): p is ProductItem => Boolean(p));
  }, [lockedUpsellIds, products]);

  // Pixel-lock Before You Checkout under the user's thumb when items above expand or empty state toggles
  useLayoutEffect(() => {
    if (upsellAnchorTopRef.current === null) return;
    const container = scrollContainerRef.current;
    const upsellEl = upsellSectionRef.current;
    if (container && upsellEl) {
      const newTop = upsellEl.getBoundingClientRect().top;
      const delta = newTop - upsellAnchorTopRef.current;
      if (Math.abs(delta) > 0.5) {
        container.scrollTop += delta;
      }
    }
    upsellAnchorTopRef.current = null;
  }, [totalCount, items.length]);

  const runPinnedUpsellAction = (fn: () => void) => {
    if (upsellSectionRef.current) {
      upsellAnchorTopRef.current = upsellSectionRef.current.getBoundingClientRect().top;
    }
    fn();
  };

  const handleShareCart = async () => {
    const summary = items.map((i) => `${i.quantity}x ${i.product.name}`).join(', ');
    const trainLabel = journey.trainNumber ? `#${journey.trainNumber} ${journey.trainName}` : journey.trainName;
    const text = `My RailQuick train order (${trainLabel}): ${summary} — Total ₹${pricing.grandTotal} (incl. GST & fees)`;
    await shareContentNative({
      title: `RailQuick Cart — ${journey.trainName}`,
      text,
    });
    setCartShareCopied(true);
    window.setTimeout(() => setCartShareCopied(false), 2200);
  };

  const isPnrVerified = journey.sourceType === 'pnr' && Boolean(journey.pnr);
  const isAnvtServiceable = Boolean(journey.serviceability?.isArrivingAtAnvt);
  const showCheckoutHighDemand = isPnrVerified && isAnvtServiceable && !storeSettings.is_open;
  const phoneCheck = validateIndianMobile(mobileInput);
  const normalizedPhoneDigits = phoneCheck.digits;
  const hasValidMobile = phoneCheck.ok;
  const allowUserOrdering = user.allowOrdering !== false;
  const isOrderingBlocked =
    showCheckoutHighDemand ||
    !allowUserOrdering ||
    Boolean(anvtCutoff?.isOrderingClosed) ||
    (isPnrVerified && !isAnvtServiceable);

  const handleSaveMobileInCart = async () => {
    const check = validateIndianMobile(mobileInput);
    if (!check.ok) {
      setErrorMsg(
        check.error ||
          'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      );
      return false;
    }
    if (!onSavePhone) {
      setEditingMobile(false);
      return true;
    }
    setSavingMobile(true);
    setErrorMsg(null);
    const res = await onSavePhone(check.digits);
    setSavingMobile(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not save mobile number. Please retry.');
      return false;
    }
    setEditingMobile(false);
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!allowUserOrdering) {
      setErrorMsg('Checkout is currently paused for your account. Contact RailQuick support.');
      return;
    }
    if (anvtCutoff?.isOrderingClosed) {
      setErrorMsg(
        'Ordering portal locked — Orders close 20 mins before station arrival.'
      );
      return;
    }
    if (!hasValidMobile || editingMobile) {
      const ok = await handleSaveMobileInCart();
      if (!ok) {
        setEditingMobile(true);
        return;
      }
    }
    if (!isPnrVerified) {
      // Refresh status silently before opening PNR sheet so store-closed reflects immediately once verified
      await onRefreshStoreStatus?.();
      setErrorMsg(null);
      onRequestPnrVerify?.();
      return;
    }
    if (!isAnvtServiceable) {
      setErrorMsg(
        'We are expanding to more stations soon. Check back for delivery along this route.'
      );
      return;
    }
    const freshStoreOpen = await onRefreshStoreStatus?.();
    if (freshStoreOpen === false || !storeSettings.is_open) {
      setErrorMsg('We are currently unavailable due to high demand.');
      return;
    }
    if (!coach.trim() || !seat.trim()) {
      setEditingSeat(true);
      setErrorMsg('Please enter your Coach and Seat number for delivery.');
      return;
    }
    setPlacing(true);
    setErrorMsg(null);
    onUpdateSeat(coach.trim().toUpperCase(), seat.trim());

    const idempotencyKey = `rq_${user.id}_${journey.trainNumber}_${coach.trim()}_${items
      .map((i) => `${i.product.id}:${i.quantity}`)
      .join('_')}`;

    try {
      const res = await createOrderClient({
        user,
        payload: {
          idempotency_key: idempotencyKey,
          pnr_number: journey.pnr || undefined,
          journey_date: journey.formattedDate || undefined,
          train_number: journey.trainNumber,
          train_name: journey.trainName,
          coach: coach.trim().toUpperCase(),
          seat_number: seat.trim(),
          user_phone: `+91 ${normalizedPhoneDigits}`,
          delivery_location: userLocation || user.lastLocation || null,
          anvt_minutes_remaining: anvtCutoff?.minutesRemaining ?? undefined,
          items: items.map((i) => ({
            id: i.product.id,
            quantity: i.quantity,
          })),
          payment_method: paymentMethod,
        },
      });
      if (res.storeClosed) {
        await onRefreshStoreStatus?.();
        onStoreClosedDuringCheckout();
        setErrorMsg('We are currently unavailable due to high demand.');
        setPlacing(false);
        return;
      }
      if (!res.success || !res.order) {
        const rawErr = String(res.error || '');
        const safeErr =
          /20 min|cutoff|closed|anvt/i.test(rawErr)
            ? 'Ordering portal is closed within 20 mins of station arrival.'
            : rawErr || 'Unable to process checkout right now. Please try again.';
        setErrorMsg(safeErr);
        setPlacing(false);
        return;
      }
      setPlacedOrder(res.order);
      setShowLiveTracker(false);
      onOrderSuccess(res.order);
    } catch {
      setErrorMsg('Connection interrupted — please tap Place Order again.');
    } finally {
      setPlacing(false);
    }
  };

  const renderCartItemRow = ({ product, quantity }: CartItem) => (
    <div key={product.id} className="py-3 flex items-center gap-3">
      <div
        className={`w-[54px] h-[54px] rounded-2xl overflow-hidden flex items-center justify-center p-1.5 shrink-0 border ${
          isDark ? 'bg-[#0D1016] border-white/10' : 'bg-[#F8FAFC] border-slate-200/70'
        }`}
      >
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-contain"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-extrabold truncate">{product.name}</p>
        <p className="text-[11px] text-slate-400 font-medium">{product.unit}</p>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <div className="rq-pop flex items-center bg-[#0C831F] border-b-[3px] border-[#064E11] text-white rounded-xl overflow-hidden shadow-xs">
          <button
            onClick={() => onRemove(product.id)}
            aria-label="Decrease quantity"
            className="px-2.5 py-2 min-h-[34px] hover:bg-black/15 cursor-pointer flex items-center justify-center"
          >
            <Minus className="w-3.5 h-3.5 stroke-[2.8]" />
          </button>
          <span className="px-2 text-sm font-black tabular-nums">{quantity}</span>
          <button
            onClick={() => onAdd(product.id)}
            aria-label="Increase quantity"
            className="px-2.5 py-2 min-h-[34px] hover:bg-black/15 cursor-pointer flex items-center justify-center"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
          </button>
        </div>
        <span className="text-xs font-black">₹{product.price * quantity}</span>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/65 flex justify-center"
        >
          <motion.div
            ref={scrollContainerRef}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full max-w-[440px] sm:max-w-[430px] h-dvh flex flex-col justify-between overflow-y-auto overflow-x-clip ${
              isDark ? 'bg-[#0D1016] text-white' : 'bg-[#F4F6F8] text-[#0F172A]'
            }`}
          >
            {placedOrder && showLiveTracker ? (
              <BlinkitOrderTracker
                theme={theme}
                order={placedOrder}
                journey={journey}
                products={products}
                onQuickAddProduct={onAddProduct}
                onClose={() => {
                  setPlacedOrder(null);
                  setShowLiveTracker(false);
                  (onBackToHome || onClose)();
                }}
                onOpenContact={
                  onOpenContact
                    ? () => {
                        setPlacedOrder(null);
                        setShowLiveTracker(false);
                        onClose();
                        onOpenContact();
                      }
                    : undefined
                }
                onOrderUpdated={(upd) => {
                  setPlacedOrder(upd);
                  onOrderUpdated?.(upd);
                }}
                primaryCtaLabel="Back to Home Screen"
                onPrimaryCta={() => {
                  setPlacedOrder(null);
                  setShowLiveTracker(false);
                  (onBackToHome || onClose)();
                }}
              />
            ) : placedOrder ? (
              <div
                className={`min-h-dvh flex flex-col items-center justify-center px-6 pt-safe-5 pb-safe-5 text-center ${
                  isDark
                    ? 'bg-gradient-to-b from-[#0C2616] via-[#0D1016] to-[#0D1016]'
                    : 'bg-gradient-to-b from-[#E3FCEB] via-[#F7FBF8] to-[#FFFFFF]'
                }`}
              >
                <motion.div
                  initial={{ scale: 0, rotate: -18 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 16 }}
                  className="w-24 h-24 rounded-full bg-[#0C831F] text-white flex items-center justify-center shadow-[0_14px_34px_rgba(12,131,31,0.38)] ring-8 ring-emerald-500/15"
                >
                  <CheckCircle2 className="w-12 h-12" />
                </motion.div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[#0C831F] bg-emerald-500/15 px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  {placedOrder.order_code} • Order Received
                </span>
                <h2 className="mt-3 text-[26px] font-black tracking-tight">Order Placed!</h2>
                <p
                  className={`mt-1.5 text-[13px] max-w-[300px] leading-relaxed font-semibold ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Queued for dispatch to Coach{' '}
                  <strong className="text-[#0C831F]">
                    {placedOrder.coach}, Seat {placedOrder.seat_number}
                  </strong>
                  . Opening live tracking...
                </p>

                <div className="mt-6 w-full max-w-[280px]">
                  <motion.button
                    whileTap={{ scale: 0.97, y: 1 }}
                    onClick={() => setShowLiveTracker(true)}
                    className="w-full h-[50px] rounded-[18px] bg-[#0C831F] hover:bg-[#0A6F1A] border border-[#075813] border-b-[4px] border-b-[#05450E] text-white font-black text-[14.5px] shadow-[0_10px_24px_rgba(12,131,31,0.3)] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Navigation className="w-4 h-4 fill-white" />
                    <span>Track Order Live</span>
                  </motion.button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div
                    className={`sticky top-0 z-10 px-4 pt-safe-3.5 pb-3.5 border-b flex items-center justify-between ${
                      isDark
                        ? 'bg-[#0D1016]/95 border-white/[0.06]'
                        : 'bg-white/95 border-slate-200/70'
                    } backdrop-blur-md`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full hover:bg-black/5 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>
                      <h2 className="text-[17px] font-extrabold">Checkout</h2>
                    </div>

                    <button
                      onClick={handleShareCart}
                      className={`px-3.5 py-2 min-h-[38px] rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform ${
                        cartShareCopied
                          ? 'bg-[#0C831F] border-[#0C831F] text-white'
                          : isDark
                          ? 'bg-[#171B24] border-white/15 text-white'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {cartShareCopied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{cartShareCopied ? 'Copied' : 'Share'}</span>
                    </button>
                  </div>

                  <div className="p-3.5 space-y-3.5">
                    {/* Cart Items Card */}
                    {items.length > 0 ? (
                      <div
                        className={`rounded-[22px] border p-4 shadow-2xs ${
                          isDark
                            ? 'bg-[#161B24] border-white/[0.07]'
                            : 'bg-white border-slate-200/70'
                        }`}
                      >
                        <div className="flex items-center gap-3 pb-3 border-b border-slate-500/10">
                          <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-[#0C831F] flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-[15px] font-black leading-tight">
                              {isPnrVerified && isAnvtServiceable ? 'Delivery to your berth' : 'Delivery to your seat'}
                            </p>
                            <p className="text-xs text-slate-400 font-semibold">
                              {totalCount} {totalCount === 1 ? 'item' : 'items'} • {journey.trainName}
                            </p>
                          </div>
                        </div>

                        <div className="divide-y divide-slate-500/10">
                          {items.map(renderCartItemRow)}
                        </div>

                        {activeTrainOrdersCount > 0 && (
                          <div
                            className={`mt-2 mb-2 rounded-xl border px-3 py-2 flex items-center gap-2 text-[11px] font-bold ${
                              isDark
                                ? 'bg-sky-500/15 border-sky-400/25 text-sky-200'
                                : 'bg-sky-50 border-sky-200 text-sky-800'
                            }`}
                          >
                            <TrainFront className="w-3.5 h-3.5 shrink-0 text-sky-500" />
                            <span>
                              Delivered together with your active train order{activeTrainOrdersCount > 1 ? 's' : ''}
                            </span>
                          </div>
                        )}

                        <button
                          onClick={onClose}
                          className="w-full pt-3 border-t border-slate-500/10 text-center text-xs font-extrabold text-[#0C831F] cursor-pointer"
                        >
                          + Add more items
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`rounded-[22px] border px-5 py-7 text-center shadow-2xs ${
                          isDark
                            ? 'bg-[#161B24] border-white/[0.07]'
                            : 'bg-white border-slate-200/80'
                        }`}
                      >
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/12 text-[#0C831F] flex items-center justify-center mb-3">
                          <ShoppingBag className="w-6 h-6" />
                        </div>
                        <p className="text-[16px] font-black tracking-tight">
                          Your cart is empty
                        </p>
                        <p className="text-[12px] font-medium text-slate-400 mt-1">
                          Add essentials from quick picks below or continue browsing
                        </p>
                        <button
                          type="button"
                          onClick={onClose}
                          className="mt-4 inline-flex items-center justify-center px-5 h-[40px] rounded-xl bg-[#0C831F] hover:bg-[#0A6E1A] text-white text-xs font-black shadow-xs cursor-pointer active:scale-95 transition-transform"
                        >
                          Browse Store
                        </button>
                      </div>
                    )}

                    {/* High Demand Unavailable Banner (Shown once serviceable PNR is confirmed and store closes) */}
                    {showCheckoutHighDemand && (
                      <div
                        className={`rounded-[22px] border p-4 space-y-2 shadow-2xs ${
                          isDark
                            ? 'bg-gradient-to-br from-amber-500/15 via-amber-500/10 to-[#161B24] border-amber-400/35 text-amber-100'
                            : 'bg-gradient-to-br from-[#FFF9E6] via-[#FFF4CC] to-white border-[#F2C94C] text-[#4A3803]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                              isDark ? 'bg-amber-400/20 text-amber-300' : 'bg-[#F59E0B]/15 text-[#B45309]'
                            }`}
                          >
                            <Store className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <span className="inline-flex items-center gap-1 text-[9.5px] font-black uppercase tracking-widest opacity-80">
                              Service Notice
                            </span>
                            <h3 className="text-[14.5px] font-black leading-snug mt-0.5">
                              We are currently unavailable due to high demand
                            </h3>
                            <p className="text-[11.5px] font-semibold opacity-80 mt-1 leading-relaxed">
                              Your selected items stay saved safely in your cart — checkout will unlock automatically as soon as delivery slots reopen.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Polished Unserviceable Route Card (Shown when entered PNR runs outside active station coverage) */}
                    {isPnrVerified && !isAnvtServiceable && (
                      <div
                        className={`rounded-[24px] border p-4 space-y-3.5 shadow-2xs ${
                          isDark
                            ? 'bg-gradient-to-b from-[#1A202C] to-[#131720] border-amber-400/25'
                            : 'bg-gradient-to-b from-[#FFFDF7] to-white border-amber-200/90'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                                isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              <TrainFront className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider ${
                                  isDark
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-amber-100/90 text-amber-800'
                                }`}
                              >
                                Route Expansion in Progress
                              </span>
                              <h3 className="text-[15px] font-black leading-snug mt-1">
                                We&apos;re not live on #{journey.trainNumber} yet
                              </h3>
                              <p className="text-[11.5px] font-medium text-slate-400 mt-0.5 leading-relaxed">
                                {journey.trainName} is outside our active berth-delivery corridor right now.
                              </p>
                            </div>
                          </div>
                        </div>

                        <div
                          className={`rounded-2xl border p-3 space-y-2 ${
                            isDark ? 'bg-black/25 border-white/10' : 'bg-emerald-50/70 border-emerald-200/80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[#0C831F] flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-[#0C831F] animate-pulse" />
                              Currently Serving Live
                            </span>
                            <span className="text-[10.5px] font-black text-[#0C831F]">
                              Coach Drop • 20 Mins Halt Ready
                            </span>
                          </div>
                          <p className="text-[12px] font-extrabold leading-snug">
                            Active Hub: Delhi • Anand Vihar Terminal Corridor
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-[10.5px] font-black uppercase tracking-wider text-slate-400">
                            Coming Soon to Major Railway Hubs
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              'New Delhi (NDLS)',
                              'Kanpur (CNB)',
                              'Lucknow (LKO)',
                              'Prayagraj (PRYJ)',
                              'Varanasi (BSB)',
                              'Patna (PNBE)',
                              '+25 Stations Soon',
                            ].map((hub) => (
                              <span
                                key={hub}
                                className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${
                                  isDark
                                    ? 'bg-white/[0.06] border-white/10 text-slate-200'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                }`}
                              >
                                {hub}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRequestPnrVerify?.()}
                          className={`w-full h-10 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform ${
                            isDark
                              ? 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                              : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          <span>Check Another PNR</span>
                        </button>
                      </div>
                    )}

                    {/* Quick Upsells Before Checkout (Stays Anchored & Supports +/- Live!) */}
                    {products.length > 0 && (
                      <div ref={upsellSectionRef} className="pt-1 space-y-2.5">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[12.5px] font-black uppercase tracking-wide text-[#0C831F]">
                            Before you checkout
                          </span>
                          <span className="text-[10.5px] font-semibold text-slate-400">
                            Quick add →
                          </span>
                        </div>

                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                          {(
                            [
                              { id: 'all', label: 'All Picks' },
                              { id: 'snacks', label: 'Snacks' },
                              { id: 'water-drinks', label: 'Water & Drinks' },
                              { id: 'medicines', label: 'OTC Meds' },
                              { id: 'hygiene-baby', label: 'Hygiene' },
                              { id: 'sweets-treats', label: 'Chocolates' },
                              { id: 'electronics', label: 'Travel Tech' },
                              { id: 'sleep-comfort', label: 'Sleep & Berth' },
                            ] as const
                          ).map((tab) => {
                            const active = upsellCat === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setUpsellCat(tab.id)}
                                className={`shrink-0 inline-flex items-center px-3.5 py-1.5 min-h-[34px] rounded-full text-[11px] font-extrabold border cursor-pointer transition-all active:scale-95 ${
                                  active
                                    ? 'bg-[#0C831F] border-[#075813] text-white'
                                    : isDark
                                    ? 'bg-[#161B24] border-white/10 text-slate-300'
                                    : 'bg-white border-slate-200 text-slate-600'
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>

                        {upsells.length > 0 && (
                          <div className="grid grid-cols-3 gap-2">
                            {upsells.map((p) => {
                              const uQty = cart[p.id]?.quantity || 0;
                              return (
                                <div
                                  key={p.id}
                                  className={`rounded-2xl border p-1.5 pb-2 flex flex-col ${
                                    isDark
                                      ? 'bg-[#161B24] border-white/[0.07]'
                                      : 'bg-white border-slate-200/70 shadow-2xs'
                                  }`}
                                >
                                  <div
                                    className={`relative aspect-square rounded-xl overflow-hidden flex items-center justify-center ${
                                      isDark ? 'bg-white/[0.04]' : 'bg-slate-50'
                                    }`}
                                  >
                                    <img
                                      src={p.image_url}
                                      alt={p.name}
                                      loading="lazy"
                                      decoding="async"
                                      className="h-[78%] w-[78%] object-contain"
                                    />
                                    {uQty === 0 ? (
                                      <button
                                        type="button"
                                        onClick={() => runPinnedUpsellAction(() => onAddProduct(p))}
                                        aria-label={`Add ${p.name}`}
                                        className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-[10px] bg-white border-[1.5px] border-[#074B27] border-b-[3px] text-[#0C831F] font-black text-base leading-none flex items-center justify-center shadow-xs cursor-pointer active:scale-90 transition-transform"
                                      >
                                        +
                                      </button>
                                    ) : (
                                      <div className="absolute bottom-1.5 right-1.5 h-[28px] min-w-[68px] flex items-center justify-between bg-[#0C831F] border border-[#075813] border-b-[3px] border-b-[#05450E] text-white rounded-lg overflow-hidden shadow-xs">
                                        <button
                                          type="button"
                                          onClick={() => runPinnedUpsellAction(() => onRemove(p.id))}
                                          aria-label={`Decrease ${p.name}`}
                                          className="h-full px-1.5 flex items-center justify-center hover:bg-black/15 cursor-pointer"
                                        >
                                          <Minus className="w-2.5 h-2.5 stroke-[3]" />
                                        </button>
                                        <span className="px-1 text-[10.5px] font-black tabular-nums leading-none">
                                          {uQty}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => runPinnedUpsellAction(() => onAdd(p.id))}
                                          aria-label={`Increase ${p.name}`}
                                          className="h-full px-1.5 flex items-center justify-center hover:bg-black/15 cursor-pointer"
                                        >
                                          <Plus className="w-2.5 h-2.5 stroke-[3]" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                  <div className="mt-1.5 px-0.5">
                                    <p className="text-[10.5px] font-bold line-clamp-2 leading-tight min-h-[26px]">
                                      {p.name}
                                    </p>
                                    <p className="text-[9.5px] font-semibold text-slate-400 truncate mt-0.5">
                                      {p.unit}
                                    </p>
                                    <div className="flex items-center gap-1 mt-0.5">
                                      <span className="text-[11.5px] font-black">₹{p.price}</span>
                                      {p.mrp > p.price && (
                                        <span className="text-[9.5px] text-slate-400 line-through">
                                          ₹{p.mrp}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Authentic Blinkit-Style Bill Details + Savings Banner (Shown Only When Cart Non-Empty) */}
                    {items.length > 0 && (
                      <>
                    {totalCombinedSavings > 0 && (
                      <div
                        className={`rounded-[18px] border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                          isDark
                            ? 'bg-gradient-to-r from-sky-950/70 to-emerald-950/60 border-sky-400/25 text-sky-200'
                            : 'bg-gradient-to-r from-[#EAF2FF] to-[#EEFBF3] border-sky-200/90 text-[#1D4ED8]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Sparkles className="w-4 h-4 text-[#0C831F] shrink-0" />
                          <span className="text-[12px] font-black tracking-tight truncate">
                            You saved ₹{totalCombinedSavings} on this order
                          </span>
                        </div>
                        <span className="shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full bg-white text-[#0C831F] shadow-2xs">
                          Best Value
                        </span>
                      </div>
                    )}

                    <div
                      className={`rounded-[22px] border overflow-hidden text-xs ${
                        isDark
                          ? 'bg-[#161B24] border-white/[0.08]'
                          : 'bg-white border-slate-200/80 shadow-xs'
                      }`}
                    >
                      <div className="p-4 space-y-2.5">
                        <div className="flex items-center justify-between pb-2 border-b border-dashed border-slate-500/20">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-emerald-500/15 text-[#0C831F] flex items-center justify-center">
                              <FileText className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-[14px] font-black tracking-tight">
                              Bill details
                            </span>
                          </div>
                          {totalCombinedSavings > 0 && (
                            <span className="text-[10.5px] font-black bg-sky-500/12 text-sky-600 dark:text-sky-300 px-2.5 py-0.5 rounded-full">
                              You saved ₹{totalCombinedSavings}
                            </span>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex justify-between text-slate-500">
                            <span className="flex items-center gap-1.5 font-medium">
                              <ShoppingBag className="w-3.5 h-3.5 text-slate-400" />
                              <span>Items total ({totalCount})</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              {totalSavings > 0 && (
                                <span className="line-through text-slate-400 text-[10.5px]">₹{mrpTotal}</span>
                              )}
                              <span className={`font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                ₹{pricing.itemTotal}
                              </span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-slate-500">
                            <span className="flex items-center gap-1.5 font-medium">
                              <Truck className="w-3.5 h-3.5 text-slate-400" />
                              <span>Delivery charge</span>
                              {deliveryFeeDiscount > 0 && (
                                <span className="px-1.5 py-0.2 rounded bg-emerald-500/12 text-[#0C831F] text-[9px] font-black">
                                  Saved ₹{deliveryFeeDiscount}
                                </span>
                              )}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {deliveryFeeDiscount > 0 && (
                                <span className="line-through text-slate-400 text-[10.5px]">₹20</span>
                              )}
                              <span className={`font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                ₹{pricing.deliveryFee}
                              </span>
                            </div>
                          </div>

                          <div>
                            <button
                              type="button"
                              onClick={() => setChargesExpanded((v) => !v)}
                              className="w-full flex justify-between items-center text-slate-500 cursor-pointer"
                            >
                              <span className="flex items-center gap-1.5 font-medium">
                                <Receipt className="w-3.5 h-3.5 text-slate-400" />
                                <span className="underline decoration-dotted underline-offset-2">
                                  Handling &amp; GST taxes
                                </span>
                                <ChevronDown
                                  className={`w-3 h-3 text-slate-400 transition-transform ${
                                    chargesExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </span>
                              <span className={`font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                ₹{pricing.handlingFee + pricing.gstAmount}
                              </span>
                            </button>
                            {chargesExpanded && (
                              <div
                                className={`mt-1.5 ml-5 pl-2.5 border-l space-y-1 text-[11px] ${
                                  isDark
                                    ? 'border-white/10 text-slate-400'
                                    : 'border-slate-200 text-slate-500'
                                }`}
                              >
                                <div className="flex justify-between">
                                  <span>Handling charge</span>
                                  <span>₹{pricing.handlingFee}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>GST &amp; taxes (5%)</span>
                                  <span>₹{pricing.gstAmount}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="border-t border-dashed border-slate-500/25 pt-2.5 flex justify-between items-center text-[15px] font-black">
                          <span>Grand total</span>
                          <span className="text-[#0C831F]">₹{pricing.grandTotal}</span>
                        </div>
                      </div>

                      {totalCombinedSavings > 0 && (
                        <div
                          className={`px-4 py-2 border-t text-[11px] font-extrabold flex items-center justify-between ${
                            isDark
                              ? 'bg-sky-500/12 border-sky-400/20 text-sky-300'
                              : 'bg-[#EFF6FF] border-blue-100 text-[#1D4ED8]'
                          }`}
                        >
                          <span>Your total savings on this train order</span>
                          <span>₹{totalCombinedSavings}</span>
                        </div>
                      )}
                    </div>

                    {/* Concise Blinkit-Style Cancellation Policy */}
                    <div
                      className={`rounded-[16px] border px-3.5 py-3 space-y-1 ${
                        isDark
                          ? 'bg-[#131720] border-white/[0.06]'
                          : 'bg-white border-slate-200/80 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0C831F] shrink-0" />
                        <p className="text-[11.5px] font-black tracking-tight">
                          Cancellation Policy
                        </p>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug font-medium">
                        No cancellation once packed or within 20 mins of station arrival. Instant refund if train skips halt.
                      </p>
                    </div>

                    {errorMsg && (
                      <p className="text-xs font-semibold text-red-500 bg-red-500/10 border border-red-500/25 rounded-xl px-3 py-2">
                        {errorMsg}
                      </p>
                    )}
                      </>
                    )}
                  </div>
                </div>

                {/* Pinned Bottom Seat Strip + COD Payment + Place Order */}
                {items.length > 0 && (
                <div
                  className={`sticky bottom-0 border-t pb-safe-2.5 ${
                    isDark ? 'bg-[#12161E] border-white/[0.08]' : 'bg-white border-slate-200'
                  }`}
                >
                  {editingSeat && (
                    <div
                      className={`px-4 py-3 border-b grid grid-cols-2 gap-2.5 ${
                        isDark ? 'bg-[#161B24] border-white/10' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Coach
                        </label>
                        <input
                          value={coach}
                          onChange={(e) => setCoach(e.target.value.toUpperCase())}
                          className={`w-full h-11 rounded-xl border px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-[#0C831F] ${
                            isDark
                              ? 'bg-[#0D1016] border-white/15 text-white'
                              : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Seat Number
                        </label>
                        <input
                          value={seat}
                          onChange={(e) => setSeat(e.target.value)}
                          className={`w-full h-11 rounded-xl border px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-[#0C831F] ${
                            isDark
                              ? 'bg-[#0D1016] border-white/15 text-white'
                              : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* Passenger Contact + PNR Gate Strip */}
                  <div
                    className={`px-4 py-2.5 border-b ${
                      isDark ? 'border-white/[0.06] bg-[#151924]' : 'border-slate-100 bg-slate-50/70'
                    }`}
                  >
                    {editingMobile || !hasValidMobile ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-black text-slate-400 shrink-0">+91</span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={mobileInput}
                            onChange={(e) => {
                              setErrorMsg(null);
                              setMobileInput(extractIndianMobileDigits(e.target.value));
                            }}
                            placeholder="Enter 10-digit mobile (6-9...)"
                            className={`flex-1 min-w-0 h-9 rounded-xl border px-3 text-xs font-extrabold focus:outline-none focus:border-[#0C831F] ${
                              isDark
                                ? 'bg-[#0D1016] border-white/15 text-white'
                                : 'bg-white border-slate-200 text-slate-900'
                            }`}
                          />
                          <button
                            type="button"
                            disabled={savingMobile}
                            onClick={handleSaveMobileInCart}
                            className="shrink-0 h-9 px-3 rounded-xl bg-[#0C831F] text-white text-[11px] font-black cursor-pointer"
                          >
                            {savingMobile ? 'Saving' : 'Save'}
                          </button>
                        </div>
                        {mobileInput.length > 0 && !/^[6-9]/.test(mobileInput) && (
                          <p className="text-[10.5px] font-bold text-red-500 pl-7">
                            Indian mobile numbers must start with 6, 7, 8, or 9.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 text-[11.5px]">
                        <span className="font-bold truncate">
                          {user.preferredName || user.fullName} •{' '}
                          <span className="text-[#0C831F]">+91 {normalizedPhoneDigits}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingMobile(true)}
                          className="text-[11px] font-extrabold text-[#0C831F] cursor-pointer shrink-0"
                        >
                          Edit phone
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 ${
                      isDark ? 'border-white/[0.06]' : 'border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-[#0C831F] flex items-center justify-center shrink-0">
                        <TrainFront className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        {isPnrVerified ? (
                          isAnvtServiceable ? (
                            <>
                              <p className="text-[12px] font-extrabold truncate">
                                Delivering to <strong>Coach {coach}, Seat {seat}</strong>
                              </p>
                              <p className="text-[10.5px] text-slate-400 truncate">
                                #{journey.trainNumber} • {journey.trainName} (PNR Verified)
                              </p>
                            </>
                          ) : (
                            <>
                              <p className="text-[11.5px] font-black text-amber-500 truncate">
                                Route not live yet • Coming soon
                              </p>
                              <p className="text-[10.5px] text-slate-400 truncate">
                                #{journey.trainNumber} • Tap to try another PNR
                              </p>
                            </>
                          )
                        ) : (
                          <>
                            <p className="text-[12px] font-extrabold truncate">
                              Add your PNR to confirm Coach &amp; Seat
                            </p>
                            <p className="text-[10.5px] text-slate-400 truncate">
                              Quick 10-digit PNR check before seat dispatch
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isPnrVerified || !isAnvtServiceable) {
                          onRequestPnrVerify?.();
                        } else {
                          setEditingSeat((v) => !v);
                        }
                      }}
                      className="text-xs font-extrabold text-[#0C831F] shrink-0 cursor-pointer px-3 py-2 min-h-[36px] inline-flex items-center rounded-lg active:scale-95 transition-transform"
                    >
                      {!isPnrVerified || !isAnvtServiceable
                        ? 'Enter PNR'
                        : editingSeat
                        ? 'Done'
                        : 'Change'}
                    </button>
                  </div>

                  <div className="px-4 py-3">
                    {anvtCutoff?.isOrderingClosed ? (
                      <div
                        className={`mb-2.5 rounded-xl px-3 py-2 text-[11px] font-bold border flex items-center gap-2 ${
                          isDark
                            ? 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                            : 'bg-amber-50 border-amber-200 text-amber-800'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {anvtCutoff.hasPassedAnvt
                            ? 'Your train has departed the delivery station — portal locked.'
                            : 'Ordering portal locked — Orders close 20 mins before station arrival.'}
                        </span>
                      </div>
                    ) : showCheckoutHighDemand ? (
                      <div
                        className={`mb-2.5 rounded-xl px-3 py-2 text-[11px] font-bold border flex items-center gap-2 ${
                          isDark
                            ? 'bg-amber-500/10 border-amber-500/25 text-amber-300'
                            : 'bg-[#FFF8DF] border-[#E7C64C] text-[#6B5309]'
                        }`}
                      >
                        <Store className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          We are currently unavailable due to high demand
                        </span>
                      </div>
                    ) : !allowUserOrdering ? (
                      <div
                        className={`mb-2.5 rounded-xl px-3 py-2 text-[11px] font-bold border flex items-center gap-2 ${
                          isDark
                            ? 'bg-red-500/10 border-red-500/25 text-red-300'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Checkout paused for this account. Contact RailQuick support for help.
                        </span>
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-400 block">
                          PAY VIA UPI
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-[#0C831F]/12 text-[#0C831F] text-[10px] font-black">
                            UPI
                          </span>
                          <span className="text-[12.5px] font-extrabold truncate">
                            Razorpay Ready • ₹{pricing.grandTotal}
                          </span>
                        </div>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        disabled={placing || items.length === 0 || isOrderingBlocked}
                        onClick={handlePlaceOrder}
                        className={`shrink-0 h-[44px] min-w-[154px] rounded-xl px-4 flex items-center justify-center gap-1.5 shadow-md ${
                          isOrderingBlocked
                            ? 'bg-slate-600 border border-slate-500 border-b-[3px] border-b-slate-800 text-white cursor-not-allowed opacity-90'
                            : 'bg-[#0C831F] hover:bg-[#0A6F1A] border border-[#075813] border-b-[3px] border-b-[#05450E] text-white cursor-pointer disabled:opacity-60'
                        }`}
                      >
                        {anvtCutoff?.isOrderingClosed ? (
                          <span className="flex items-center gap-1 text-[12px] font-black">
                            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>{anvtCutoff.hasPassedAnvt ? 'Train Departed' : 'Locked (<20m)'}</span>
                          </span>
                        ) : showCheckoutHighDemand ? (
                          <span className="flex items-center gap-1 text-[11.5px] font-black">
                            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Unavailable</span>
                          </span>
                        ) : !allowUserOrdering ? (
                          <span className="flex items-center gap-1 text-[11.5px] font-black">
                            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Order Paused</span>
                          </span>
                        ) : isPnrVerified && !isAnvtServiceable ? (
                          <span className="flex items-center gap-1 text-[11.5px] font-black">
                            <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Coming Soon</span>
                          </span>
                        ) : !isPnrVerified ? (
                          <span className="text-[12.5px] font-black tracking-tight flex items-center gap-1">
                            <span>Add PNR &amp; Order</span>
                            <span>→</span>
                          </span>
                        ) : placing ? (
                          <span className="flex items-center gap-1.5 text-[12.5px] font-black">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Placing...</span>
                          </span>
                        ) : (
                          <span className="text-[13px] font-black tracking-tight flex items-center gap-1">
                            <span>Place Order</span>
                            <span>→</span>
                          </span>
                        )}
                      </motion.button>
                    </div>
                  </div>
                </div>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
