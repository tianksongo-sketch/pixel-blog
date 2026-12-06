/* Persistensi suasana warna untuk client dan SSR. */
const KEY = "px:mood";
const COOKIE = "px_theme";
const YEAR = 31536000;
export function cookieMood(): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|;\s*)px_theme=([^;]+)/);
  if (!m) return null;
  try { return decodeURIComponent(m[1]).toLowerCase(); } catch { return null; }
}
export function readMood(): string | null {
  if (typeof window === "undefined") return null;
  try { const v = localStorage.getItem(KEY); if (v) return v.toLowerCase(); } catch {}
  return cookieMood();
}
export function writeMood(id: string): void {
  if (typeof window === "undefined") return;
  const v = id.toLowerCase();
  try { localStorage.setItem(KEY, v); } catch {}
  try { document.cookie = `${COOKIE}=${encodeURIComponent(v)};path=/;max-age=${YEAR};SameSite=Lax`; } catch {}
}
