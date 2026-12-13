import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/railkitCacheAndLimiter";

const ALLOWED_EXACT_HOSTS = new Set([
  "railquick.in",
  "www.railquick.in",
  "localhost",
  "127.0.0.1",
]);

function isAllowedOriginHost(rawOriginOrReferer: string): boolean {
  try {
    const u = new URL(rawOriginOrReferer);
    const host = u.hostname.toLowerCase();
    if (ALLOWED_EXACT_HOSTS.has(host)) return true;
    if (host.endsWith(".railquick.in") || host.endsWith(".pages.dev") || host.endsWith(".workers.dev")) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export const STRICT_API_SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  "Vary": "Origin, Sec-Fetch-Site",
  "Cross-Origin-Resource-Policy": "same-origin",
};

const BLOCKED_AUTOMATION_UA = /(?:curl|wget|python-requests|aiohttp|scrapy|postmanruntime|insomnia|httpclient|apache-httpclient|httrack|sitesucker|webcopier|offline explorer|bytespider|ccbot|ahrefsbot|semrushbot|dotbot|mj12bot)\b/i;

export interface ApiGuardOptions {
  scope: string;
  limitPerMinute: number;
  requireJsonPost?: boolean;
  maxContentLengthBytes?: number;
}

/**
 * Enforces strict origin/fetch-site access control, rate limiting, and payload bounds
 * across all RailQuick API routes so external scripts and cross-site callers cannot abuse
 * paid railway endpoints or form backends.
 */
export function guardApiRequest(request: Request, options: ApiGuardOptions): NextResponse | null {
  const method = request.method.toUpperCase();
  const userAgent = request.headers.get("user-agent") || "";
  if (BLOCKED_AUTOMATION_UA.test(userAgent)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: automated client access denied." },
      { status: 403, headers: STRICT_API_SECURITY_HEADERS }
    );
  }

  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase() || "";
  const origin = request.headers.get("origin") || "";
  const referer = request.headers.get("referer") || "";

  // 1. Reject explicit cross-site requests
  if (secFetchSite === "cross-site") {
    return NextResponse.json(
      { success: false, error: "Forbidden: cross-origin API access denied." },
      { status: 403, headers: STRICT_API_SECURITY_HEADERS }
    );
  }

  // 2. Reject spoofed/untrusted browser Origin or Referer
  if (origin && !isAllowedOriginHost(origin)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: unauthorized origin." },
      { status: 403, headers: STRICT_API_SECURITY_HEADERS }
    );
  }
  if (referer && !isAllowedOriginHost(referer)) {
    return NextResponse.json(
      { success: false, error: "Forbidden: unauthorized referer." },
      { status: 403, headers: STRICT_API_SECURITY_HEADERS }
    );
  }

  // 3. Require at least one genuine first-party browser navigation/fetch signal
  //    (blocks direct external curl/bot scrapers omitting Origin, Referer & Sec-Fetch-Site)
  const hasSameOriginSignal =
    secFetchSite === "same-origin" ||
    secFetchSite === "same-site" ||
    Boolean(origin && isAllowedOriginHost(origin)) ||
    Boolean(referer && isAllowedOriginHost(referer));

  if (!hasSameOriginSignal) {
    return NextResponse.json(
      { success: false, error: "Unauthorized direct API access blocked." },
      { status: 403, headers: STRICT_API_SECURITY_HEADERS }
    );
  }

  // 4. Enforce JSON content type and payload bounds on POST routes
  if (method === "POST") {
    if (options.requireJsonPost !== false) {
      const contentType = request.headers.get("content-type")?.toLowerCase() || "";
      if (!contentType.includes("application/json")) {
        return NextResponse.json(
          { success: false, message: "Content-Type must be application/json." },
          { status: 415, headers: STRICT_API_SECURITY_HEADERS }
        );
      }
    }

    const contentLengthHeader = request.headers.get("content-length");
    const maxBytes = options.maxContentLengthBytes ?? 32_768;
    if (contentLengthHeader && Number(contentLengthHeader) > maxBytes) {
      return NextResponse.json(
        { success: false, message: "Request payload exceeds allowed size limit." },
        { status: 413, headers: STRICT_API_SECURITY_HEADERS }
      );
    }
  }

  // 5. Sliding-window rate limiting per client IP & endpoint scope
  const rateStatus = checkRateLimit(request, options.scope, options.limitPerMinute, 60_000);
  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many requests. Please try again in ${rateStatus.retryAfterSeconds} seconds.`,
        message: `Too many requests. Please try again in ${rateStatus.retryAfterSeconds} seconds.`,
        retryAfterSeconds: rateStatus.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          ...STRICT_API_SECURITY_HEADERS,
          "Retry-After": String(rateStatus.retryAfterSeconds),
        },
      }
    );
  }

  return null;
}
