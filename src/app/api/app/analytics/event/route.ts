import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppAnalyticsEvent } from '@/lib/appServer';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:analytics-event',
    limitPerMinute: 120,
    requireJsonPost: true,
    maxContentLengthBytes: 65_536,
  });
  if (denied) return denied;
  return handleAppAnalyticsEvent(request);
}
