import { GET as apiIndexHandler } from "./app/api/route";
import { GET as pnrHandler } from "./app/api/railkit/pnr/route";
import { GET as trainHandler } from "./app/api/railkit/train/route";
import { GET as railkitSearchHandler } from "./app/api/railkit/search/route";
import { GET as trainSearchHandler } from "./app/api/trains/search/route";
import { GET as pnrStatusHandler } from "./app/api/pnr-status/route";
import { POST as contactHandler } from "./app/api/contact/route";
import { POST as waitlistHandler } from "./app/api/waitlist/route";
import { POST as hiringHandler } from "./app/api/hiring/route";
import { POST as vendorsHandler } from "./app/api/vendors/route";
import { GET as partnerCityCheckHandler, POST as partnerHandler } from "./app/api/partner/route";
import { POST as trainAlertHandler } from "./app/api/train-alert/route";
import { POST as summarizeHandler } from "./app/api/blog/summarize/route";
import { guardApiRequest, STRICT_API_SECURITY_HEADERS } from "./lib/apiSecurity";
import { setWorkerRuntimeEnv } from "./lib/runtimeEnv";
import {
  handleAppHealth,
  handleAppStoreStatus,
  handleAppCatalog,
  handleAppPnr,
  handleAppTrainLive,
  handleAppTrainSearch,
  handleAppStationLive,
  handleAppGetOrders,
  handleAppCreateOrder,
  handleAppUpdateOrderStatus,
  handleAppSuggestProduct,
  handleAppTrainRequest,
  handleAppContact,
  handleAppLocationReverse,
  handleAppLocationIp,
  handleAppGetProfile,
  handleAppSaveProfile,
  handleAppAnalyticsEvent,
  handleAppCartSync,
  handleAppVoiceCapabilities,
  handleAppVoiceTranscribe,
} from "./lib/appServer";

interface Env {
  ASSETS?: {
    fetch: (request: Request | string) => Promise<Response>;
  };
  RAILKIT_API_KEY?: string;
  IRCTC_DEV_API_KEY?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SECONDARY_SUPABASE_URL?: string;
  SECONDARY_SUPABASE_SERVICE_ROLE_KEY?: string;
  NEXT_PUBLIC_APP_SUPABASE_URL?: string;
  NEXT_PUBLIC_APP_SUPABASE_ANON_KEY?: string;
  APP_SUPABASE_URL?: string;
  APP_SUPABASE_SECRET_KEY?: string;
  APP_SUPABASE_SERVICE_ROLE_KEY?: string;
  SUPABASE_SECRET_KEY?: string;
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  OPENAI_API_KEY?: string;
  RESEND_API_KEY?: string;
  SECONDARY_RESEND_API_KEY?: string;
  SECONDARY_RESEND_FROM?: string;
  SECONDARY_RESEND_OWNER_EMAIL?: string;
}

const PRIVATE_PNR_HEADERS: Record<string, string> = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
  "X-Robots-Tag": "noindex, nofollow",
};

const EDGE_SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(self), geolocation=(self), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-DNS-Prefetch-Control": "on",
  "X-TLS-Key-Exchange": "X25519MLKEM768, P-384",
  "X-Download-Options": "noopen",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.railkit.in https://nominatim.openstreetmap.org https://ipwho.is; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://wa.me https://www.railquickapp.com https://railquickapp.com; object-src 'none';",
};

const IMMUTABLE_ASSET_PREFIXES = ["/_next/static/", "/images/", "/videos/", "/reels/"];

