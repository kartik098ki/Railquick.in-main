import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Package,
  Phone,
  Share2,
  ShoppingBag,
  TrainFront,
  UserCheck,
  Headphones,
  MessageCircle,
  Loader2,
  XCircle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import type { AppTheme, JourneyContext, OrderRecord, ProductItem } from '../types';
import { shareContentNative } from '../lib/supabase';
import { updateOrderStatusClient } from '../lib/ordersClient';

interface BlinkitOrderTrackerProps {
  theme: AppTheme;
  order: OrderRecord;
  siblingOrders?: OrderRecord[];
  journey?: JourneyContext;
  products?: ProductItem[];
  onClose: () => void;
  onSelectOrder?: (order: OrderRecord) => void;
  onOpenContact?: () => void;
  onOpenVendorPortal?: () => void;
  onOrderUpdated?: (order: OrderRecord) => void;
  onQuickAddProduct?: (product: ProductItem) => void;
  primaryCtaLabel?: string;
  onPrimaryCta?: () => void;
}

export const BlinkitOrderTracker: React.FC<BlinkitOrderTrackerProps> = ({
  theme,
  order,
  siblingOrders = [],
  journey,
  products = [],
  onClose,
  onSelectOrder,
  onOpenContact,
  onOrderUpdated,
  onQuickAddProduct,
  primaryCtaLabel = 'Back to Home Screen',
  onPrimaryCta,
}) => {
  const isDark = theme === 'dark';
  const [markingDelivered, setMarkingDelivered] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [itemsExpanded, setItemsExpanded] = useState(false);
  const [cancelSecondsLeft, setCancelSecondsLeft] = useState<number>(0);
  const [shareCopied, setShareCopied] = useState(false);
  const [addedAdIds, setAddedAdIds] = useState<Record<string, boolean>>({});
  const [tipAmount, setTipAmount] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(`rq_tip_${order.order_code}`);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [customTipOpen, setCustomTipOpen] = useState(false);
  const [customTipText, setCustomTipText] = useState('');

  const handleSelectTip = (amt: number) => {
    const next = tipAmount === amt ? 0 : amt;
    setTipAmount(next);
    setCustomTipOpen(false);
    try {
      window.localStorage.setItem(`rq_tip_${order.order_code}`, String(next));
    } catch {}
  };

  const liveStageIdx = useMemo(() => {
    const st = String(order.status || '').toLowerCase();
    if (st === 'cancelled') return 0;
    if (st === 'delivered' || st === 'completed') return 4;
    if (st === 'at_coach') return 3;
    if (st === 'out_for_delivery' || st === 'dispatched') return 2;
    if (st === 'confirmed' || st === 'preparing' || st === 'packed') return 1;
    return 0;
  }, [order.status]);

  const isOrderReceived = liveStageIdx === 0 && String(order.status || '').toLowerCase() !== 'cancelled';

  const isCancelled = String(order.status || '').toLowerCase() === 'cancelled';
  const isDelivered = liveStageIdx === 4;

  // 10-minute self-cancellation window tracker for instant refund eligibility
  useEffect(() => {
    const computeCancelWindow = () => {
      if (isDelivered || isCancelled) {
        setCancelSecondsLeft(0);
        return;
      }
      const createdMs = Date.parse(order.created_at || '');
      if (!Number.isFinite(createdMs)) {
        setCancelSecondsLeft(0);
        return;
      }
      const expiresMs = createdMs + 10 * 60 * 1000;
      const secsLeft = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000));
      setCancelSecondsLeft(secsLeft);
    };
    computeCancelWindow();
    const timer = setInterval(computeCancelWindow, 1000);
    return () => clearInterval(timer);
  }, [order.created_at, isDelivered, isCancelled]);

  const formattedCancelLeft = `${String(Math.floor(cancelSecondsLeft / 60)).padStart(2, '0')}:${String(
    cancelSecondsLeft % 60
  ).padStart(2, '0')}`;

  const anvtTimelinePt = useMemo(() => {
    const timeline = journey?.timeline || [];
    return timeline.find(
      (pt) =>
        pt.type !== 'intermediate' &&
        (pt.stationCode?.toUpperCase() === 'ANVT' ||
          pt.stationName?.toUpperCase().includes('ANAND VIHAR'))
    );
  }, [journey?.timeline]);

  const rawAnvtClock =
    anvtTimelinePt?.arrival?.actual && anvtTimelinePt.arrival.actual !== '--'
      ? anvtTimelinePt.arrival.actual
      : anvtTimelinePt?.arrival?.scheduled && anvtTimelinePt.arrival.scheduled !== '--'
      ? anvtTimelinePt.arrival.scheduled
      : journey?.serviceability?.anvtStopDetails?.arrival &&
        journey.serviceability.anvtStopDetails.arrival !== '--'
      ? journey.serviceability.anvtStopDetails.arrival
      : journey?.serviceability?.anvtStopDetails?.departure || '';

  const anvtArrival = rawAnvtClock && rawAnvtClock !== '--' ? rawAnvtClock : 'scheduled halt';
  const delayNote = anvtTimelinePt?.arrival?.delay || '';
  const [countdownLabel, setCountdownLabel] = useState<string>('');

  useEffect(() => {
    const computeCountdown = () => {
      if (order.status === 'delivered') {
        setCountdownLabel(`Delivered at Coach ${order.coach}, Seat ${order.seat_number}`);
        return;
      }
      if (journey?.serviceability?.anvtStatus === 'current') {
        setCountdownLabel(`At ${order.station_code} Platform • Dispatching Now`);
        return;
      }
      const match = String(anvtArrival).match(/(\d{1,2}):(\d{2})/);
      if (!match) {
        setCountdownLabel(`Scheduled for ${order.station_code} Halt`);
        return;
      }
      const now = new Date();
      const target = new Date(now);
      target.setHours(Number(match[1]), Number(match[2]), 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
      const hrs = Math.floor(diffSec / 3600);
      const mins = Math.floor((diffSec % 3600) / 60);
      const secs = diffSec % 60;
      const pad = (n: number) => String(n).padStart(2, '0');
      const clockTag = `${match[1].padStart(2, '0')}:${match[2]}`;
      const timerStr =
        hrs > 0 ? `${hrs}h ${pad(mins)}m ${pad(secs)}s` : `${pad(mins)}m ${pad(secs)}s`;
      const delaySuffix =
        delayNote && delayNote !== '--' && !delayNote.toLowerCase().includes('on time')
          ? ` (${delayNote})`
          : '';
      setCountdownLabel(`${order.station_code} @ ${clockTag}${delaySuffix} • In ${timerStr}`);
    };

    computeCountdown();
    const timer = setInterval(computeCountdown, 1000);
    return () => clearInterval(timer);
  }, [
    anvtArrival,
    delayNote,
    journey?.serviceability?.anvtStatus,
    order.coach,
    order.seat_number,
    order.station_code,
    order.status,
  ]);

  const safeItems = useMemo(
    () => (Array.isArray(order?.items) ? order.items : []),
    [order?.items]
  );

  const totalItemsCount = useMemo(
    () => safeItems.reduce((s, it) => s + (it.quantity || 1), 0),
    [safeItems]
  );

  // Strict Stage-Matched Photo Card: shows ONLY the active status photo (no future stage leaks!)
  const stageVisual = useMemo(() => {
    if (isCancelled) {
      return {
        backdrop: '/assets/tracking-preparing.jpg',
        fallback: '/assets/pnr-hero.jpg',
        stageTag: 'Order Cancelled',
        title: `Order ${order.order_code} cancelled — full UPI refund initiated`,
      };
    }
    if (liveStageIdx === 4) {
      return {
        backdrop: '/assets/tracking-delivered.jpg',
        fallback: '/assets/pnr-hero.jpg',
        stageTag: 'Order Delivered',
        title: `Handed over to Coach ${order.coach}, Seat ${order.seat_number}`,
      };
    }
    if (liveStageIdx >= 2) {
      return {
        backdrop: '/assets/tracking-dispatched.jpg',
        fallback: '/assets/tracking-packed.jpg',
        stageTag: liveStageIdx === 3 ? 'At Your Coach' : 'Runner Dispatched to Platform',
        title: `Runner arriving with Coach ${order.coach}, Seat ${order.seat_number} delivery`,
      };
    }
    if (liveStageIdx === 1) {
      return {
        backdrop: '/assets/tracking-packed.jpg',
        fallback: '/assets/tracking-preparing.jpg',
        stageTag: 'Packing Order',
        title: `Packing ${safeItems.length} item${safeItems.length > 1 ? 's' : ''} cleanly at ${order.station_code}`,
      };
    }
    return {
      backdrop: '/assets/tracking-preparing.jpg',
      fallback: '/assets/tracking-packed.jpg',
      stageTag: 'Order Received',
      title: `Order received at ${order.station_code} hub for #${order.train_number}`,
    };
  }, [
    isCancelled,
    liveStageIdx,
    order.order_code,
    order.coach,
    order.seat_number,
    order.station_code,
    safeItems.length,
    order.train_number,
  ]);

  const stageInfo = [
    {
      headline: 'Order Received',
      sub: `Queued at ANVT for ${order.train_name} • ${order.station_code}`,
      eta: anvtArrival !== 'scheduled halt' ? `Halt ${anvtArrival}` : 'At ANVT Halt',
    },
    {
      headline: 'Order Confirmed • Packing Started',
      sub: `Timed 20 mins before ${order.station_code} arrival (${anvtArrival})`,
      eta: anvtArrival !== 'scheduled halt' ? `At ${anvtArrival}` : 'Synced to GPS',
    },
    {
      headline: 'Train Arrived at ANVT • Runner Ready',
      sub: 'Runner heading straight toward your coach position',
      eta: 'Arriving soon',
    },
    {
      headline: 'Runner Inside Your Coach',
      sub: `Delivering to Coach ${order.coach}, Seat ${order.seat_number}`,
      eta: '2 mins away',
    },
    {
      headline: 'Delivered to Your Seat',
      sub: 'Enjoy your journey with RailQuick!',
      eta: 'Delivered',
    },
  ][liveStageIdx];

  const milestones = [
    {
      title: 'Order received',
      sub: `${order.order_code} • ${order.payment_method}`,
      Icon: CheckCircle2,
    },
    {
      title: 'Packing your items at ANVT',
      sub: `Timed 20m prior to ANVT halt (${anvtArrival})`,
      Icon: Package,
    },
    {
      title: 'Runner dispatched to platform',
      sub: `Tracking #${order.train_number} towards ${order.station_code}`,
      Icon: TrainFront,
    },
    {
      title: `Handover at Coach ${order.coach}, Seat ${order.seat_number}`,
      sub: 'Delivered directly to your seat',
      Icon: UserCheck,
    },
  ];

  const handleMarkDelivered = async () => {
    if (markingDelivered || isDelivered) return;
    setMarkingDelivered(true);
    try {
      const targetId = order.id || order.order_code;
      const json = await updateOrderStatusClient({ orderIdOrCode: targetId, status: 'delivered' });
      if (json.success && onOrderUpdated) {
        onOrderUpdated({ ...order, ...(json.order || {}), status: 'delivered' });
      } else if (onOrderUpdated) {
        onOrderUpdated({ ...order, status: 'delivered' });
      }
    } catch {
      onOrderUpdated?.({ ...order, status: 'delivered' });
    } finally {
      setMarkingDelivered(false);
    }
  };

  const handleCancelOrder = async () => {
    if (cancellingOrder || isDelivered || isCancelled || cancelSecondsLeft <= 0) return;
    setCancellingOrder(true);
    try {
      const targetId = order.id || order.order_code;
      const json = await updateOrderStatusClient({ orderIdOrCode: targetId, status: 'cancelled' });
      if (json.success && onOrderUpdated) {
        onOrderUpdated({ ...order, ...(json.order || {}), status: 'cancelled' });
      } else if (onOrderUpdated) {
        onOrderUpdated({ ...order, status: 'cancelled' });
      }
      setConfirmCancelOpen(false);
    } catch {
      onOrderUpdated?.({ ...order, status: 'cancelled' });
      setConfirmCancelOpen(false);
    } finally {
      setCancellingOrder(false);
    }
  };

  const handleShareTracking = async () => {
    const text = `Tracking RailQuick Order ${order.order_code} on ${order.train_name} (${order.train_number}) — Coach ${order.coach}, Seat ${order.seat_number} arriving at ${order.station_code}.`;
    try {
      await shareContentNative({
        title: `RailQuick Order ${order.order_code}`,
        text,
      });
    } catch {}
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {}
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2200);
  };

  return (
    <div
      className={`min-h-dvh w-full max-w-[440px] sm:max-w-[430px] mx-auto overflow-x-clip flex flex-col justify-between ${
        isDark ? 'bg-[#0C0F14] text-white' : 'bg-[#F3F5F7] text-[#0F172A]'
      }`}
    >
      <div>
        {/* Authentic Blinkit Solid Header (Emerald for Active/Delivered, Clean Rose for Cancelled) */}
        <div
          className={`${
            isCancelled
              ? 'bg-[#B91C1C]'
              : 'bg-[#0C831F]'
          } text-white px-4 pt-safe-3.5 pb-5 rounded-b-[24px] shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xs flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wide bg-black/20 px-3 py-1 rounded-full">
              {isCancelled ? (
                <XCircle className="w-3.5 h-3.5 text-rose-200" />
              ) : isDelivered ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#86EFAC]" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
              )}
              {isCancelled ? 'Cancelled' : isDelivered ? 'Order Delivered' : `Order #${order.order_code}`}
            </span>
            <button
              type="button"
              onClick={handleShareTracking}
              aria-label="Share tracking link"
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xs flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              title="Share Order Status"
            >
              {shareCopied ? <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
          {shareCopied && (
            <div className="mt-2 flex justify-center">
              <span className="px-3 py-1 rounded-full bg-white text-[#0C831F] text-[10.5px] font-black shadow-sm">
                Order status copied to share ✓
              </span>
            </div>
          )}

          <div className="mt-3 text-center px-2">
            <motion.h2
              initial={{ y: 5, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-[19px] font-black tracking-tight leading-snug"
            >
              {isCancelled
                ? `Order ${order.order_code} Cancelled`
                : isDelivered
                ? `Delivered to Coach ${order.coach}, Seat ${order.seat_number}`
                : stageInfo.headline}
            </motion.h2>
            <div className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/15 text-[11.5px] font-bold text-white/95">
              <Clock className="w-3.5 h-3.5 shrink-0 opacity-90" />
              <span>
                {isCancelled
                  ? `Full UPI refund of ₹${order.grand_total} initiated`
                  : countdownLabel || stageInfo.eta}
              </span>
            </div>
            <p className="mt-1.5 text-[11.5px] font-semibold text-white/85 truncate">
              {order.train_name} (#{order.train_number}) • Coach {order.coach}, Seat {order.seat_number}
            </p>
          </div>
        </div>

        <div className="px-4 mt-3.5 space-y-3.5 pb-6">
          {/* Unified Bundled ANVT Arrival Card when multiple active orders share the halt */}
          {siblingOrders.length > 0 && !isCancelled && (
            <div
              className={`rounded-[22px] border p-3.5 space-y-2.5 shadow-xs ${
                isDark
                  ? 'bg-[#111F17] border-emerald-500/30 text-white'
                  : 'bg-white border-emerald-200/90 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#0C831F] shrink-0" />
                  <p className="text-[12.5px] font-black tracking-tight truncate">
                    Arriving Together at {order.station_code}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-black text-[#0C831F] bg-emerald-500/12 px-2.5 py-0.5 rounded-full">
                  {siblingOrders.length + 1} Orders
                </span>
              </div>
              <p className={`text-[11.5px] font-semibold leading-snug ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Both deliveries are packed and handed over together at Coach {order.coach}, Seat {order.seat_number}.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[order, ...siblingOrders].map((ordItem) => {
                  const isCurrentOrd = ordItem.order_code === order.order_code;
                  return (
                    <button
                      key={ordItem.order_code}
                      type="button"
                      onClick={() => !isCurrentOrd && onSelectOrder?.(ordItem)}
                      className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer transition-colors ${
                        isCurrentOrd
                          ? 'bg-[#0C831F] border-[#075813] text-white shadow-2xs'
                          : isDark
                          ? 'bg-white/8 border-white/12 text-emerald-300 hover:bg-white/12'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      {ordItem.order_code} • ₹{ordItem.grand_total}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clean Native Progress Stepper Card (Blinkit Style) */}
          <div
            className={`rounded-[22px] border p-4 space-y-3.5 ${
              isDark ? 'bg-[#141923] border-white/[0.08]' : 'bg-white border-slate-200/80 shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className={`text-[13.5px] font-black tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {isCancelled
                    ? `Cancelled • Refund of ₹${order.grand_total} initiated`
                    : 'Delivery Progress'}
                </p>
                {!isCancelled && (
                  <p className="text-[11px] font-semibold text-slate-400 mt-0.5 truncate">
                    {stageInfo.sub}
                  </p>
                )}
              </div>
              <span className="text-[11px] font-extrabold text-[#0C831F] bg-emerald-500/12 px-2.5 py-1 rounded-lg shrink-0">
                {order.order_code}
              </span>
            </div>

            {!isCancelled && (
              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-slate-100'}`}>
                <div
                  className="h-full bg-[#0C831F] rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(18, ((liveStageIdx + 1) / 4) * 100))}%` }}
                />
              </div>
            )}

            {isCancelled ? (
              <div className="rounded-xl bg-rose-500/10 border border-rose-400/25 p-3 flex items-center gap-2.5 text-rose-500 text-xs font-bold">
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>
                  Refund of ₹{order.grand_total} via {order.payment_method} has been initiated cleanly.
                </span>
              </div>
            ) : (
              milestones.map((m, i) => {
                const completed = i <= liveStageIdx;
                const isCurrent = i === liveStageIdx;
                const Icon = m.Icon;
                return (
                  <div key={m.title} className="flex items-start gap-3 relative">
                    {i < milestones.length - 1 && (
                      <span
                        className={`absolute left-[13px] top-7 bottom-[-14px] w-[2px] ${
                          i < liveStageIdx
                            ? 'bg-[#0C831F]'
                            : isDark
                            ? 'bg-white/10'
                            : 'bg-slate-200'
                        }`}
                      />
                    )}
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 relative z-10 ${
                        completed
                          ? 'bg-[#0C831F] text-white'
                          : isDark
                          ? 'bg-white/10 text-slate-400 border border-white/10'
                          : 'bg-slate-100 text-slate-400'
                      } ${isCurrent ? 'ring-3 ring-[#0C831F]/25' : ''}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[12.5px] font-extrabold leading-tight ${
                          completed
                            ? isDark
                              ? 'text-white'
                              : 'text-slate-900'
                            : isDark
                            ? 'text-slate-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {m.title}
                      </p>
                      <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{m.sub}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Strict Stage-Exact Tracking Photo (Shows ONLY current order stage) */}
          {!isCancelled && (
            <div
              className={`rounded-[22px] overflow-hidden border shadow-2xs relative h-[156px] ${
                isDark ? 'bg-[#11161E] border-white/10' : 'bg-[#0F172A] border-slate-200'
              }`}
            >
              <img
                key={stageVisual.backdrop}
                src={stageVisual.backdrop}
                alt={stageVisual.stageTag}
                onError={(e) => {
                  if (
                    stageVisual.fallback &&
                    e.currentTarget.src !== window.location.origin + stageVisual.fallback
                  ) {
                    e.currentTarget.src = stageVisual.fallback;
                  }
                }}
                className="w-full h-full object-cover transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />

              <div className="absolute inset-0 z-20 p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-black tracking-tight shadow-2xs ${
                      isDelivered
                        ? 'bg-[#22C55E] text-[#052E16]'
                        : 'bg-white/95 text-[#0F172A]'
                    }`}
                  >
                    {stageVisual.stageTag}
                  </span>
                  <span className="text-[10px] font-bold text-white/95 bg-black/45 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
                    #{order.train_number} • {order.station_code}
                  </span>
                </div>

                <p className="text-[13px] font-extrabold leading-snug line-clamp-2 drop-shadow-xs">
                  {stageVisual.title}
                </p>
              </div>
            </div>
          )}

          {/* Dynamic Stage-Aware Partner / Packing Hub Card + Runner Appreciation Tip Card */}
          <div
            className={`rounded-[22px] border p-4 space-y-3.5 ${
              isDark ? 'bg-[#161B24] border-white/[0.08]' : 'bg-white border-slate-200/80 shadow-xs'
            }`}
          >
            {/* Row 1: Stage-Matched Packing Hub vs Assigned Delivery Partner Profile */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border ${
                    liveStageIdx <= 1
                      ? 'bg-emerald-50 border-emerald-200 text-[#0C831F]'
                      : 'bg-emerald-50 border-emerald-200 text-[#0C831F]'
                  }`}
                >
                  {liveStageIdx <= 1 ? (
                    <Package className="w-5 h-5" />
                  ) : (
                    <UserCheck className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-black leading-tight truncate">
                    {isOrderReceived
                      ? 'Order Received at ANVT Hub'
                      : liveStageIdx === 1
                      ? 'Packing at ANVT Hub'
                      : liveStageIdx === 4
                      ? 'Delivered by Rohit'
                      : "I'm Rohit, your delivery partner"}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                    {liveStageIdx <= 1
                      ? `Coach ${order.coach}, Seat ${order.seat_number} • ${order.station_code} Halt`
                      : `Verified Platform Partner • ANVT`}
                  </p>
                </div>
              </div>
              <a
                href="tel:+918882779769"
                className="w-9 h-9 rounded-full bg-emerald-50 text-[#0C831F] border border-emerald-200 flex items-center justify-center shrink-0"
                title="Call Runner Desk"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>

            <div
              className={`rounded-xl px-3 py-2 text-[11.5px] font-bold leading-snug ${
                isDark
                  ? 'bg-emerald-500/12 text-emerald-300'
                  : 'bg-[#E9F9EE] text-[#0C831F]'
              }`}
            >
              {isOrderReceived
                ? `Order received for Coach ${order.coach}, Seat ${order.seat_number}. Packing begins ahead of ${order.station_code}.`
                : liveStageIdx === 1
                ? `Preparing your order ahead of ${order.station_code} arrival`
                : liveStageIdx === 4
                ? `Order delivered straight to Coach ${order.coach}, Seat ${order.seat_number}`
                : `Order picked up and heading to Coach ${order.coach}, Seat ${order.seat_number}`}
            </div>

            {/* Optional Tip Strip for Delivery Runner (₹10, ₹20 Most Tipped, ₹30, Other) */}
            <div
              className={`pt-3 border-t ${
                isDark ? 'border-white/[0.08]' : 'border-slate-100'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div>
                  <p className="text-[12.5px] font-black leading-tight">
                    Delivering straight to your seat!
                  </p>
                  <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                    Thank them by leaving a small tip
                  </p>
                </div>
                {tipAmount > 0 && (
                  <span className="shrink-0 text-[10.5px] font-black bg-[#0C831F] text-white px-2.5 py-0.5 rounded-full">
                    ₹{tipAmount} Tip Added
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[10, 20, 30].map((amt) => {
                  const active = tipAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleSelectTip(amt)}
                      className={`relative py-2 rounded-xl border text-center cursor-pointer transition-all active:scale-95 ${
                        active
                          ? 'bg-emerald-50 border-[#0C831F] text-[#0C831F] ring-1 ring-[#0C831F]/30 shadow-xs'
                          : isDark
                          ? 'bg-[#0F131A] border-white/10 text-slate-200'
                          : 'bg-white border-slate-200 text-slate-800 shadow-2xs'
                      }`}
                    >
                      <span className="block text-[12px] font-black">₹{amt}</span>
                      {amt === 20 && (
                        <span className="block text-[7.5px] font-black uppercase tracking-wider text-[#0C831F] mt-0.5">
                          Most Tipped
                        </span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setCustomTipOpen((v) => !v)}
                  className={`py-2 rounded-xl border text-center cursor-pointer transition-all active:scale-95 ${
                    customTipOpen || (tipAmount > 0 && ![10, 20, 30].includes(tipAmount))
                      ? 'bg-emerald-50 border-[#0C831F] text-[#0C831F]'
                      : isDark
                      ? 'bg-[#0F131A] border-white/10 text-slate-200'
                      : 'bg-white border-slate-200 text-slate-800 shadow-2xs'
                  }`}
                >
                  <span className="block text-[11.5px] font-black">
                    {tipAmount > 0 && ![10, 20, 30].includes(tipAmount)
                      ? `₹${tipAmount}`
                      : 'Other'}
                  </span>
                </button>
              </div>

              {customTipOpen && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={customTipText}
                    onChange={(e) => setCustomTipText(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    inputMode="numeric"
                    placeholder="Enter ₹ tip (e.g. 50)"
                    className={`flex-1 h-9 rounded-xl border px-3 text-xs font-bold focus:outline-none focus:border-[#0C831F] ${
                      isDark
                        ? 'bg-[#0C0F14] border-white/15 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Number(customTipText || 0);
                      if (val > 0) handleSelectTip(val);
                      setCustomTipOpen(false);
                    }}
                    className="h-9 px-3.5 rounded-xl bg-[#0C831F] text-white text-xs font-black cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* One-Click Expandable Ordered Items & Blinkit Bill Card */}
          <div
            className={`rounded-[22px] border overflow-hidden ${
              isDark ? 'bg-[#141923] border-white/[0.1] shadow-lg' : 'bg-white border-slate-200/80 shadow-xs'
            }`}
          >
            <button
              type="button"
              onClick={() => setItemsExpanded((v) => !v)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center -space-x-2 shrink-0">
                  {safeItems.slice(0, 3).map((it, i) => (
                    <div
                      key={`${it.id}-${i}`}
                      className="w-9 h-9 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-2xs"
                    >
                      <img src={it.image_url} alt={it.name} className="w-full h-full object-contain" />
                    </div>
                  ))}
                </div>
                <div className="min-w-0">
                  <p className={`text-[13.5px] font-black leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'} in your order
                  </p>
                  <p className="text-[11px] font-semibold text-slate-400 mt-0.5 truncate">
                    Tap to {itemsExpanded ? 'hide' : 'view'} items &amp; bill details • ₹{order.grand_total}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-black text-[#0C831F] bg-emerald-500/12 px-2.5 py-1 rounded-full">
                  {itemsExpanded ? 'Hide' : 'View'}
                </span>
                {itemsExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </button>

            <AnimatePresence>
              {itemsExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className={`overflow-hidden border-t ${isDark ? 'border-white/[0.08]' : 'border-slate-100'}`}
                >
                  <div className="p-4 pt-3 space-y-3">
                    <div className="space-y-2">
                      {safeItems.map((it) => (
                        <div
                          key={it.id}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl border ${
                            isDark
                              ? 'bg-[#1C2230] border-white/[0.08]'
                              : 'bg-[#F8FAFC] border-slate-200/80'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center p-1 shrink-0">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={it.image_url}
                              alt={it.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-[12.5px] font-extrabold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              {it.name}
                            </p>
                            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
                              Qty {it.quantity} • {it.unit}
                            </p>
                          </div>
                          <span
                            className={`text-[12.5px] font-black shrink-0 px-2.5 py-1 rounded-lg ${
                              isDark ? 'bg-[#11151E] text-emerald-300' : 'bg-white text-slate-900 border border-slate-200/70'
                            }`}
                          >
                            ₹{it.price * it.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div
                      className={`rounded-2xl p-3.5 space-y-1.5 border text-xs ${
                        isDark
                          ? 'bg-[#0F141D] border-white/10'
                          : 'bg-[#F8FAFC] border-slate-200/80'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 pb-1.5 mb-1 border-b border-dashed border-slate-400/25">
                        <Receipt className="w-3.5 h-3.5 text-[#0C831F]" />
                        <span className="font-black text-[12px]">Bill details</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Items total</span>
                        <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>₹{order.item_total}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>GST (5%)</span>
                        <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          ₹{order.gst_amount ?? Math.round(order.item_total * 0.05)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Handling charge</span>
                        <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>₹{order.handling_fee ?? 5}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Delivery charge</span>
                        <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>₹{order.delivery_fee}</span>
                      </div>
                      <div className="pt-2 border-t border-dashed border-slate-400/25 flex items-center justify-between">
                        <div>
                          <p className={`text-xs font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>Grand total</p>
                          <p className="text-[10px] font-semibold text-slate-400">{order.payment_method}</p>
                        </div>
                        <span className="text-[16px] font-black text-[#0C831F]">₹{order.grand_total}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Need Help / Direct Contact Desk Card inside Live Order Tracker */}
          <div
            className={`rounded-[22px] border p-4 space-y-3 ${
              isDark ? 'bg-[#161B24] border-white/[0.08]' : 'bg-white border-slate-200/80 shadow-xs'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-[#0C831F] flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[13px] font-black leading-tight">Need help with this order?</p>
                <p className="text-[11px] text-slate-400">
                  Instant support for train delay, coach change or items
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onOpenContact) {
                  onOpenContact();
                } else {
                  window.open(
                    `https://wa.me/918882779769?text=${encodeURIComponent(
                      `Hi RailQuick Support, need help with order ${order.order_code} on #${order.train_number} (Coach ${order.coach}, Seat ${order.seat_number})`
                    )}`,
                    '_blank',
                    'noopener,noreferrer'
                  );
                }
              }}
              className="w-full py-2.5 px-3.5 rounded-xl bg-[#0C831F]/12 hover:bg-[#0C831F]/18 border border-[#0C831F]/30 text-[#0C831F] text-xs font-black flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Contact Support</span>
            </button>

            {/* Structured Order Cancellation Row inside Need Help */}
            {!isDelivered && !isCancelled && (
              <div className={`pt-3 border-t ${isDark ? 'border-white/[0.08]' : 'border-slate-100'}`}>
                {cancelSecondsLeft > 0 ? (
                  confirmCancelOpen ? (
                    <div
                      className={`rounded-2xl border p-3.5 space-y-2.5 ${
                        isDark ? 'bg-rose-950/35 border-rose-500/35' : 'bg-rose-50/90 border-rose-200'
                      }`}
                    >
                      <p className="text-[12px] font-extrabold text-rose-500 leading-snug">
                        Cancel {order.order_code}? Full ₹{order.grand_total} UPI refund processes immediately.
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={cancellingOrder}
                          onClick={handleCancelOrder}
                          className="flex-1 h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          {cancellingOrder ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                          <span>Confirm Cancel</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelOpen(false)}
                          className={`flex-1 h-9 rounded-xl text-xs font-extrabold cursor-pointer ${
                            isDark ? 'bg-white/10 text-slate-200' : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          Keep Order
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-extrabold leading-tight">
                          Need to cancel this order?
                        </p>
                        <p className="text-[10.5px] font-semibold text-slate-400 mt-0.5 tabular-nums">
                          Instant UPI refund open • {formattedCancelLeft} remaining
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelOpen(true)}
                        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer active:scale-95 transition-transform ${
                          isDark
                            ? 'bg-rose-500/12 border-rose-500/30 text-rose-300 hover:bg-rose-500/18'
                            : 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50 shadow-2xs'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )
                ) : (
                  <div
                    className={`rounded-xl px-3 py-2 text-[10.5px] font-semibold border flex items-center gap-1.5 ${
                      isDark
                        ? 'bg-white/[0.04] border-white/[0.08] text-slate-400'
                        : 'bg-slate-50 border-slate-200/80 text-slate-500'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0C831F] shrink-0" />
                    <span>Order queued for packing — contact Support above for urgent changes.</span>
                  </div>
                )}
              </div>
            )}

            {isCancelled && (
              <div className="rounded-xl px-3 py-2.5 bg-emerald-500/12 border border-emerald-500/25 text-[#0C831F] text-xs font-extrabold flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Refund of ₹{order.grand_total} initiated • Check Account → Refunds</span>
              </div>
            )}
          </div>

          {/* Authentic Brand Ad Banners Inside Order Received / Active Tracker */}
          {!isCancelled && (() => {
            const brandAds = [
              {
                id: 'coca-cola-can',
                brand: 'COCA-COLA',
                headline: 'Refresh Your Train Ride',
                sub: 'Ice-cold Coca-Cola 300ml can • Coach delivery',
                gradient: 'linear-gradient(135deg, #D90429 0%, #9E001A 100%)',
                ctaBg: 'bg-white text-[#B9001E]',
                fallbackImg: '/products/coca-cola-can.png',
                fallbackPrice: 40,
              },
              {
                id: 'kurkure-masala-munch',
                brand: 'KURKURE',
                headline: 'Chatpata Travel Crunch',
                sub: 'Masala Munch 75g pack • Crispy & fresh',
                gradient: 'linear-gradient(135deg, #EA580C 0%, #B45309 100%)',
                ctaBg: 'bg-[#FEF3C7] text-[#451A03]',
                fallbackImg: '/products/kurkure-masala-munch.png',
                fallbackPrice: 20,
              },
              {
                id: 'bisleri-1l',
                brand: 'BISLERI',
                headline: 'Stay Pure & Hydrated',
                sub: 'Sealed 1L mineral water bottle',
                gradient: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
                ctaBg: 'bg-white text-[#0369A1]',
                fallbackImg: '/products/bisleri-1l.png',
                fallbackPrice: 20,
              },
            ].map((ad) => ({
              ...ad,
              product: products.find((p) => p.id === ad.id),
            }));

            return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[12px] font-black tracking-tight">Featured On-Board Campaigns</p>
                  <span className="text-[9.5px] font-bold text-slate-400">Coach {order.coach}</span>
                </div>

                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {brandAds.map((ad) => {
                    const price = ad.product?.price ?? ad.fallbackPrice;
                    const imgSrc = ad.product?.image_url || ad.fallbackImg;
                    const isAdded = Boolean(addedAdIds[ad.id]);
                    return (
                      <div
                        key={`ad-${ad.id}`}
                        style={{ background: ad.gradient }}
                        className="shrink-0 w-[262px] rounded-[22px] p-3.5 text-white shadow-md relative overflow-hidden flex items-center justify-between gap-2.5"
                      >
                        <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/15 blur-xl" />
                        <div className="min-w-0 flex-1 relative z-10">
                          <span className="inline-block px-2 py-0.5 rounded bg-black/25 text-white/95 text-[8.5px] font-black uppercase tracking-[0.16em]">
                            {ad.brand}
                          </span>
                          <p className="mt-1.5 text-[14px] font-black leading-tight">
                            {ad.headline}
                          </p>
                          <p className="mt-0.5 text-[10px] font-medium text-white/85 line-clamp-2 leading-snug">
                            {ad.sub}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              if (ad.product && onQuickAddProduct) {
                                onQuickAddProduct(ad.product);
                                setAddedAdIds((prev) => ({ ...prev, [ad.id]: true }));
                              } else {
                                (onPrimaryCta || onClose)();
                              }
                            }}
                            className={`mt-2.5 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10.5px] font-black shadow-sm cursor-pointer active:scale-95 transition-transform ${ad.ctaBg}`}
                          >
                            {isAdded ? `Added ✓` : `Order • ₹${price}`}
                          </button>
                        </div>
                        <img
                          loading="lazy"
                          decoding="async"
                          src={imgSrc}
                          alt={ad.brand}
                          className="w-16 h-20 object-contain shrink-0 relative z-10 drop-shadow-[0_10px_16px_rgba(0,0,0,0.45)] rotate-6"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Bottom Tactile Bistro CTA */}
      <div
        className={`sticky bottom-0 px-4 pt-3.5 pb-safe-3.5 border-t ${
          isDark ? 'bg-[#0C0F14]/95 border-white/10' : 'bg-white/95 border-slate-200'
        } backdrop-blur shadow-[0_-8px_24px_rgba(0,0,0,0.08)]`}
      >
        <motion.button
          whileTap={{ scale: 0.98, y: 2 }}
          onClick={onPrimaryCta || onClose}
          className="w-full h-[52px] rounded-[16px] bg-[#0C831F] hover:bg-[#0A6F1A] border-[1.5px] border-[#075813] border-b-[4.5px] border-b-[#04360B] active:border-b-[2px] text-white font-black text-[15px] tracking-tight flex items-center justify-center cursor-pointer shadow-[0_10px_24px_rgba(12,131,31,0.28)] transition-all"
        >
          <span>{primaryCtaLabel}</span>
        </motion.button>
      </div>
    </div>
  );
};
