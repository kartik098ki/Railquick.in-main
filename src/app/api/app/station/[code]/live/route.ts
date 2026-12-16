import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppStationLive } from '@/lib/appServer';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const denied = guardApiRequest(request, { scope: 'app:station-live', limitPerMinute: 60 });
  if (denied) return denied;
  const { code } = await context.params;
  return handleAppStationLive(request, code);
}
