import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  User as UserIcon,
  ReceiptText,
  TrainFront,
  Headphones,
  Instagram,
  LogOut,
  ChevronRight,
  Ticket,
  FileText,
  Sun,
  Moon,
  Bell,
  Phone,
  Check,
  Loader2,
  Pencil,
  ShoppingBag,
  RotateCcw,
  ShieldCheck,
  Wallet,
  Share2,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import type { AppTheme, JourneyContext, OrderRecord, PublicConfig, UserProfile } from '../types';
import { openInstagramDirect, shareContentNative } from '../lib/supabase';
import { extractIndianMobileDigits, validateIndianMobile } from '../lib/validation';
import { LegalPolicySheet } from './LegalPolicySheet';
import { useBackHandler } from '../lib/backHandler';

interface AccountSheetProps {
  open: boolean;
  initialSubView?: 'main' | 'orders' | 'refunds';
  onClose: () => void;
  theme: AppTheme;
  allowThemeToggle?: boolean;
  onToggleTheme: (next: AppTheme) => void;
  user: UserProfile;
  journey: JourneyContext | null;
  orders: OrderRecord[];
  ordersCount: number;
  publicConfig: PublicConfig;
  onSaveProfile?: (name: string, phone: string) => Promise<{ ok: boolean; error?: string }>;
  onTrackOrder?: (order: OrderRecord) => void;
  onViewOrders: () => void;
  onViewLiveStatus: () => void;
  onSwitchTrain: () => void;
  onOpenContact: () => void;
  onSignOut: () => void;
}

