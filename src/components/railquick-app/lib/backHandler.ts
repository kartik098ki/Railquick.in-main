import { useEffect, useRef } from 'react';

type BackHandler = () => boolean;

const handlers: Array<{ id: number; priority: number; fn: BackHandler }> = [];
let seq = 1;
let popstateAttached = false;
let sentinelTimer: number | null = null;

function isOnAppRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.startsWith('/app');
}

function armHistorySentinelIfNeeded() {
  if (typeof window === 'undefined' || !isOnAppRoute()) return;
  if (handlers.length === 0) return;
  try {
    const curState =
      window.history.state && typeof window.history.state === 'object'
        ? (window.history.state as Record<string, any>)
        : {};
    if (!curState.__rqTrap) {
      window.history.pushState(
        { ...curState, __rqTrap: true },
        '',
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      );
    }
  } catch {}
}

function scheduleSentinelSync() {
  if (typeof window === 'undefined') return;
  if (sentinelTimer !== null) window.clearTimeout(sentinelTimer);
  sentinelTimer = window.setTimeout(() => {
    sentinelTimer = null;
    armHistorySentinelIfNeeded();
  }, 0);
}

function ensureWebPopstateListener() {
  if (typeof window === 'undefined' || popstateAttached) return;
  popstateAttached = true;

  window.addEventListener('popstate', () => {
    if (!isOnAppRoute()) return;
    if (dispatchAppBack()) {
      // Wait for React state updates cleanly; re-arm sentinel if another sub-view/sheet remains open.
      window.setTimeout(() => {
        armHistorySentinelIfNeeded();
      }, 30);
    }
  });
}

/**
 * Registers an ordered back-button / gesture handler.
 * Higher priority (or more recently pushed equal-priority) handlers execute first.
 * Return `true` to consume the back event, or `false` to bubble to the previous handler.
 */
export function useBackHandler(enabled: boolean, onBack: BackHandler, priority = 10) {
  const fnRef = useRef(onBack);
  fnRef.current = onBack;

  useEffect(() => {
    if (!enabled) return;
    ensureWebPopstateListener();
    const entry = {
      id: seq++,
      priority,
      fn: () => fnRef.current(),
    };
    handlers.push(entry);
    scheduleSentinelSync();
    return () => {
      const idx = handlers.findIndex((h) => h.id === entry.id);
      if (idx !== -1) handlers.splice(idx, 1);
    };
  }, [enabled, priority]);
}

export function dispatchAppBack(): boolean {
  const ordered = [...handlers].sort((a, b) =>
    b.priority !== a.priority ? b.priority - a.priority : b.id - a.id
  );
  for (const h of ordered) {
    if (h.fn()) return true;
  }
  return false;
}
