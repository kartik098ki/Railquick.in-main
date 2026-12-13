export interface NtesRunningDateOption {
  id: string;
  label: string;
  sub: string;
  weekdayShort: string;
  isToday: boolean;
  isLiveWindow?: boolean;
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const WEEKDAY_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** Current wall-clock Date adjusted to Indian Standard Time (UTC+05:30). */
export function getIstNow(): Date {
  const nowUtc = Date.now();
  return new Date(nowUtc + (330 + new Date(nowUtc).getTimezoneOffset()) * 60_000);
}

/** Checks whether a train with the given runningDays operates on a specific weekday index (0=Sun..6=Sat). */
export function doesTrainRunOnWeekday(
  dayIdx: number,
  runningDays?: string[] | string | null
): boolean {
  if (!runningDays) return true;
  if (Array.isArray(runningDays)) {
    if (runningDays.length === 0 || runningDays.length >= 7) return true;
    const target = WEEKDAY_SHORT[dayIdx].toLowerCase();
    return runningDays.some((d) => String(d).trim().toLowerCase().slice(0, 3) === target);
  }

  const lower = String(runningDays).trim().toLowerCase();
  if (!lower || lower.includes("all 7 days") || lower.includes("daily")) {
    return true;
  }
  const fullName = WEEKDAY_FULL[dayIdx].toLowerCase();
  const shortName = WEEKDAY_SHORT[dayIdx].toLowerCase();
  if (lower.startsWith("except ")) {
    const exceptDay = lower.replace("except ", "").trim().slice(0, 3);
    return !fullName.startsWith(exceptDay);
  }
  return lower
    .split(",")
    .map((s) => s.trim().slice(0, 3))
    .some((token) => token === shortName);
}

/**
 * Computes genuine NTES-style start dates for a specific train based ONLY on the
 * weekdays that train actually runs (excludes non-operating days and arbitrary calendar clutter).
 */
export function getNtesRunningDateOptions(
  runningDays?: string[] | string | null,
  maxOptions = 4
): NtesRunningDateOption[] {
  const istNow = getIstNow();
  const recentRunning: NtesRunningDateOption[] = [];
  const todayAndUpcoming: NtesRunningDateOption[] = [];

  for (let offset = -3; offset <= 7; offset++) {
    const d = new Date(istNow.getTime() + offset * 86_400_000);
    const dayIdx = d.getDay();
    if (!doesTrainRunOnWeekday(dayIdx, runningDays)) continue;

    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const dateParamId =
      offset === 0
        ? "today"
        : offset === -1
        ? "yesterday"
        : offset === 1
        ? "tomorrow"
        : `${dd}-${mm}-${yyyy}`;

    const dayMonth = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const weekdayShort = WEEKDAY_SHORT[dayIdx];

    const item: NtesRunningDateOption = {
      id: dateParamId,
      label:
        offset === 0
          ? "Today"
          : offset === -1
          ? dayMonth
          : offset === 1
          ? dayMonth
          : dayMonth,
      sub:
        offset === 0
          ? `${dayMonth} · ${weekdayShort}`
          : offset < 0
          ? `${weekdayShort} · Earlier Run`
          : offset === 1
          ? `${weekdayShort} · Tomorrow`
          : `${weekdayShort} · Upcoming`,
      weekdayShort,
      isToday: offset === 0,
      isLiveWindow: offset <= 0 && offset >= -1,
    };

    if (offset < 0) {
      recentRunning.push(item);
    } else {
      todayAndUpcoming.push(item);
    }
  }

  // Show at most 1 most recent prior running departure (still potentially on track) + next valid departures
  const pickedRecent = recentRunning.slice(-1);
  const combined = [...pickedRecent, ...todayAndUpcoming].slice(0, maxOptions);
  return combined.length > 0 ? combined : todayAndUpcoming.slice(0, maxOptions);
}