export const AccountSheet: React.FC<AccountSheetProps> = ({
  open,
  initialSubView = 'main',
  onClose,
  theme,
  allowThemeToggle = true,
  onToggleTheme,
  user,
  journey,
  orders,
  ordersCount,
  publicConfig,
  onSaveProfile,
  onTrackOrder,
  onViewOrders,
  onViewLiveStatus,
  onSwitchTrain,
  onOpenContact,
  onSignOut,
}) => {
  const isDark = theme === 'dark';
  const hasEnteredTrain =
    journey?.sourceType === 'pnr' ||
    Boolean(journey?.trainNumber && journey.trainNumber !== 'Add Train / PNR');
  const [subView, setSubView] = useState<'main' | 'orders' | 'refunds'>(initialSubView);
  const cancelledOrders = orders.filter(
    (o) => String(o.status || '').toLowerCase() === 'cancelled'
  );
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [legalMode, setLegalMode] = useState<'privacy' | 'terms' | null>(null);
  const [orderAlerts, setOrderAlerts] = useState(() => {
    try {
      return window.localStorage.getItem('rq_order_alerts') !== '0';
    } catch {
      return true;
    }
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(user.fullName || '');
  const [phoneInput, setPhoneInput] = useState(extractIndianMobileDigits(user.phone || ''));
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [profileSavedToast, setProfileSavedToast] = useState(false);
  const [shareAppCopied, setShareAppCopied] = useState(false);

  useBackHandler(
    open && (subView !== 'main' || confirmLogout || editingProfile),
    () => {
      if (confirmLogout) {
        setConfirmLogout(false);
        return true;
      }
      if (editingProfile) {
        setEditingProfile(false);
        setProfileErr(null);
        return true;
      }
      if (subView !== 'main') {
        setSubView('main');
        return true;
      }
      return false;
    },
    42
  );

  useEffect(() => {
    if (!editingProfile) {
      setNameInput(user.fullName || '');
      setPhoneInput(extractIndianMobileDigits(user.phone || ''));
    }
    if (open) {
      setSubView(initialSubView);
    } else {
      setSubView('main');
      setConfirmLogout(false);
      setLegalMode(null);
      setEditingProfile(false);
      setProfileErr(null);
    }
  }, [user.phone, user.fullName, open, editingProfile, initialSubView]);

  const startEditing = () => {
    setNameInput(user.fullName || '');
    setPhoneInput(extractIndianMobileDigits(user.phone || ''));
    setProfileErr(null);
    setEditingProfile(true);
  };

  const cancelEditing = () => {
    setEditingProfile(false);
    setProfileErr(null);
  };

  const toggleAlerts = () => {
    setOrderAlerts((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('rq_order_alerts', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const handleSaveProfile = async () => {
    if (!onSaveProfile || savingProfile) return;
    const name = nameInput.trim().replace(/\s+/g, ' ');
    const phoneCheck = validateIndianMobile(phoneInput);
    if (name.length < 2) {
      setProfileErr('Please enter your name.');
      return;
    }
    if (!phoneCheck.ok) {
      setProfileErr(
        phoneCheck.error || 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      );
      return;
    }
    setSavingProfile(true);
    setProfileErr(null);
    const res = await onSaveProfile(name, phoneCheck.digits);
    setSavingProfile(false);
    if (!res.ok) {
      setProfileErr(res.error || 'Could not save. Please try again.');
      return;
    }
    setEditingProfile(false);
    setProfileSavedToast(true);
    setTimeout(() => setProfileSavedToast(false), 2400);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/60 flex justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[440px] sm:max-w-[430px] min-h-dvh overflow-y-auto overflow-x-clip flex flex-col justify-between ${
              isDark ? 'bg-[#0C0F14] text-white' : 'bg-[#F3F5F7] text-[#0F172A]'
            }`}
          >
            <div>
              {/* Blinkit / Bistro Clean Top Header (Safe-Area Aware) */}
              <div
                className={`sticky top-0 z-10 px-4 pt-safe-4 pb-4 border-b flex items-center justify-between ${
                  isDark
                    ? 'bg-[#131720]/95 border-white/[0.08]'
                    : 'bg-white/95 border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)]'
                } backdrop-blur`}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      if (subView !== 'main') setSubView('main');
                      else onClose();
                    }}
                    className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-white/10 hover:bg-white/15 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div>
                    <h2 className="text-[17px] font-black tracking-tight leading-none">
                      {subView === 'orders'
                        ? 'Your orders'
                        : subView === 'refunds'
                        ? 'Refunds & UPI status'
                        : 'Your account'}
                    </h2>
                    {subView !== 'main' && (
                      <p className="text-[11px] font-semibold text-slate-400 mt-1">
                        {subView === 'orders'
                          ? 'Track seat deliveries & past bookings'
                          : 'Instant UPI refund status & history'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {subView === 'refunds' ? (
                <div className="p-4 space-y-3.5">
                  <div
                    className={`rounded-[22px] border p-4 flex items-start gap-3 ${
                      isDark
                        ? 'bg-emerald-950/35 border-emerald-500/25 text-emerald-200'
                        : 'bg-[#F0FDF4] border-emerald-200 text-[#0C831F]'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <p className="font-black text-[13px]">Instant UPI Refund Protection</p>
                      <p className="opacity-85 mt-0.5 font-medium">
                        Cancelled orders are automatically refunded back to your source UPI handle via Razorpay within minutes.
                      </p>
                    </div>
                  </div>

                  {cancelledOrders.length === 0 ? (
                    <div
                      className={`rounded-[26px] border p-7 text-center ${
                        isDark
                          ? 'bg-[#161B24] border-white/[0.08]'
                          : 'bg-white border-slate-200/80 shadow-xs'
                      }`}
                    >
                      <div
                        className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                          isDark ? 'bg-emerald-500/15' : 'bg-emerald-50 border border-emerald-100'
                        }`}
                      >
                        <RotateCcw className="w-8 h-8 text-[#0C831F]" />
                      </div>
                      <h3 className="mt-4 text-[16.5px] font-black tracking-tight">
                        No refunds yet
                      </h3>
                      <p className="mt-1.5 text-xs font-medium text-slate-400 leading-relaxed max-w-[260px] mx-auto">
                        If an order is cancelled or undelivered due to train delays, its live UPI refund status will show here.
                      </p>
                    </div>
                  ) : (
                    cancelledOrders.map((ord) => (
                      <div
                        key={`ref-${ord.id || ord.order_code}`}
                        className={`rounded-[22px] border p-4 space-y-2.5 ${
                          isDark
                            ? 'bg-[#161B24] border-white/[0.08]'
                            : 'bg-white border-slate-200/80 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-wider text-rose-500">
                              {ord.order_code} • Refund Completed
                            </p>
                            <p className="text-[14px] font-black mt-0.5">₹{ord.grand_total}</p>
                            <p className="text-[11px] text-slate-400 font-medium">
                              #{ord.train_number} {ord.train_name} • {ord.payment_method}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-[#0C831F] border border-emerald-500/25 text-[10px] font-black">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Refunded</span>
                          </span>
                        </div>
                        <div
                          className={`pt-2 border-t flex items-center justify-between text-[11px] ${
                            isDark ? 'border-white/[0.06] text-slate-400' : 'border-slate-100 text-slate-500'
                          }`}
                        >
                          <span>Source: UPI Instant Refund</span>
                          {onTrackOrder && (
                            <button
                              type="button"
                              onClick={() => onTrackOrder(ord)}
                              className="font-black text-[#0C831F] cursor-pointer"
                            >
                              View details →
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : subView === 'orders' ? (
                <div className="p-4 space-y-3.5">
                  {orders.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-[26px] border p-7 text-center ${
                        isDark
                          ? 'bg-[#161B24] border-white/[0.08]'
                          : 'bg-white border-slate-200/80 shadow-xs'
                      }`}
                    >
                      <div
                        className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                          isDark ? 'bg-emerald-500/15' : 'bg-emerald-50 border border-emerald-100'
                        }`}
                      >
                        <ShoppingBag className="w-8 h-8 text-[#0C831F]" />
                      </div>
                      <h3 className="mt-4 text-[17px] font-black tracking-tight">
                        You didn&apos;t place an order yet
                      </h3>
                      <p className="mt-1.5 text-xs font-medium text-slate-400 leading-relaxed max-w-[260px] mx-auto">
                        Travel essentials, chilled beverages &amp; fresh cafe bites delivered to your train seat will show up here.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (journey?.serviceability?.isArrivingAtAnvt) {
                            onClose();
                            onViewOrders();
                          } else {
                            onClose();
                            onSwitchTrain();
                          }
                        }}
                        className="mt-5 px-5 py-2.5 rounded-2xl bg-[#0C831F] hover:bg-[#0A6F1A] border border-[#075813] border-b-[4px] border-b-[#05450E] active:border-b-[2px] text-white text-xs font-black cursor-pointer"
                      >
                        {journey?.serviceability?.isArrivingAtAnvt
                          ? 'Explore ANVT Store'
                          : 'Check PNR / Train Status'}
                      </button>
                    </motion.div>
                  ) : (
                    orders.map((ord) => {
                      const st = String(ord.status || '').toLowerCase();
                      const friendlyLabel =
                        st === 'pending_vendor'
                          ? 'Order Received'
                          : st === 'confirmed'
                          ? 'Packing Live'
                          : st.replace(/_/g, ' ');
                      return (
                      <div
                        key={ord.id || ord.order_code}
                        onClick={() => onTrackOrder?.(ord)}
                        className={`rounded-[22px] border p-4 space-y-2.5 ${
                          onTrackOrder ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
                        } ${
                          isDark
                            ? 'bg-[#161B24] border-white/[0.08]'
                            : 'bg-white border-slate-200/80 shadow-2xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-wider text-[#0C831F]">
                              {ord.order_code}
                            </p>
                            <p className="text-[13.5px] font-black mt-0.5">{ord.train_name}</p>
                            <p className="text-[11px] font-semibold text-slate-400">
                              Train #{ord.train_number} • Coach {ord.coach} • Seat {ord.seat_number}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase ${
                              st === 'cancelled'
                                ? 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                                : 'bg-emerald-500/15 text-[#0C831F] border-emerald-500/30'
                            }`}
                          >
                            {friendlyLabel}
                          </span>
                        </div>
                        <div
                          className={`pt-2.5 border-t flex items-center justify-between text-xs font-bold ${
                            isDark ? 'border-white/[0.06]' : 'border-slate-100'
                          }`}
                        >
                          <span className="text-slate-400">
                            {Array.isArray(ord.items) ? ord.items.reduce((s, i) => s + (i.quantity || 1), 0) : 0} items •{' '}
                            {ord.payment_method}
                          </span>
                          <span className="text-[14px] font-black">₹{ord.grand_total}</span>
                        </div>
                      </div>
                      );
                    })
                  )}
                </div>
              ) : (

              <div className="p-3.5 space-y-4">
                {/* Profile Card — Edit lives at the TOP (name + mobile number editable together) */}
                <div
                  className={`rounded-[24px] border overflow-hidden ${
                    isDark
                      ? 'bg-[#161B24] border-white/[0.08]'
                      : 'bg-white border-slate-200/80 shadow-xs'
                  }`}
                >
                  <div className="p-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-14 h-14 rounded-full bg-emerald-500/15 border-2 border-[#0C831F]/50 overflow-hidden flex items-center justify-center shrink-0">
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt={user.fullName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserIcon className="w-6 h-6 text-[#0C831F]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[17.5px] font-black truncate">{user.fullName}</h3>
                        <p className="text-xs font-medium text-slate-400 truncate mt-0.5">{user.email}</p>
                        {!editingProfile && (
                          <button
                            type="button"
                            onClick={startEditing}
                            className={`mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-extrabold px-2.5 py-0.5 rounded-full border cursor-pointer ${
                              user.phone
                                ? 'text-[#0C831F] bg-emerald-500/12 border-emerald-500/25'
                                : 'text-amber-600 bg-amber-500/10 border-amber-500/30'
                            }`}
                          >
                            <Phone className="w-3 h-3" />
                            <span>{user.phone ? extractIndianMobileDigits(user.phone) : 'Add mobile number'}</span>
                          </button>
                        )}
                      </div>
                      {!editingProfile && (
                        <button
                          type="button"
                          onClick={startEditing}
                          aria-label="Edit profile"
                          className={`shrink-0 h-8 px-3 rounded-xl border text-[11.5px] font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform ${
                            isDark
                              ? 'bg-white/10 border-white/15 text-slate-100'
                              : 'bg-white border-slate-200 text-slate-700 shadow-2xs'
                          }`}
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>

                    {editingProfile && (
                      <div className="mt-4 space-y-3">
                        <div>
                          <label className="text-[10.5px] font-black uppercase tracking-wider text-slate-400">
                            Name
                          </label>
                          <input
                            type="text"
                            value={nameInput}
                            maxLength={40}
                            autoComplete="name"
                            onChange={(e) => {
                              setProfileErr(null);
                              setNameInput(e.target.value);
                            }}
                            placeholder="Your name"
                            className={`mt-1 w-full h-11 px-3 rounded-xl border text-[13.5px] font-bold focus:outline-none focus:border-[#0C831F] ${
                              isDark
                                ? 'bg-[#0C0F14] border-white/15 text-white'
                                : 'bg-white border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="text-[10.5px] font-black uppercase tracking-wider text-slate-400">
                            Mobile number
                          </label>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            autoComplete="tel-national"
                            value={phoneInput}
                            onChange={(e) => {
                              setProfileErr(null);
                              setPhoneInput(extractIndianMobileDigits(e.target.value));
                            }}
                            placeholder="10-digit mobile number"
                            className={`mt-1 w-full h-11 px-3 rounded-xl border text-[13.5px] font-bold tracking-wide focus:outline-none focus:border-[#0C831F] ${
                              isDark
                                ? 'bg-[#0C0F14] border-white/15 text-white'
                                : 'bg-white border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                        {profileErr ||
                        (phoneInput.length > 0 && !/^[6-9]/.test(phoneInput)) ? (
                          <p className="text-[11px] font-semibold text-red-500">
                            {profileErr ||
                              'Indian mobile numbers must start with 6, 7, 8, or 9.'}
                          </p>
                        ) : null}
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className={`h-10 px-4 rounded-xl border text-xs font-black cursor-pointer ${
                              isDark
                                ? 'bg-white/10 border-white/15 text-slate-200'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={savingProfile}
                            onClick={handleSaveProfile}
                            className="flex-1 h-10 rounded-xl bg-[#0C831F] border-b-[3px] border-[#05450E] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                          >
                            {savingProfile ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Save changes</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {profileSavedToast && (
                      <p className="mt-2.5 text-[11px] font-bold text-[#0C831F]">
                        ✓ Profile updated
                      </p>
                    )}
                  </div>
                </div>

                {/* Active Journey Card — Clean Sleek Single Row */}
                {journey && journey.sourceType === 'pnr' ? (
                  <div
                    className={`rounded-[22px] px-4 py-3.5 border flex items-center justify-between gap-3 ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08]'
                        : 'bg-white border-slate-200/80 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#0C831F]/12 text-[#0C831F] flex items-center justify-center shrink-0">
                        <TrainFront className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black uppercase tracking-wider text-[#0C831F]">
                            Active PNR Journey
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            • #{journey.trainNumber}
                          </span>
                        </div>
                        <p className="text-[13.5px] font-black truncate mt-0.5">{journey.trainName}</p>
                        <p className="text-[11px] font-semibold text-slate-400 truncate">
                          Coach {journey.coach.replace(/^Coach\s*/i, '')} • Seat {journey.seatNumber}
                          {journey.pnr ? ` • PNR ${journey.pnr}` : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSwitchTrain();
                      }}
                      className={`shrink-0 text-[11.5px] font-black px-3.5 py-2 rounded-xl border cursor-pointer active:scale-95 transition-transform ${
                        isDark
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-[#4ADE80]'
                          : 'bg-emerald-50 border-emerald-200 text-[#0C831F]'
                      }`}
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div
                    className={`rounded-[22px] px-4 py-3.5 border flex items-center justify-between gap-3 ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08]'
                        : 'bg-white border-slate-200/80 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-[#0C831F]/12 text-[#0C831F] flex items-center justify-center shrink-0">
                        <TrainFront className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#0C831F]">
                          PNR Pending
                        </span>
                        <p className="text-[13px] font-black truncate mt-0.5">
                          Add PNR for Coach &amp; Seat
                        </p>
                        <p className="text-[11px] font-semibold text-slate-400 truncate">
                          {user.lastLocation?.permission === 'granted' &&
                          user.lastLocation?.label &&
                          user.lastLocation.label !== 'Express Seat Delivery'
                            ? user.lastLocation.label
                            : 'Tap Add PNR to link your train'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSwitchTrain();
                      }}
                      className={`shrink-0 text-[11.5px] font-black px-3.5 py-2 rounded-xl border cursor-pointer active:scale-95 transition-transform ${
                        isDark
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-[#4ADE80]'
                          : 'bg-emerald-50 border-emerald-200 text-[#0C831F]'
                      }`}
                    >
                      Add PNR
                    </button>
                  </div>
                )}

                {/* Blinkit-Style 4 Quick Action Tiles */}
                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => setSubView('orders')}
                    className={`rounded-[18px] border border-b-[3px] py-3 px-1.5 flex flex-col items-center gap-1.5 cursor-pointer active:scale-[0.97] transition-transform ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] border-b-black/60'
                        : 'bg-white border-slate-200/80 border-b-slate-300/80 shadow-2xs'
                    }`}
                  >
                    <div className="relative">
                      <ReceiptText className="w-5 h-5 text-[#0C831F]" />
                      {ordersCount > 0 && (
                        <span className="absolute -top-1.5 -right-2 px-1 rounded-full bg-[#0C831F] text-white text-[9px] font-black">
                          {ordersCount}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-extrabold">Orders</span>
                  </button>

                  <button
                    onClick={() => setSubView('refunds')}
                    className={`rounded-[18px] border border-b-[3px] py-3 px-1.5 flex flex-col items-center gap-1.5 cursor-pointer active:scale-[0.97] transition-transform ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] border-b-black/60'
                        : 'bg-white border-slate-200/80 border-b-slate-300/80 shadow-2xs'
                    }`}
                  >
                    <div className="relative">
                      <RotateCcw className="w-5 h-5 text-[#0C831F]" />
                      {cancelledOrders.length > 0 && (
                        <span className="absolute -top-1.5 -right-2 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black">
                          {cancelledOrders.length}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-extrabold">Refunds</span>
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onViewLiveStatus();
                    }}
                    className={`rounded-[18px] border border-b-[3px] py-3 px-1.5 flex flex-col items-center gap-1.5 cursor-pointer active:scale-[0.97] transition-transform ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] border-b-black/60'
                        : 'bg-white border-slate-200/80 border-b-slate-300/80 shadow-2xs'
                    }`}
                  >
                    <TrainFront className="w-5 h-5 text-[#0C831F]" />
                    <span className="text-[11px] font-extrabold">Live status</span>
                  </button>

                  <button
                    onClick={() => {
                      onClose();
                      onOpenContact();
                    }}
                    className={`rounded-[18px] border border-b-[3px] py-3 px-1.5 flex flex-col items-center gap-1.5 cursor-pointer active:scale-[0.97] transition-transform ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] border-b-black/60'
                        : 'bg-white border-slate-200/80 border-b-slate-300/80 shadow-2xs'
                    }`}
                  >
                    <div className="relative">
                      <Headphones className="w-5 h-5 text-[#0C831F]" />
                      <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#25D366]" />
                    </div>
                    <span className="text-[11px] font-extrabold">Help desk</span>
                  </button>
                </div>

                {/* APP APPEARANCE (White / Dark Mode Toggle) */}
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1 mb-2">
                    App appearance &amp; alerts
                  </p>
                  <div
                    className={`rounded-[22px] border divide-y overflow-hidden ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] divide-white/[0.06]'
                        : 'bg-white border-slate-200/80 divide-slate-100 shadow-2xs'
                    }`}
                  >
                    {allowThemeToggle && (
                      <div className="px-4 py-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isDark ? 'bg-white/10' : 'bg-slate-100'
                            }`}
                          >
                            {isDark ? (
                              <Moon className="w-4 h-4 text-amber-400" />
                            ) : (
                              <Sun className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <div>
                            <p className="text-[13.5px] font-extrabold">App Theme</p>
                            <p className="text-[11px] text-slate-400">
                              Switch White or Dark mode
                            </p>
                          </div>
                        </div>
                        <div
                          className={`flex p-1 rounded-xl border ${
                            isDark ? 'bg-[#0C0F14] border-white/10' : 'bg-slate-100 border-slate-200'
                          }`}
                        >
                          <button
                            onClick={() => onToggleTheme('light')}
                            className={`px-4 py-2 min-w-[68px] min-h-[36px] rounded-lg text-[11.5px] font-black cursor-pointer transition-all active:scale-95 ${
                              !isDark ? 'bg-white text-[#0C831F] shadow-2xs' : 'text-slate-400'
                            }`}
                          >
                            White
                          </button>
                          <button
                            onClick={() => onToggleTheme('dark')}
                            className={`px-4 py-2 min-w-[68px] min-h-[36px] rounded-lg text-[11.5px] font-black cursor-pointer transition-all active:scale-95 ${
                              isDark ? 'bg-[#0C831F] text-white shadow-2xs' : 'text-slate-500'
                            }`}
                          >
                            Dark
                          </button>
                        </div>
                      </div>
                    )}

                    {hasEnteredTrain && (
                      <button
                        type="button"
                        onClick={toggleAlerts}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              orderAlerts ? 'bg-emerald-500/15' : isDark ? 'bg-white/10' : 'bg-slate-100'
                            }`}
                          >
                            <Bell className={`w-4 h-4 ${orderAlerts ? 'text-[#0C831F]' : 'text-slate-400'}`} />
                          </div>
                          <div>
                            <p className="text-[13.5px] font-extrabold">ANVT Arrival Alerts</p>
                            <p className="text-[11px] text-slate-400">
                              {orderAlerts
                                ? 'Active • Runner dispatch & seat arrival updates'
                                : 'Paused • Tap to enable seat alerts'}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`w-10 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                            orderAlerts ? 'bg-[#0C831F] justify-end' : 'bg-slate-400 justify-start'
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                        </div>
                      </button>
                    )}
                  </div>
                </div>

                {/* YOUR INFORMATION */}
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1 mb-2">
                    Your information
                  </p>
                  <div
                    className={`rounded-[22px] border divide-y overflow-hidden ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] divide-white/[0.06]'
                        : 'bg-white border-slate-200/80 divide-slate-100 shadow-2xs'
                    }`}
                  >
                    <button
                      onClick={() => setSubView('orders')}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <ReceiptText className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                          <p className="text-[13.5px] font-extrabold">Your orders</p>
                          <p className="text-[11px] text-slate-400">
                            {ordersCount > 0 ? `${ordersCount} order(s)` : 'View train deliveries'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setSubView('refunds')}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <RotateCcw className="w-4 h-4 text-[#0C831F]" />
                        </div>
                        <div>
                          <p className="text-[13.5px] font-extrabold">Refunds &amp; cancellations</p>
                          <p className="text-[11px] text-slate-400">
                            {cancelledOrders.length > 0
                              ? `${cancelledOrders.length} instant UPI refund(s) tracked`
                              : 'Instant UPI refund protection active'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <Wallet className="w-4 h-4 text-[#0C831F]" />
                        </div>
                        <div>
                          <p className="text-[13.5px] font-extrabold">Payment preferences</p>
                          <p className="text-[11px] text-slate-400">
                            UPI Only • Instant Checkout Ready
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-[#0C831F] text-[10px] font-black">
                        UPI Active
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onSwitchTrain();
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <Ticket className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="text-[13.5px] font-extrabold">
                          Check another PNR or Train
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                {/* OTHER INFORMATION */}
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1 mb-2">
                    Other information
                  </p>
                  <div
                    className={`rounded-[22px] border divide-y overflow-hidden ${
                      isDark
                        ? 'bg-[#161B24] border-white/[0.08] divide-white/[0.06]'
                        : 'bg-white border-slate-200/80 divide-slate-100 shadow-2xs'
                    }`}
                  >
                    <button
                      onClick={() => {
                        onClose();
                        onOpenContact();
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <Headphones className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="text-[13.5px] font-extrabold">Contact RailQuick</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        await shareContentNative({
                          title: 'RailQuick — Essentials Delivered to Your Train Berth',
                          text: 'Order snacks, water, OTC meds & travel napkins delivered straight to your train coach seat on RailQuick!',
                        });
                        setShareAppCopied(true);
                        window.setTimeout(() => setShareAppCopied(false), 2200);
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <Share2 className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                          <p className="text-[13.5px] font-extrabold">Share RailQuick with fellow passengers</p>
                          <p className="text-[11px] text-slate-400">
                            {shareAppCopied ? 'Share message copied to clipboard ✓' : 'Send quick ordering link for train journeys'}
                          </p>
                        </div>
                      </div>
                      {shareAppCopied ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0C831F]" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-[#0C831F]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openInstagramDirect(publicConfig.instagram_url)}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <Instagram className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="text-[13.5px] font-extrabold">Get updates on Instagram</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setLegalMode('privacy')}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <FileText className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="text-[13.5px] font-extrabold">Privacy Policy</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setLegalMode('terms')}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isDark ? 'bg-white/10' : 'bg-slate-100'
                          }`}
                        >
                          <ReceiptText className="w-4 h-4 text-slate-500" />
                        </div>
                        <span className="text-[13.5px] font-extrabold">Terms &amp; Conditions</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>
              </div>
              )}
            </div>

            <div className="p-3.5 pb-safe-6 space-y-3">
              {subView === 'main' && (
                <button
                  onClick={() => setConfirmLogout(true)}
                  className={`w-full rounded-[20px] border px-4 py-3.5 flex items-center justify-between text-left cursor-pointer ${
                    isDark
                      ? 'bg-[#161B24] border-white/[0.08] hover:bg-red-500/10'
                      : 'bg-white border-slate-200/80 hover:bg-red-50/60 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                      <LogOut className="w-4 h-4 text-red-500" />
                    </div>
                    <span className="text-[14px] font-extrabold text-red-500">Log out</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              )}
              <p className="text-center text-[11px] font-bold text-slate-400">
                RailQuick • Version 1.0
              </p>
            </div>

            <LegalPolicySheet mode={legalMode} onClose={() => setLegalMode(null)} />

            {/* Confirm Log Out Dialog */}
            <AnimatePresence>
              {confirmLogout && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-5"
                  onClick={() => setConfirmLogout(false)}
                >
                  <motion.div
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                    className={`w-full max-w-[330px] rounded-[26px] border p-5 shadow-2xl ${
                      isDark
                        ? 'bg-[#161B24] border-white/10 text-white'
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-red-500/12 text-red-500 flex items-center justify-center mb-3">
                      <LogOut className="w-5 h-5" />
                    </div>
                    <h3 className="text-[16.5px] font-black tracking-tight">
                      Are you sure you want to log out?
                    </h3>
                    <p className="text-xs font-medium text-slate-400 mt-1.5 leading-relaxed">
                      Your saved mobile number and journey history stay safe in your Google account.
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setConfirmLogout(false)}
                        className={`h-10 rounded-xl border font-extrabold text-xs cursor-pointer ${
                          isDark
                            ? 'bg-white/5 border-white/10 text-slate-200'
                            : 'bg-slate-100 border-slate-200 text-slate-700'
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmLogout(false);
                          onClose();
                          onSignOut();
                        }}
                        className="h-10 rounded-xl bg-red-600 hover:bg-red-700 border-b-[3px] border-red-900 text-white font-black text-xs cursor-pointer"
                      >
                        Yes, Log out
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
