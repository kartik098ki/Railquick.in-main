import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppLocationIp } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:location-ip', limitPerMinute: 60 });
  if (denied) return denied;
  return handleAppLocationIp(request);
}
