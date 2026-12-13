const GLOBAL_ENV_KEY = "__RAILQUICK_WORKER_ENV__";

type EnvMap = Record<string, string | undefined>;

/**
 * Mirrors Cloudflare Worker runtime `env` bindings onto `globalThis` (and `process.env` when mutable)
 * so every bundled route/service can reliably read runtime secrets even in strict `workerd` isolates.
 */
export function setWorkerRuntimeEnv(env: Record<string, unknown> | undefined | null): void {
  if (!env || typeof env !== "object") return;
  const g = globalThis as Record<string, unknown>;
  const store: EnvMap = (g[GLOBAL_ENV_KEY] as EnvMap) || {};

  for (const [key, val] of Object.entries(env)) {
    if (typeof val === "string" && val.trim()) {
      const clean = val.trim();
      store[key] = clean;
      try {
        if (typeof process !== "undefined" && process.env && !process.env[key]) {
          process.env[key] = clean;
        }
      } catch {
        // Ignore if `process.env` is non-writable in `workerd`
      }
    }
  }

  g[GLOBAL_ENV_KEY] = store;
}

export function getRuntimeEnv(name: string, fallback = ""): string {
  const g = globalThis as Record<string, unknown>;
  const store = g[GLOBAL_ENV_KEY] as EnvMap | undefined;
  const fromGlobal = typeof store?.[name] === "string" ? store[name] : "";
  if (fromGlobal && fromGlobal.trim()) return fromGlobal.trim();

  try {
    const fromProc = typeof process !== "undefined" ? process.env?.[name] : "";
    if (fromProc && fromProc.trim()) return fromProc.trim();
  } catch {
    // Ignore restricted process access
  }

  return fallback;
}
