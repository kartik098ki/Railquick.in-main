import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppSuggestProduct } from '@/lib/appServer';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:suggest-product',
    limitPerMinute: 30,
    requireJsonPost: true,
  });
  if (denied) return denied;
  return handleAppSuggestProduct(request);
}
