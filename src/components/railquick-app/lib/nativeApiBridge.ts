export async function fetchPnrFromApi(pnr: string, userId?: string): Promise<any> {
  const headers: Record<string, string> = {};
  if (userId) headers['x-user-id'] = userId;
  const res = await fetch(`/api/app/pnr/${encodeURIComponent(pnr)}`, { headers });
  return res.json();
}

export async function fetchTrainLiveFromApi(
  trainNo: string,
  date?: string,
  exact?: boolean,
  userId?: string
): Promise<any> {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (exact) params.set('exact', '1');
  const headers: Record<string, string> = {};
  if (userId) headers['x-user-id'] = userId;
  const res = await fetch(`/api/app/train/${encodeURIComponent(trainNo)}/live?${params.toString()}`, { headers });
  return res.json();
}

export async function searchTrainsFromApi(query: string): Promise<any> {
  const res = await fetch(`/api/app/train/search?q=${encodeURIComponent(query)}`);
  return res.json();
}

export async function fetchStationLiveFromApi(code: string, hours = 4): Promise<any> {
  const res = await fetch(`/api/app/station/${encodeURIComponent(code)}/live?hours=${hours}`);
  return res.json();
}

export async function submitContactMessageFromApi(payload: {
  user_id?: string | null;
  full_name: string;
  email: string;
  phone?: string | null;
  topic: string;
  pnr_number?: string | null;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/app/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    return { ok: false, error: json.error || 'Could not send message.' };
  }
  return { ok: true };
}
