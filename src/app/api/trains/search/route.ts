import { NextResponse } from "next/server";
import { TRAIN_DIRECTORY } from "@/lib/trainDatabase";
import { searchRailkitTrains } from "@/lib/railkitService";
import { checkRateLimit } from "@/lib/railkitCacheAndLimiter";
import { guardApiRequest } from "@/lib/apiSecurity";

const POPULAR_TRAINS = Object.values(TRAIN_DIRECTORY).map((t) => ({
  trainNo: t.trainNo,
  trainName: t.trainName,
  route: `${t.from.name} (${t.from.code}) ⇄ ${t.to.name} (${t.to.code})`,
}));

export async function GET(request: Request) {
  const denied = guardApiRequest(request, { scope: "trains-search", limitPerMinute: 45 });
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query")?.trim() || searchParams.get("q")?.trim() || "").slice(0, 60);

  if (!query || query.length < 2) {
    return NextResponse.json({
      success: true,
      trains: POPULAR_TRAINS.slice(0, 10),
    });
  }

  const rateStatus = checkRateLimit(request, "search", 40, 60_000);
  if (!rateStatus.allowed) {
    return NextResponse.json({
      success: true,
      trains: POPULAR_TRAINS.slice(0, 10),
      rateLimited: true,
    });
  }

  try {
    const liveMatches = await searchRailkitTrains(query);
    if (liveMatches.length > 0) {
      return NextResponse.json({
        success: true,
        trains: liveMatches.slice(0, 12),
      });
    }

    const qLower = query.toLowerCase();
    const filtered = POPULAR_TRAINS.filter(
      (t) =>
        t.trainNo.includes(query) ||
        t.trainName.toLowerCase().includes(qLower) ||
        t.route.toLowerCase().includes(qLower)
    );

    return NextResponse.json({
      success: true,
      trains: filtered.slice(0, 10),
    });
  } catch (err: any) {
    console.error("Train search error:", err);
    return NextResponse.json({
      success: true,
      trains: POPULAR_TRAINS.slice(0, 8),
    });
  }
}
