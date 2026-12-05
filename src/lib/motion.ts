export type MotionPrefs = { reduce: boolean; haptic: boolean; sound: boolean };
export const DEFAULT_MOTION: MotionPrefs = { reduce: false, haptic: true, sound: true };

const KEY = "px:motion";
let current: MotionPrefs = { ...DEFAULT_MOTION };
const listeners = new Set<(p: MotionPrefs) => void>();

export function getMotion(): MotionPrefs { return { ...current }; }

export function loadMotion(): MotionPrefs {
  try { const r = localStorage.getItem(KEY); if (r) current = { ...DEFAULT_MOTION, ...JSON.parse(r) }; } catch {}
  if (typeof document !== "undefined") {
    document.documentElement.dataset.motion = calmNow() ? "reduce" : "full";
  }
  return { ...current };
}

export function setMotion(patch: Partial<MotionPrefs>): MotionPrefs {
  current = { ...current, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch {}
  if (typeof document !== "undefined") {
    document.documentElement.dataset.motion = calmNow() ? "reduce" : "full";
  }
  listeners.forEach(l => l({ ...current }));
  return { ...current };
}

export function subscribeMotion(l: (p: MotionPrefs) => void): () => void {
  listeners.add(l); return () => { listeners.delete(l); };
}

export function calmNow(): boolean {
  if (typeof window === "undefined") return true;
  return current.reduce || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function buzz(p: number | number[] = 8): void {
  if (!current.haptic || calmNow()) return;
  try { navigator.vibrate?.(p); } catch {}
}

let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    if (!ctx) ctx = new C();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

/** Pop pendek — dipakai untuk tap, suka, ganti mood. */
export function pop(freq = 520, dur = 0.11, gain = 0.05): void {
  if (!current.sound) return;
  const c = ac(); if (!c) return;
  try {
    const t = c.currentTime;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.9, t + dur * 0.55);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch {}
}

/** Chime naik — dipakai saat suka menyala. */
export function chime(): void {
  if (!current.sound) return;
  const c = ac(); if (!c) return;
  try {
    [660, 880, 1320].forEach((f, i) => {
      const t = c.currentTime + i * 0.055;
      const o = c.createOscillator(); const g = c.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + 0.22);
    });
  } catch {}
}

export const blip = pop;
export const tick = pop;
export const haptic = buzz;