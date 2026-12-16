import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppTrainLive } from '@/lib/appServer';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ trainNo: string }> }
) {
  const denied = guardApiRequest(request, { scope: 'app:train-live', limitPerMinute: 60 });
  if (denied) return denied;
  const { trainNo } = await context.params;
  return handleAppTrainLive(request, trainNo);
}
