import { NextRequest } from 'next/server';
import { guardApiRequest } from '@/lib/apiSecurity';
import { handleAppVoiceTranscribe } from '@/lib/appServer';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, {
    scope: 'app:voice-transcribe',
    limitPerMinute: 30,
    requireJsonPost: true,
    maxContentLengthBytes: 3_500_000,
  });
  if (denied) return denied;
  return handleAppVoiceTranscribe(request);
}