function withEdgeBoostHeaders(response: Response, pathname: string): Response {
  const headers = new Headers(response.headers);
  headers.delete("x-powered-by");
  Object.entries(EDGE_SECURITY_HEADERS).forEach(([k, v]) => {
    if (!headers.has(k)) headers.set(k, v);
  });

  if (IMMUTABLE_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (headers.get("content-type")?.includes("text/html")) {
    headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    headers.set("CDN-Cache-Control", "no-store");
    headers.append("Link", "</images/logo-full.png>; rel=preload; as=image");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request: Request, env: Env, ctx?: any): Promise<Response> {
    // Sync Cloudflare Worker env bindings onto globalThis & process.env cleanly
    setWorkerRuntimeEnv(env as Record<string, unknown>);

    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method.toUpperCase();

    // If Supabase OAuth falls back to Site URL ("/?code=..." or "/?error_description=..."),
    // bounce straight back into "/app" before the marketing homepage ever renders.
    if (pathname === "/" && method === "GET") {
      const code = url.searchParams.get("code") || "";
      const hasPkceCode = /^[0-9a-f-]{20,}$/i.test(code);
      const hasOAuthError =
        url.searchParams.has("error_description") && url.searchParams.has("error");
      if (hasPkceCode || hasOAuthError) {
        return Response.redirect(`${url.origin}/app${url.search}`, 302);
      }
    }

    // ─── DYNAMIC API ROUTES (Protected by Strict Same-Origin & Rate-Limit Shield) ───
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      const maxContentLengthBytes =
        pathname === "/api/app/voice/transcribe"
          ? 3_500_000
          : pathname === "/api/app/orders" || pathname === "/api/app/cart/sync"
          ? 131_072
          : undefined;
      const apiDenied = guardApiRequest(request, {
        scope: `edge:${pathname}`,
        limitPerMinute: 90,
        requireJsonPost: method === "POST",
        maxContentLengthBytes,
      });
      if (apiDenied) return apiDenied;
    }

    if (pathname.startsWith("/api/app/")) {
      if (pathname === "/api/app/health" && method === "GET") {
        return await handleAppHealth();
      }
      if (pathname === "/api/app/store-status" && method === "GET") {
        return await handleAppStoreStatus(request);
      }
      if (pathname === "/api/app/catalog" && method === "GET") {
        return await handleAppCatalog(request);
      }
      if (pathname === "/api/app/location/reverse" && method === "GET") {
        return await handleAppLocationReverse(request);
      }
      if (pathname === "/api/app/location/ip" && method === "GET") {
        return await handleAppLocationIp(request);
      }
      if (pathname === "/api/app/profile") {
        if (method === "GET") return await handleAppGetProfile(request);
        if (method === "POST") return await handleAppSaveProfile(request);
      }
      if (pathname === "/api/app/analytics/event" && method === "POST") {
        return await handleAppAnalyticsEvent(request);
      }
      if (pathname === "/api/app/cart/sync" && method === "POST") {
        return await handleAppCartSync(request);
      }
      if (pathname === "/api/app/voice/capabilities" && method === "GET") {
        return await handleAppVoiceCapabilities();
      }
      if (pathname === "/api/app/voice/transcribe" && method === "POST") {
        return await handleAppVoiceTranscribe(request);
      }
      if (pathname === "/api/app/train/search" && method === "GET") {
        return await handleAppTrainSearch(request);
      }
      if (pathname.startsWith("/api/app/pnr/") && method === "GET") {
        const pnr = pathname.slice("/api/app/pnr/".length);
        return await handleAppPnr(request, pnr);
      }
      const trainLiveMatch = pathname.match(/^\/api\/app\/train\/([^/]+)\/live$/);
      if (trainLiveMatch && method === "GET") {
        return await handleAppTrainLive(request, trainLiveMatch[1]);
      }
      const stationLiveMatch = pathname.match(/^\/api\/app\/station\/([^/]+)\/live$/);
      if (stationLiveMatch && method === "GET") {
        return await handleAppStationLive(request, stationLiveMatch[1]);
      }
      if (pathname === "/api/app/orders") {
        if (method === "GET") return await handleAppGetOrders(request);
        if (method === "POST") return await handleAppCreateOrder(request);
      }
      const orderStatusMatch = pathname.match(/^\/api\/app\/orders\/([^/]+)\/status$/);
      if (orderStatusMatch && method === "PATCH") {
        return await handleAppUpdateOrderStatus(request, orderStatusMatch[1]);
      }
      if (pathname === "/api/app/suggest-product" && method === "POST") {
        return await handleAppSuggestProduct(request);
      }
      if (pathname === "/api/app/train-request" && method === "POST") {
        return await handleAppTrainRequest(request);
      }
      if (pathname === "/api/app/contact" && method === "POST") {
        return await handleAppContact(request);
      }
      return new Response(JSON.stringify({ success: false, error: "Not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...STRICT_API_SECURITY_HEADERS },
      });
    }

    if (pathname === "/api") {
      if (method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json", ...STRICT_API_SECURITY_HEADERS },
        });
      }
      return await apiIndexHandler(request);
    }

    if (pathname === "/api/railkit/pnr") {
      if (method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json", ...PRIVATE_PNR_HEADERS },
        });
      }
      try {
        const res = await pnrHandler(request);
        // Ensure private headers are attached to prevent any intermediate caching
        const headers = new Headers(res.headers);
        Object.entries(PRIVATE_PNR_HEADERS).forEach(([k, v]) => headers.set(k, v));
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers,
        });
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, error: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json", ...PRIVATE_PNR_HEADERS } }
        );
      }
    }

    if (pathname === "/api/pnr-status") {
      if (method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json", ...PRIVATE_PNR_HEADERS },
        });
      }
      try {
        const res = await pnrStatusHandler(request as any);
        const headers = new Headers(res.headers);
        Object.entries(PRIVATE_PNR_HEADERS).forEach(([k, v]) => headers.set(k, v));
        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers,
        });
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, error: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json", ...PRIVATE_PNR_HEADERS } }
        );
      }
    }

    if (pathname === "/api/railkit/train") {
      if (method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await trainHandler(request);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, error: "Train status lookup error" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/railkit/search") {
      if (method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await railkitSearchHandler(request);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, error: "RailKit search error" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/trains/search" || pathname === "/api/trains") {
      if (method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await trainSearchHandler(request);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, error: "Train search error" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/contact") {
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await contactHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, message: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/waitlist") {
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await waitlistHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, message: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/hiring") {
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await hiringHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, message: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/vendors") {
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await vendorsHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, message: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/partner") {
      if (method === "GET") {
        try {
          return await partnerCityCheckHandler(request as any);
        } catch (err: any) {
          return new Response(
            JSON.stringify({ exists: false, message: "City check temporarily unavailable." }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }
      }
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await partnerHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, message: "An unexpected error occurred. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/train-alert") {
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await trainAlertHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, message: "Could not register alert. Please try again." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    if (pathname === "/api/blog/summarize") {
      if (method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        return await summarizeHandler(request as any);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ success: false, error: "Summarization failed" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    // ─── STATIC ASSETS & PRE-RENDERED PAGES ───
    if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
      // 1. Try fetching exact asset / page directly
      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404) {
        return withEdgeBoostHeaders(assetResponse, pathname);
      }

      // 2. Clean URL fallback (e.g. /about -> /about.html or /about/index.html)
      if (!pathname.includes(".") && pathname !== "/") {
        const cleanPathHtml = `${pathname.replace(/\/$/, "")}.html`;
        const htmlRequest = new Request(new URL(cleanPathHtml, request.url).toString(), request);
        const htmlResponse = await env.ASSETS.fetch(htmlRequest);
        if (htmlResponse.status !== 404) {
          return withEdgeBoostHeaders(htmlResponse, pathname);
        }

        const indexPathHtml = `${pathname.replace(/\/$/, "")}/index.html`;
        const indexRequest = new Request(new URL(indexPathHtml, request.url).toString(), request);
        const indexResponse = await env.ASSETS.fetch(indexRequest);
        if (indexResponse.status !== 404) {
          return withEdgeBoostHeaders(indexResponse, pathname);
        }
      }

      // 3. Fallback to custom branded 404 page (resolve clean /404 -> /_not-found without returning an empty 308 redirect)
      for (const fallbackPath of ["/404", "/_not-found", "/404.html", "/_not-found.html"]) {
        const nfUrl = new URL(fallbackPath, request.url);
        let nfRes = await env.ASSETS.fetch(new Request(nfUrl.toString(), { method: "GET" }));
        if (nfRes.status >= 300 && nfRes.status < 400) {
          const loc = nfRes.headers.get("location");
          if (loc) {
            const resolvedUrl = new URL(loc, request.url);
            nfRes = await env.ASSETS.fetch(new Request(resolvedUrl.toString(), { method: "GET" }));
          }
        }
        if (nfRes.status === 200) {
          return withEdgeBoostHeaders(
            new Response(nfRes.body, {
              status: 404,
              statusText: "Not Found",
              headers: nfRes.headers,
            }),
            pathname
          );
        }
      }

      return withEdgeBoostHeaders(assetResponse, pathname);
    }

    // Fallback if no ASSETS binding is present
    return new Response("RailQuick Worker Online", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  },
};
