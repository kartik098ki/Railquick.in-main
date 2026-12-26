import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppGetProfile, handleAppSaveProfile } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:profile-get', limitPerMinute: 90 });
  if (denied) return denied;
  return handleAppGetProfile(request);
}

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:profile-post',
    limitPerMinute: 60,
    requireJsonPost: true,
    maxContentLengthBytes: 65_536,
  });
  if (denied) return denied;
  return handleAppSaveProfile(request);
}
