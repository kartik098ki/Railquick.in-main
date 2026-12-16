import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppPnr } from '@/lib/appServer';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pnr: string }> }
) {
  const denied = guardApiRequest(request, { scope: 'app:pnr', limitPerMinute: 40 });
  if (denied) return denied;
  const { pnr } = await context.params;
  return handleAppPnr(request, pnr);
}
