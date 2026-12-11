// Local persistence adapter. Swappable for a real API client later.
const KEY = "lumabela:prototype:v1";

export const storage = {
  load<T>(): T | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  save<T>(value: T) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(value));
    } catch {
      // Storage full or blocked (e.g. private mode) — the prototype keeps working in memory.
    }
  },
  clear() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
  },
};
