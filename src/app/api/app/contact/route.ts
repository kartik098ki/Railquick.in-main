import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppContact } from '@/lib/appServer';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:contact',
    limitPerMinute: 20,
    requireJsonPost: true,
  });
  if (denied) return denied;
  return handleAppContact(request);
}
