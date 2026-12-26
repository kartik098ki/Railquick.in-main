import type { UserLocationInfo } from '../types';

const LOC_GRANTED_CACHE_KEY = 'rq_user_location_live_v3';

export function readCachedGrantedLocation(): UserLocationInfo | null {
  try {
    const raw =
      window.localStorage.getItem(LOC_GRANTED_CACHE_KEY) ||
      window.sessionStorage.getItem(LOC_GRANTED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserLocationInfo;
    if (
      parsed?.permission !== 'granted' ||
      !parsed?.label ||
      !parsed?.fetchedAt ||
      parsed.label === 'Express Seat Delivery' ||
      parsed.label.toLowerCase().includes('dadri')
    ) {
      return null;
    }
    const age = Date.now() - new Date(parsed.fetchedAt).getTime();
    if (age < 12 * 60 * 60 * 1000) return parsed;
  } catch {}
  return null;
}

function writeGrantedCache(loc: UserLocationInfo) {
  if (loc.permission !== 'granted') return;
  try {
    const serialized = JSON.stringify(loc);
    window.localStorage.setItem(LOC_GRANTED_CACHE_KEY, serialized);
    window.sessionStorage.setItem(LOC_GRANTED_CACHE_KEY, serialized);
  } catch {}
}

async function reverseGeocodeArea(lat: number, lng: number): Promise<{ label: string; city?: string }> {
  // 1. Prefer backend Nominatim zoom=18 lookup with proper User-Agent for accurate Indian street/sector names
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `/api/app/location/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data?.label) {
        return { label: String(data.label), city: data.city ? String(data.city) : undefined };
      }
    }
  } catch {}

  // 2. Direct OpenStreetMap Nominatim zoom=18 backup
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      const addr = json?.address || {};
      const area =
        addr.neighbourhood ||
        addr.suburb ||
        addr.quarter ||
        addr.residential ||
        addr.city_district ||
        addr.town ||
        addr.village ||
        addr.road;
      const city = addr.city || addr.town || addr.state_district || addr.state;
      if (area && city && String(area).toLowerCase() !== String(city).toLowerCase()) {
        return { label: `${area}, ${city}`, city: String(city) };
      }
      if (area || city) {
        return { label: String(area || city), city: String(city || area) };
      }
    }
  } catch {}

  return {
    label: `GPS ${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E`,
  };
}

async function detectIpApproxLocation(permission: 'denied' | 'fallback'): Promise<UserLocationInfo> {
  const defaultLoc: UserLocationInfo = {
    label: permission === 'denied' ? 'Location permission off' : 'Live Location',
    city: '',
    fetchedAt: new Date().toISOString(),
    permission,
  };
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3800);
    const res = await fetch('/api/app/location/ip', { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data?.label && data.label !== 'Express Seat Delivery') {
        return {
          label: String(data.label),
          city: data.city ? String(data.city) : undefined,
          lat: typeof data.lat === 'number' ? data.lat : undefined,
          lng: typeof data.lng === 'number' ? data.lng : undefined,
          fetchedAt: new Date().toISOString(),
          permission,
        };
      }
    }
  } catch {}
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://ipwho.is/', { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const d = await res.json();
      if (d?.success !== false && (d?.city || d?.region)) {
        const city = String(d.city || d.region || '').trim();
        const region = String(d.region || '').trim();
        const label = city && region && city.toLowerCase() !== region.toLowerCase() ? `${city}, ${region}` : city || region;
        return {
          label,
          city: city || region,
          lat: typeof d.latitude === 'number' ? d.latitude : undefined,
          lng: typeof d.longitude === 'number' ? d.longitude : undefined,
          fetchedAt: new Date().toISOString(),
          permission,
        };
      }
    }
  } catch {}
  return defaultLoc;
}

/**
 * Fetches accurate device coordinates at Blinkit/Amazon speed by racing fast OS Wi-Fi/network triangulation
 * against high-accuracy GPS, resolving area via Nominatim zoom=18. Never presents wrong ISP telecom PoP towns.
 */
export async function detectUserLocation(forceRefresh = false): Promise<UserLocationInfo> {
  if (!forceRefresh) {
    const cached = readCachedGrantedLocation();
    if (cached) return cached;
  }

  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return {
      label: 'Location unavailable',
      city: '',
      fetchedAt: new Date().toISOString(),
      permission: 'fallback',
    };
  }

  const queryPosition = (highAccuracy: boolean, timeoutMs: number, maxAgeMs: number) =>
    new Promise<GeolocationPosition>((resolvePos, rejectPos) => {
      let done = false;
      const timer = window.setTimeout(() => {
        if (done) return;
        done = true;
        rejectPos({ code: 3 });
      }, timeoutMs + 250);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (done) return;
          done = true;
          window.clearTimeout(timer);
          resolvePos(pos);
        },
        (err) => {
          if (done) return;
          done = true;
          window.clearTimeout(timer);
          rejectPos(err);
        },
        { enableHighAccuracy: highAccuracy, timeout: timeoutMs, maximumAge: maxAgeMs }
      );
    });

  try {
    // Race fast Wi-Fi/network lock (~150ms) and high-accuracy GPS lock simultaneously so UI resolves immediately
    const pos = await Promise.any([
      queryPosition(false, 3000, forceRefresh ? 0 : 120000),
      queryPosition(true, 4500, forceRefresh ? 0 : 60000),
    ]);
    const lat = Number(pos.coords.latitude.toFixed(5));
    const lng = Number(pos.coords.longitude.toFixed(5));
    const geo = await reverseGeocodeArea(lat, lng);
    const loc: UserLocationInfo = {
      lat,
      lng,
      label: geo.label,
      city: geo.city,
      fetchedAt: new Date().toISOString(),
      permission: 'granted',
    };
    writeGrantedCache(loc);
    return loc;
  } catch (aggErr: any) {
    const errors = Array.isArray(aggErr?.errors) ? aggErr.errors : [];
    const isDenied = errors.some((e: any) => e?.code === 1);
    return {
      label: isDenied ? 'Location permission off' : 'Location unavailable',
      city: '',
      fetchedAt: new Date().toISOString(),
      permission: isDenied ? 'denied' : 'fallback',
    };
  }
}

/**
 * Starts real-time OS/GPS tracking (`watchPosition`), updating locality smoothly as passenger moves.
 */
export function watchUserLocation(onUpdate: (loc: UserLocationInfo) => void): () => void {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return () => {};
  }
  let lastLat: number | null = null;
  let lastLng: number | null = null;
  let bestAccuracy = Infinity;
  let busy = false;

  const handlePos = async (pos: GeolocationPosition) => {
    const accuracy = Number(pos.coords.accuracy || 9999);
    if (bestAccuracy < 500 && accuracy > 3500) {
      return;
    }
    bestAccuracy = Math.min(bestAccuracy, accuracy);
    const lat = Number(pos.coords.latitude.toFixed(5));
    const lng = Number(pos.coords.longitude.toFixed(5));
    if (
      lastLat !== null &&
      lastLng !== null &&
      Math.abs(lat - lastLat) < 0.002 &&
      Math.abs(lng - lastLng) < 0.002
    ) {
      return;
    }
    if (busy) return;
    busy = true;
    lastLat = lat;
    lastLng = lng;
    try {
      const geo = await reverseGeocodeArea(lat, lng);
      const loc: UserLocationInfo = {
        lat,
        lng,
        label: geo.label,
        city: geo.city,
        fetchedAt: new Date().toISOString(),
        permission: 'granted',
      };
      writeGrantedCache(loc);
      onUpdate(loc);
    } finally {
      busy = false;
    }
  };

  const watchId = navigator.geolocation.watchPosition(
    handlePos,
    (err) => {
      if (err?.code !== 1) {
        navigator.geolocation.getCurrentPosition(handlePos, () => {}, {
          enableHighAccuracy: false,
          maximumAge: 60000,
          timeout: 8000,
        });
      }
    },
    { enableHighAccuracy: true, maximumAge: 15000, timeout: 12000 }
  );

  return () => {
    try {
      navigator.geolocation.clearWatch(watchId);
    } catch {}
  };
}
