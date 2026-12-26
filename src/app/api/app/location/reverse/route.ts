import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppLocationReverse } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:location-reverse', limitPerMinute: 90 });
  if (denied) return denied;
  return handleAppLocationReverse(request);
}
