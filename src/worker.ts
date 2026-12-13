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
import { POST as trainAlertHandler } from "./app/api/train-alert/route";
import { POST as summarizeHandler } from "./app/api/blog/summarize/route";
import { guardApiRequest, STRICT_API_SECURITY_HEADERS } from "./lib/apiSecurity";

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
  GEMINI_API_KEY?: string;
  RESEND_API_KEY?: string;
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
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-DNS-Prefetch-Control": "on",
  "X-TLS-Key-Exchange": "X25519MLKEM768, P-384",
  "X-Download-Options": "noopen",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co https://api.railkit.in; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://wa.me https://www.railquickapp.com https://railquickapp.com; object-src 'none';",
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
    // Populate process.env secrets from Cloudflare Worker env bindings if available
    if (env.RAILKIT_API_KEY && !process.env.RAILKIT_API_KEY) {
      process.env.RAILKIT_API_KEY = env.RAILKIT_API_KEY;
    }
    if (env.IRCTC_DEV_API_KEY && !process.env.IRCTC_DEV_API_KEY) {
      process.env.IRCTC_DEV_API_KEY = env.IRCTC_DEV_API_KEY;
    }
    if (env.NEXT_PUBLIC_SUPABASE_URL && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      process.env.NEXT_PUBLIC_SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
    }
    if (env.NEXT_PUBLIC_SUPABASE_ANON_KEY && !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    }
    if (env.SUPABASE_SERVICE_ROLE_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      process.env.SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
    }
    if (env.SECONDARY_SUPABASE_URL && !process.env.SECONDARY_SUPABASE_URL) {
      process.env.SECONDARY_SUPABASE_URL = env.SECONDARY_SUPABASE_URL;
    }
    if (env.SECONDARY_SUPABASE_SERVICE_ROLE_KEY && !process.env.SECONDARY_SUPABASE_SERVICE_ROLE_KEY) {
      process.env.SECONDARY_SUPABASE_SERVICE_ROLE_KEY = env.SECONDARY_SUPABASE_SERVICE_ROLE_KEY;
    }
    if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
      process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
    }
    if (env.RESEND_API_KEY && !process.env.RESEND_API_KEY) {
      process.env.RESEND_API_KEY = env.RESEND_API_KEY;
    }

    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method.toUpperCase();

    // ─── DYNAMIC API ROUTES (Protected by Strict Same-Origin & Rate-Limit Shield) ───
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      const apiDenied = guardApiRequest(request, {
        scope: `edge:${pathname}`,
        limitPerMinute: 60,
        requireJsonPost: method === "POST",
      });
      if (apiDenied) return apiDenied;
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

      // 3. Fallback to custom 404
      const notFoundRequest = new Request(new URL("/404.html", request.url).toString(), request);
      const notFoundResponse = await env.ASSETS.fetch(notFoundRequest);
      if (notFoundResponse.status !== 404) {
        return withEdgeBoostHeaders(
          new Response(notFoundResponse.body, {
            status: 404,
            statusText: "Not Found",
            headers: notFoundResponse.headers,
          }),
          pathname
        );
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
