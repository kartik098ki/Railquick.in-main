import { NextResponse } from "next/server";
import { guardApiRequest, STRICT_API_SECURITY_HEADERS } from "@/lib/apiSecurity";

export async function GET(request: Request) {
  const denied = guardApiRequest(request, { scope: "api-root", limitPerMinute: 20 });
  if (denied) return denied;

  return NextResponse.json(
    { ok: true, service: "railquick-api" },
    { headers: STRICT_API_SECURITY_HEADERS }
  );
}
