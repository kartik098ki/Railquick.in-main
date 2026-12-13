import { NextResponse } from "next/server";
import { TRAIN_DIRECTORY } from "@/lib/trainDatabase";
import { searchRailkitTrains } from "@/lib/railkitService";
import {
  CACHE_TTLS,
  railkitCache,
  deduplicateRequest,
  checkRateLimit,
  getPublicTrainHeaders,
} from "@/lib/railkitCacheAndLimiter";
import { guardApiRequest } from "@/lib/apiSecurity";

function parseDirectoryRunningDays(raw?: string): string[] | undefined {
  if (!raw) return undefined;
  const all = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const lower = raw.toLowerCase();
  if (lower.includes("all 7 days") || lower.includes("daily")) return all;
  if (lower.startsWith("except ")) {
    const ex = lower.replace("except ", "").trim().slice(0, 3);
    return all.filter((d) => !d.toLowerCase().startsWith(ex));
  }
  return raw.split(",").map((s) => s.trim().slice(0, 3)).filter(Boolean);
}

const POPULAR_TRAINS = Object.values(TRAIN_DIRECTORY).map((t) => ({
  trainNo: t.trainNo,
  trainName: t.trainName,
  route: `${t.from.name} (${t.from.code}) ⇄ ${t.to.name} (${t.to.code})`,
  runningDays: parseDirectoryRunningDays(t.runningDays),
  stopsText: t.stops.map((s) => `${s.name} ${s.code}`).join(" ").toLowerCase(),
}));

const searchCache = new Map<
  string,
  { trains: Array<{ trainNo: string; trainName: string; route: string; runningDays?: string[] }>; ts: number }
>();

export async function GET(request: Request) {
  const denied = guardApiRequest(request, { scope: "search", limitPerMinute: 45 });
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query")?.trim() || searchParams.get("q")?.trim() || "").slice(0, 60);

  if (!query || query.length < 2) {
    return NextResponse.json({
      success: true,
      trains: POPULAR_TRAINS.slice(0, 8).map(({ trainNo, trainName, route }) => ({
        trainNo,
        trainName,
        route,
      })),
    });
  }

  const cacheKey = `search:v2:${query.toLowerCase()}`;
  const cached = railkitCache.get(cacheKey) || searchCache.get(query.toLowerCase())?.trains;
  if (cached) {
    return NextResponse.json(
      {
        success: true,
        trains: cached,
        cached: true,
      },
      { headers: getPublicTrainHeaders(600, 1800) }
    );
  }

  // Rate limit per IP (40 search calls per minute)
  const rateStatus = checkRateLimit(request, "search", 40, 60_000);
  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        success: true,
        trains: POPULAR_TRAINS.slice(0, 8).map(({ trainNo, trainName, route }) => ({
          trainNo,
          trainName,
          route,
        })),
        rateLimited: true,
      },
      { status: 200 }
    );
  }

  try {
    const results = await deduplicateRequest(cacheKey, async () => {
      // 1. Primary live lookup through cached RailKit Enterprise search/prefix API
      const irctcMatches = await searchRailkitTrains(query);

      // 2. Local verified directory match as enrichment / resilient fallback
      const qLower = query.toLowerCase();
      const qWords = qLower.split(/\s+/).filter(Boolean);
      const localFiltered = POPULAR_TRAINS.filter(
        (t) =>
          t.trainNo.includes(query) ||
          t.trainName.toLowerCase().includes(qLower) ||
          t.route.toLowerCase().includes(qLower) ||
          qWords.every(
            (w) =>
              t.trainName.toLowerCase().includes(w) ||
              t.route.toLowerCase().includes(w) ||
              t.stopsText.includes(w)
          )
      ).map(({ trainNo, trainName, route, runningDays }) => ({ trainNo, trainName, route, runningDays }));

      const seen = new Set<string>();
      const merged: Array<{ trainNo: string; trainName: string; route: string; runningDays?: string[] }> = [];

      for (const t of [...irctcMatches, ...localFiltered]) {
        if (t.trainNo && !seen.has(t.trainNo)) {
          seen.add(t.trainNo);
          const local = TRAIN_DIRECTORY[t.trainNo];
          const route =
            local && (!t.route || t.route.split("⇄")[0].trim().length <= 5)
              ? `${local.from.name} (${local.from.code}) ⇄ ${local.to.name} (${local.to.code})`
              : t.route || "Indian Railways Express";
          merged.push({
            trainNo: t.trainNo,
            trainName: t.trainName || local?.trainName || `Train ${t.trainNo}`,
            route,
            runningDays: t.runningDays || (local?.runningDays ? parseDirectoryRunningDays(local.runningDays) : undefined),
          });
        }
      }

      return merged.slice(0, 12);
    });

    if (results.length > 0) {
      railkitCache.set(cacheKey, results, CACHE_TTLS.TRAIN_SEARCH_MS);
      searchCache.set(query.toLowerCase(), { trains: results, ts: Date.now() });
    }
    return NextResponse.json(
      {
        success: true,
        trains: results,
        cached: false,
      },
      { headers: getPublicTrainHeaders(600, 1800) }
    );
  } catch (err: any) {
    console.error("Train search error:", err);
    return NextResponse.json({
      success: true,
      trains: POPULAR_TRAINS.slice(0, 8).map(({ trainNo, trainName, route }) => ({
        trainNo,
        trainName,
        route,
      })),
    });
  }
}
