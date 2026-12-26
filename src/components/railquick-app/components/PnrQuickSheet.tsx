import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, BellRing, CheckCircle2, Loader2, MapPin, Sparkles, Store, Ticket, TrainFront, X } from 'lucide-react';
import type { AppTheme, JourneyContext, UserProfile } from '../types';
import { lookupPnrClient } from '../lib/railwayClient';
import { submitTrainRequestDirect } from '../lib/analytics';
import { useBackHandler } from '../lib/backHandler';

interface PnrQuickSheetProps {
  open: boolean;
  theme: AppTheme;
  user: UserProfile;
  storeOpen?: boolean;
  currentJourney?: JourneyContext | null;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onPnrVerified: (journey: JourneyContext) => void;
  onViewLiveStatus?: (journey: JourneyContext) => void;
  onTrackEvent?: (eventType: string, label: string, meta?: Record<string, unknown>) => void;
}

export const PnrQuickSheet: React.FC<PnrQuickSheetProps> = ({
  open,
  theme,
  user,
  storeOpen = true,
  currentJourney,
  title = 'Verify PNR for Seat Delivery',
  subtitle = 'Enter your 10-digit PNR number to lock in your Coach, Seat & berth delivery.',
  onClose,
  onPnrVerified,
  onViewLiveStatus,
  onTrackEvent,
}) => {
  const isDark = theme === 'dark';
  const [pnrInput, setPnrInput] = useState(
    currentJourney?.sourceType === 'pnr' && currentJourney.pnr ? currentJourney.pnr : ''
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verifiedPreview, setVerifiedPreview] = useState<JourneyContext | null>(null);
  const [nonAnvtResult, setNonAnvtResult] = useState<JourneyContext | null>(null);
  const [routeRequested, setRouteRequested] = useState(false);

  useEffect(() => {
    if (!open) {
      setVerifiedPreview(null);
      setNonAnvtResult(null);
      setErrorMsg(null);
      setRouteRequested(false);
    }
  }, [open]);

  useBackHandler(
    open,
    () => {
      onClose();
      return true;
    },
    55
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pnrInput.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit PNR number.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setVerifiedPreview(null);
    setNonAnvtResult(null);
    setRouteRequested(false);

    try {
      const json = await lookupPnrClient(cleaned, user);
      if (!json.success || !json.data) {
        onTrackEvent?.('pnr_check_failed', cleaned, { reason: json?.error || 'not_found' });
        setErrorMsg(json?.error || 'Could not verify this PNR number. Please check and try again.');
        setLoading(false);
        return;
      }

      const d = json.data;
      const firstStop = d.routeStations?.[0];
      const lastStop = d.routeStations?.[d.routeStations.length - 1];
      const resolved: JourneyContext = {
        sourceType: 'pnr',
        isPnrVerified: true,
        pnr: d.pnr,
        trainNumber: d.trainNumber,
        trainName: d.trainName,
        coach: d.coach,
        seatNumber: d.seatNumber,
        travelClass: d.travelClass,
        dateOfJourney: d.dateOfJourney,
        formattedDate: d.formattedDate,
        boardingCode: d.boardingPoint?.code || d.source?.code,
        boardingName: d.boardingPoint?.name || d.source?.name,
        originCode: d.source?.code || firstStop?.stnCode,
        originName: d.source?.name || firstStop?.stnName,
        destinationCode: d.destination?.code || lastStop?.stnCode,
        destinationName: d.destination?.name || lastStop?.stnName,
        chartStatus: d.chartStatus,
        statusNote: d.liveStatus?.statusNote,
        lastUpdate: d.liveStatus?.lastUpdate,
        currentStationCode: d.liveStatus?.currentStationCode,
        progressPercent: d.liveStatus?.progress?.percent,
        timeline: d.liveStatus?.timeline || [],
        routeStations: d.routeStations || [],
        coachPosition: Array.isArray(d.liveStatus?.coachPosition) ? d.liveStatus.coachPosition : null,
        serviceability: d.serviceability,
      };

      onTrackEvent?.('pnr_check', `${resolved.pnr} • #${resolved.trainNumber}`, {
        train_number: resolved.trainNumber,
        train_name: resolved.trainName,
        coach: resolved.coach,
        seat_number: resolved.seatNumber,
        anvt_serviceable: Boolean(resolved.serviceability?.isArrivingAtAnvt),
      });

      if (!resolved.serviceability?.isArrivingAtAnvt) {
        setNonAnvtResult(resolved);
        setLoading(false);
        return;
      }

      onPnrVerified(resolved);
      setVerifiedPreview(resolved);
    } catch {
      setErrorMsg('Unable to check PNR right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestStation = async () => {
    if (!nonAnvtResult || routeRequested) return;
    setRouteRequested(true);
    await submitTrainRequestDirect({
      user,
      trainNumber: nonAnvtResult.trainNumber,
      trainName: nonAnvtResult.trainName,
      stationCode: nonAnvtResult.destinationCode || nonAnvtResult.boardingCode || 'OTHER',
      stationName: nonAnvtResult.destinationName || nonAnvtResult.boardingName || 'Outside ANVT',
      pnrNumber: nonAnvtResult.pnr || null,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-black/65 flex items-end justify-center"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[430px] rounded-t-[28px] p-5 pb-7 shadow-2xl border-t ${
              isDark ? 'bg-[#12161F] border-white/10 text-white' : 'bg-white border-slate-200 text-[#0F172A]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#0C831F]/12 text-[#0C831F] flex items-center justify-center shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-[16.5px] font-black tracking-tight">{title}</h2>
                  <p className="text-[11.5px] font-medium text-slate-400 mt-0.5">{subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close PNR verification"
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                  isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {verifiedPreview ? (
              <div className="mt-5 space-y-4">
                <div
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isDark ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50/70 border-emerald-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#0C831F]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>PNR Verified • #{verifiedPreview.pnr}</span>
                      </span>
                      <h3 className="text-[15.5px] font-black leading-snug mt-0.5 truncate">
                        #{verifiedPreview.trainNumber} • {verifiedPreview.trainName}
                      </h3>
                    </div>
                    {verifiedPreview.chartStatus && (
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          isDark ? 'bg-white/10 text-emerald-300' : 'bg-white text-[#0C831F] border border-emerald-200'
                        }`}
                      >
                        {verifiedPreview.chartStatus}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-left">
                    <div
                      className={`rounded-xl px-2.5 py-2 border ${
                        isDark ? 'bg-black/25 border-white/10' : 'bg-white border-emerald-100'
                      }`}
                    >
                      <p className="text-[9.5px] font-bold uppercase text-slate-400">Coach</p>
                      <p className="text-[13px] font-black mt-0.5 truncate">{verifiedPreview.coach}</p>
                    </div>
                    <div
                      className={`rounded-xl px-2.5 py-2 border ${
                        isDark ? 'bg-black/25 border-white/10' : 'bg-white border-emerald-100'
                      }`}
                    >
                      <p className="text-[9.5px] font-bold uppercase text-slate-400">Seat / Berth</p>
                      <p className="text-[13px] font-black mt-0.5 truncate">{verifiedPreview.seatNumber}</p>
                    </div>
                    <div
                      className={`rounded-xl px-2.5 py-2 border ${
                        isDark ? 'bg-black/25 border-white/10' : 'bg-white border-emerald-100'
                      }`}
                    >
                      <p className="text-[9.5px] font-bold uppercase text-slate-400">Route</p>
                      <p className="text-[12px] font-black mt-0.5 truncate">
                        {verifiedPreview.originCode || 'SRC'} → {verifiedPreview.destinationCode || 'DSTN'}
                      </p>
                    </div>
                  </div>

                  {verifiedPreview.serviceability?.anvtStopDetails && (
                    <p
                      className={`text-[11px] font-semibold flex items-center justify-between gap-2 pt-1 ${
                        isDark ? 'text-emerald-200/85' : 'text-emerald-900/80'
                      }`}
                    >
                      <span>Halt Arrival: {verifiedPreview.serviceability.anvtStopDetails.arrival}</span>
                      <span>{verifiedPreview.formattedDate}</span>
                    </p>
                  )}
                </div>

                {storeOpen === false && (
                  <div
                    className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${
                      isDark
                        ? 'bg-amber-500/15 border-amber-400/35 text-amber-100'
                        : 'bg-[#FFF8DF] border-[#E7C64C] text-[#5B4505]'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                    <div>
                      <p className="text-[12.5px] font-black leading-snug">
                        We are currently unavailable due to high demand
                      </p>
                      <p className="text-[11px] font-semibold opacity-80 mt-0.5">
                        Your PNR &amp; cart items stay saved — checkout unlocks as soon as slots reopen.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  {onViewLiveStatus && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = verifiedPreview;
                        setVerifiedPreview(null);
                        onClose();
                        onViewLiveStatus(target);
                      }}
                      className={`flex-1 h-11 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                        isDark
                          ? 'bg-white/10 border-white/15 text-white hover:bg-white/15'
                          : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200/70'
                      }`}
                    >
                      <TrainFront className="w-3.5 h-3.5 text-[#0C831F]" />
                      <span>Live Status</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setVerifiedPreview(null);
                      onClose();
                    }}
                    className="flex-1 h-11 rounded-2xl bg-[#0C831F] hover:bg-[#0A6F1A] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <span>Shop for Seat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : !nonAnvtResult ? (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div
                  className={`rounded-2xl border-2 px-4 py-3 focus-within:border-[#0C831F] transition-colors ${
                    isDark ? 'bg-[#0C0F14] border-white/15' : 'bg-[#F8FAFC] border-slate-200'
                  }`}
                >
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
                    10-Digit PNR Number
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoFocus
                    maxLength={10}
                    value={pnrInput}
                    onChange={(e) => {
                      setErrorMsg(null);
                      setPnrInput(e.target.value.replace(/\D/g, '').slice(0, 10));
                    }}
                    placeholder="e.g. 2415896320"
                    className={`mt-1 w-full bg-transparent text-[19px] font-black tracking-[0.12em] tabular-nums focus:outline-none ${
                      isDark ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-2xl bg-[#0C831F] hover:bg-[#0A6F1A] border-b-[3px] border-[#05450E] text-white text-[13.5px] font-black flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Coach &amp; Seat Delivery...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify PNR &amp; Confirm Seat</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="mt-5 space-y-4">
                <div
                  className={`rounded-[22px] border p-4 space-y-3 ${
                    isDark
                      ? 'bg-gradient-to-b from-[#1B212E] to-[#131720] border-amber-400/30'
                      : 'bg-gradient-to-b from-[#FFFDF7] to-amber-50/45 border-amber-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                        isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      <Sparkles className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider ${
                          isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Expanding Soon
                      </span>
                      <p className="text-[14.5px] font-black leading-snug mt-1">
                        We&apos;re coming to this route soon
                      </p>
                      <p className={`text-[11.5px] font-medium mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        Currently serving trains via our <strong>Delhi Terminal Hub (ANVT)</strong>. #{nonAnvtResult.trainNumber} ({nonAnvtResult.trainName}) is outside live berth delivery today.
                      </p>
                    </div>
                  </div>

                  <div
                    className={`rounded-xl px-3 py-2 text-[11px] font-bold flex items-center justify-between border ${
                      isDark ? 'bg-black/25 border-white/10 text-slate-200' : 'bg-white border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <TrainFront className="w-3.5 h-3.5 text-[#0C831F]" />
                      <span>Coach {nonAnvtResult.coach} • Seat {nonAnvtResult.seatNumber}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <MapPin className="w-3 h-3" />
                      <span>{nonAnvtResult.originCode} → {nonAnvtResult.destinationCode}</span>
                    </span>
                  </div>

                  <div
                    className={`rounded-xl border px-3 py-2.5 space-y-1.5 ${
                      isDark ? 'bg-emerald-500/10 border-emerald-500/25' : 'bg-emerald-50/70 border-emerald-200/80'
                    }`}
                  >
                    <p className="text-[10px] font-black uppercase tracking-wider text-[#0C831F]">
                      Live Now • Delhi Terminal (ANVT)
                    </p>
                    <p className="text-[10.5px] font-semibold text-slate-400 leading-snug">
                      Coming soon to: New Delhi (NDLS) • Kanpur • Lucknow • Prayagraj • Varanasi • Patna • Mumbai • Howrah
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNonAnvtResult(null);
                      setPnrInput('');
                    }}
                    className={`flex-1 h-11 rounded-xl border text-xs font-black cursor-pointer ${
                      isDark ? 'bg-white/10 border-white/15 text-white' : 'bg-slate-100 border-slate-200 text-slate-800'
                    }`}
                  >
                    Try Another PNR
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestStation}
                    disabled={routeRequested}
                    className="flex-1 h-11 rounded-xl bg-[#0C831F] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-75"
                  >
                    {routeRequested ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Route Requested</span>
                      </>
                    ) : (
                      <>
                        <BellRing className="w-3.5 h-3.5" />
                        <span>Request This Route</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
