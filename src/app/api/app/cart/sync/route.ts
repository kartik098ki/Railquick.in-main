import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppCartSync } from '@/lib/appServer';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:cart-sync',
    limitPerMinute: 90,
    requireJsonPost: true,
    maxContentLengthBytes: 131_072,
  });
  if (denied) return denied;
  return handleAppCartSync(request);
}
