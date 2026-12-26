import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppVoiceCapabilities } from '@/lib/appServer';

export async function GET(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'app:voice-capabilities', limitPerMinute: 60 });
  if (denied) return denied;
  return handleAppVoiceCapabilities();
}
