import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppStoreStatus } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:store-status', limitPerMinute: 120 });
  if (denied) return denied;
  return handleAppStoreStatus(request);
}
