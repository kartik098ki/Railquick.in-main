import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppUpdateOrderStatus } from '@/lib/appServer';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const denied = guardApiRequest(request, { scope: 'app:orders-patch', limitPerMinute: 40 });
  if (denied) return denied;
  const { id } = await context.params;
  return handleAppUpdateOrderStatus(request, id);
}
