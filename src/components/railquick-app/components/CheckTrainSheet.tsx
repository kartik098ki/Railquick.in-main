import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Calendar, Loader2, Navigation, Search, TrainFront, X } from 'lucide-react';
import type { AppTheme, CoachPositionItem, JourneyContext, UserProfile } from '../types';
import { fetchLiveTrainClient, searchTrainsClient } from '../lib/railwayClient';
import { useBackHandler } from '../lib/backHandler';
import { TrainCoachDiagram } from './TrainCoachDiagram';

interface TrainSuggestion {
  trainNo: string;
  trainName: string;
  trainType?: string;
}

interface CheckTrainSheetProps {
  open: boolean;
  theme: AppTheme;
  user: UserProfile;
  verifiedJourney?: JourneyContext | null;
  initialMode?: 'live' | 'coach';
  onClose: () => void;
  onTrainResolved: (journey: JourneyContext) => void;
  onTrackEvent?: (eventType: string, label: string, meta?: Record<string, unknown>) => void;
}

function formatDateOption(offsetDays: number): { label: string; value: string } {
  const istNow = new Date(Date.now() + 5.5 * 3600 * 1000);
  istNow.setUTCDate(istNow.getUTCDate() + offsetDays);
  const dd = String(istNow.getUTCDate()).padStart(2, '0');
  const mm = String(istNow.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = istNow.getUTCFullYear();
  const value = `${dd}-${mm}-${yyyy}`;
  return {
    label: offsetDays === 0 ? 'Today' : offsetDays === -1 ? 'Yesterday' : `${dd}/${mm}`,
    value,
  };
}

export const CheckTrainSheet: React.FC<CheckTrainSheetProps> = ({
  open,
  theme,
  user,
  verifiedJourney,
  initialMode = 'live',
  onClose,
  onTrainResolved,
  onTrackEvent,
}) => {
  const isDark = theme === 'dark';
  const [sheetMode, setSheetMode] = useState<'live' | 'coach'>(initialMode);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<TrainSuggestion[]>([]);
  const [searchingList, setSearchingList] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dateOffset, setDateOffset] = useState<'auto' | 0 | -1>('auto');
  const [coachTrainNo, setCoachTrainNo] = useState('');
  const [coachHighlight, setCoachHighlight] = useState('');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResult, setCoachResult] = useState<{
    trainNumber: string;
    trainName: string;
    date: string;
    coaches: CoachPositionItem[];
    fullJourney: JourneyContext;
  } | null>(null);

  useBackHandler(
    open,
    () => {
      onClose();
      return true;
    },
    52
  );

  useEffect(() => {
    if (!open) {
      setErrorMsg(null);
      setCoachError(null);
      setSuggestions([]);
      return;
    }
    setSheetMode(initialMode);
    if (verifiedJourney?.trainNumber) {
      setCoachTrainNo((prev) => prev || verifiedJourney.trainNumber);
      if (verifiedJourney.coach && verifiedJourney.coach !== 'Coach') {
        setCoachHighlight((prev) => prev || verifiedJourney.coach.replace(/^Coach\s*/i, ''));
      }
    }
  }, [open, initialMode, verifiedJourney]);

  useEffect(() => {
    const raw = query.trim();
    if (!open || raw.length < 3) {
      if (!raw) setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearchingList(true);
      try {
        const json = await searchTrainsClient(raw);
        if (json.success && Array.isArray(json.trains)) {
          setSuggestions(json.trains.slice(0, 6));
        }
      } catch {}
      setSearchingList(false);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [query, open]);

  const fetchLiveStatusForTrain = async (trainNoCandidate?: string) => {
    const rawQ = query.trim();
    let targetNo = trainNoCandidate || rawQ.match(/\b\d{5}\b/)?.[0] || '';

    if (!targetNo && rawQ.length >= 2) {
      setLoadingStatus(true);
      setErrorMsg(null);
      try {
        const sJson = await searchTrainsClient(rawQ);
        const hits: TrainSuggestion[] = sJson.trains || [];
        if (hits.length === 1) {
          targetNo = hits[0].trainNo;
        } else if (hits.length > 1) {
          setSuggestions(hits.slice(0, 6));
          setLoadingStatus(false);
          return;
        }
      } catch {}
    }

    if (targetNo.length !== 5) {
      setLoadingStatus(false);
      setErrorMsg('Enter a 5-digit train number or search train name.');
      return;
    }

    setLoadingStatus(true);
    setErrorMsg(null);
    const chosenDate = dateOffset === 'auto' ? formatDateOption(0).value : formatDateOption(dateOffset).value;

    try {
      const json = await fetchLiveTrainClient(targetNo, chosenDate, dateOffset !== 'auto', user);
      if (!json.success || !json.data) {
        setErrorMsg(json?.error || `No running train data found for #${targetNo}.`);
        setLoadingStatus(false);
        return;
      }

      const d = json.data;
      const firstStop = d.routeStations?.[0];
      const lastStop = d.routeStations?.[d.routeStations.length - 1];
      const hasSameVerified = Boolean(verifiedJourney && verifiedJourney.trainNumber === d.trainNumber);
      const resolved: JourneyContext = {
        sourceType: 'live_status',
        isPnrVerified: Boolean(hasSameVerified && verifiedJourney?.isPnrVerified),
        pnr: hasSameVerified ? verifiedJourney?.pnr : undefined,
        trainNumber: d.trainNumber,
        trainName: d.trainName,
        coach: hasSameVerified ? verifiedJourney?.coach || 'Coach' : 'Coach',
        seatNumber: hasSameVerified ? verifiedJourney?.seatNumber || 'Live View' : 'Live View',
        formattedDate: d.date,
        originCode: d.trainInfo?.from_stn_code || d.trainInfo?.from || firstStop?.stnCode,
        originName: d.trainInfo?.from_stn_name || d.trainInfo?.from_name || firstStop?.stnName,
        destinationCode: d.trainInfo?.to_stn_code || d.trainInfo?.to || lastStop?.stnCode,
        destinationName: d.trainInfo?.to_stn_name || d.trainInfo?.to_name || lastStop?.stnName,
        statusNote: d.statusNote,
        lastUpdate: d.lastUpdate,
        currentStationCode: d.currentStationCode,
        progressPercent: d.progress?.percent,
        timeline: d.timeline || [],
        routeStations: d.routeStations || [],
        coachPosition: d.coachPosition || null,
        serviceability: d.serviceability,
      };

      onTrackEvent?.('train_status_lookup', `#${resolved.trainNumber} ${resolved.trainName}`, {
        query: rawQ || resolved.trainNumber,
        train_number: resolved.trainNumber,
        anvt_serviceable: Boolean(resolved.serviceability?.isArrivingAtAnvt),
      });

      onTrainResolved(resolved);
      onClose();
    } catch {
      setErrorMsg('Network error checking train status. Please try again.');
    } finally {
      setLoadingStatus(false);
    }
  };

  const handleCheckCoachPosition = async (trainOverride?: string) => {
    const num = (trainOverride || coachTrainNo).replace(/\D/g, '').slice(0, 5);
    if (trainOverride) setCoachTrainNo(num);
    if (num.length !== 5) {
      setCoachError('Please enter a 5-digit train number.');
      return;
    }
    setCoachLoading(true);
    setCoachError(null);
    setCoachResult(null);
    const todayVal = formatDateOption(0).value;
    try {
      const json = await fetchLiveTrainClient(num, todayVal, false, user);
      if (!json.success || !json.data) {
        setCoachError(json?.error || `Could not load bogie details for #${num}.`);
        setCoachLoading(false);
        return;
      }
      const d = json.data;
      const rawCoaches: CoachPositionItem[] = Array.isArray(d.coachPosition)
        ? [...d.coachPosition].sort((a, b) => Number(a.position || 0) - Number(b.position || 0))
        : [];
      const firstStop = d.routeStations?.[0];
      const lastStop = d.routeStations?.[d.routeStations.length - 1];
      const fullJourney: JourneyContext = {
        sourceType: 'live_status',
        isPnrVerified: Boolean(verifiedJourney?.trainNumber === d.trainNumber && verifiedJourney?.isPnrVerified),
        pnr: verifiedJourney?.trainNumber === d.trainNumber ? verifiedJourney?.pnr : undefined,
        trainNumber: d.trainNumber,
        trainName: d.trainName,
        coach: coachHighlight.trim().toUpperCase() || 'Coach',
        seatNumber: 'Live View',
        formattedDate: d.date,
        originCode: d.trainInfo?.from_stn_code || d.trainInfo?.from || firstStop?.stnCode,
        originName: d.trainInfo?.from_stn_name || d.trainInfo?.from_name || firstStop?.stnName,
        destinationCode: d.trainInfo?.to_stn_code || d.trainInfo?.to || lastStop?.stnCode,
        destinationName: d.trainInfo?.to_stn_name || d.trainInfo?.to_name || lastStop?.stnName,
        statusNote: d.statusNote,
        lastUpdate: d.lastUpdate,
        currentStationCode: d.currentStationCode,
        progressPercent: d.progress?.percent,
        timeline: d.timeline || [],
        routeStations: d.routeStations || [],
        coachPosition: rawCoaches,
        serviceability: d.serviceability,
      };
      onTrackEvent?.('coach_position_lookup', `#${d.trainNumber} ${d.trainName}`, {
        train_number: d.trainNumber,
        coach_highlight: coachHighlight.trim() || null,
        bogie_count: rawCoaches.length,
      });
      setCoachResult({
        trainNumber: d.trainNumber,
        trainName: d.trainName,
        date: d.date,
        coaches: rawCoaches,
        fullJourney,
      });
    } catch {
      setCoachError('Network error while checking coach sequence.');
    } finally {
      setCoachLoading(false);
    }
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
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  sheetMode === 'coach'
                    ? 'bg-amber-500/15 text-amber-600'
                    : 'bg-[#0C831F]/12 text-[#0C831F]'
                }`}>
                  {sheetMode === 'coach' ? <Navigation className="w-5 h-5" /> : <TrainFront className="w-5 h-5" />}
                </div>
                <div>
                  <h2 className="text-[16.5px] font-black tracking-tight">
                    {sheetMode === 'coach' ? 'Coach & Bogie Order' : 'Check Your Train'}
                  </h2>
                  <p className="text-[11.5px] font-medium text-slate-400 mt-0.5">
                    {sheetMode === 'coach'
                      ? 'See exact bogie sequence from Engine to Guard'
                      : 'Live running status & station halt timing'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={sheetMode === 'coach' ? 'Close coach order check' : 'Close live train check'}
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                  isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sheetMode === 'coach' ? (
              <div className="mt-4 space-y-3.5 max-h-[65dvh] overflow-y-auto">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCheckCoachPosition();
                  }}
                  className="space-y-2.5"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <div
                      className={`col-span-2 flex items-center gap-2 rounded-2xl border px-3 h-11 focus-within:border-[#0C831F] ${
                        isDark ? 'bg-[#0C0F14] border-white/15' : 'bg-[#F8FAFC] border-slate-200'
                      }`}
                    >
                      <TrainFront className="w-4 h-4 text-[#0C831F] shrink-0" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={coachTrainNo}
                        onChange={(e) => {
                          setCoachError(null);
                          setCoachTrainNo(e.target.value.replace(/\D/g, '').slice(0, 5));
                        }}
                        placeholder="5-digit Train No."
                        className={`w-full bg-transparent text-xs font-black focus:outline-none ${
                          isDark ? 'text-white placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                    </div>
                    <input
                      value={coachHighlight}
                      onChange={(e) => setCoachHighlight(e.target.value.toUpperCase().slice(0, 5))}
                      placeholder="Coach (B5)"
                      className={`h-11 rounded-2xl border px-3 text-xs font-black uppercase text-center focus:outline-none focus:border-[#0C831F] ${
                        isDark
                          ? 'bg-[#0C0F14] border-white/15 text-white placeholder:text-slate-500'
                          : 'bg-[#F8FAFC] border-slate-200 text-slate-900 placeholder:text-slate-400'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={coachLoading}
                    className="w-full h-11 rounded-2xl bg-[#0C831F] hover:bg-[#0A6E1A] border-b-[3px] border-[#05450E] text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {coachLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading Rake &amp; Bogies...</span>
                      </>
                    ) : (
                      <>
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Check Bogie Position</span>
                      </>
                    )}
                  </button>
                </form>

                {coachError && (
                  <p className="text-xs font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                    {coachError}
                  </p>
                )}

                {coachResult && (
                  <div
                    className={`rounded-2xl border p-3.5 space-y-3 ${
                      isDark ? 'bg-[#0C0F14] border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10.5px] font-black text-[#0C831F] uppercase">
                          #{coachResult.trainNumber} • {coachResult.date}
                        </p>
                        <p className="text-sm font-black leading-tight">{coachResult.trainName}</p>
                      </div>
                      <span
                        className={`text-[10px] font-black border px-2 py-0.5 rounded-full shrink-0 ${
                          isDark
                            ? 'bg-white/10 border-white/15 text-slate-200'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {coachResult.coaches.length > 0
                          ? `${coachResult.coaches.length} Bogies`
                          : 'No Rake Data'}
                      </span>
                    </div>

                    {coachResult.coaches.length === 0 ? (
                      <p className="text-xs font-semibold text-slate-500 py-1">
                        Coach composition not supplied by NTES for this run yet. Try another train or check back near departure.
                      </p>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-[10px] font-black text-slate-500 px-0.5">
                          <span>← Engine (Front)</span>
                          <span>Guard (Rear) →</span>
                        </div>
                        <TrainCoachDiagram
                          coaches={coachResult.coaches}
                          highlightCoach={coachHighlight.trim() ? coachHighlight : undefined}
                          trainNumber={coachResult.trainNumber}
                          compact
                        />
                      </>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-500/15 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">
                    Quick Rake:
                  </span>
                  {['22410', '12558', '12002', '12951'].map((no) => (
                    <button
                      key={no}
                      type="button"
                      onClick={() => handleCheckCoachPosition(no)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        isDark ? 'bg-white/5 border-white/10 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      #{no}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
            {verifiedJourney?.isPnrVerified && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  fetchLiveStatusForTrain(verifiedJourney.trainNumber);
                }}
                className={`mt-4 w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between text-left cursor-pointer ${
                  isDark
                    ? 'bg-emerald-500/12 border-emerald-500/30 text-white'
                    : 'bg-emerald-50/90 border-emerald-200 text-slate-900'
                }`}
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#0C831F]">
                    Your Verified Train
                  </span>
                  <p className="text-[13px] font-black truncate">
                    #{verifiedJourney.trainNumber} • {verifiedJourney.trainName}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-black text-[#0C831F] inline-flex items-center gap-1">
                  <span>View Live</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchLiveStatusForTrain();
              }}
              className="mt-4 space-y-3.5"
            >
              <div
                className={`rounded-2xl border px-3.5 py-2.5 flex items-center gap-2 focus-within:border-[#0C831F] ${
                  isDark ? 'bg-[#0C0F14] border-white/15' : 'bg-[#F8FAFC] border-slate-200'
                }`}
              >
                <Search className="w-4 h-4 text-[#0C831F] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setQuery(e.target.value);
                  }}
                  placeholder="Enter train number or name (e.g. 22410)"
                  className={`w-full bg-transparent text-[14px] font-bold focus:outline-none ${
                    isDark ? 'text-white placeholder:text-slate-500' : 'text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                {searchingList && <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0" />}
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {(
                  [
                    { id: 'auto', label: 'Auto Detect' },
                    { id: 0, label: 'Started Today' },
                    { id: -1, label: 'Yesterday' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={String(opt.id)}
                    type="button"
                    onClick={() => setDateOffset(opt.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border cursor-pointer ${
                      dateOffset === opt.id
                        ? 'bg-[#0C831F] border-[#0C831F] text-white'
                        : isDark
                        ? 'bg-white/5 border-white/10 text-slate-300'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {suggestions.length > 0 && (
                <div
                  className={`rounded-2xl border divide-y max-h-44 overflow-y-auto ${
                    isDark ? 'bg-[#0C0F14] border-white/10 divide-white/10' : 'bg-white border-slate-200 divide-slate-100'
                  }`}
                >
                  {suggestions.map((s) => (
                    <button
                      key={s.trainNo}
                      type="button"
                      onClick={() => {
                        setQuery(`${s.trainNo} • ${s.trainName}`);
                        setSuggestions([]);
                        fetchLiveStatusForTrain(s.trainNo);
                      }}
                      className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#0C831F]/8 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-black truncate">{s.trainName}</p>
                        <p className="text-[10.5px] text-slate-400 font-semibold">Train #{s.trainNo}</p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#0C831F] shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={loadingStatus}
                className="w-full h-12 rounded-2xl bg-[#0C831F] hover:bg-[#0A6F1A] border-b-[3px] border-[#05450E] text-white text-[13.5px] font-black flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
              >
                {loadingStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Fetching Live Status...</span>
                  </>
                ) : (
                  <>
                    <span>Check Live Running Status</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
