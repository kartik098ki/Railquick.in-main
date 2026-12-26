import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppGetOrders, handleAppCreateOrder } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:orders-get', limitPerMinute: 90 });
  if (denied) return denied;
  return handleAppGetOrders(request);
}

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:orders-post',
    limitPerMinute: 30,
    requireJsonPost: true,
    maxContentLengthBytes: 131_072,
  });
  if (denied) return denied;
  return handleAppCreateOrder(request);
}
