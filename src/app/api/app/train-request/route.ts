import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppTrainRequest } from '@/lib/appServer';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:train-request',
    limitPerMinute: 30,
    requireJsonPost: true,
  });
  if (denied) return denied;
  return handleAppTrainRequest(request);
}
