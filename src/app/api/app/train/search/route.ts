import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppTrainSearch } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:train-search', limitPerMinute: 60 });
  if (denied) return denied;
  return handleAppTrainSearch(request);
}
