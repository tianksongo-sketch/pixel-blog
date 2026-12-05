export type LibItem = { id: string; title: string; readMin: number; ts: number };
export type Resume = { id: string; title: string; pct: number; ts: number };

const LIB = "px:lib", RES = "px:resume", PET = "px:petals";

function get<T>(k: string, fb: T): T {
  try { const r = localStorage.getItem(k); return r ? (JSON.parse(r) as T) : fb; } catch { return fb; }
}
function set(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  if (k === LIB) dispatchEvent(new Event("px:lib"));
}

export function readLib(): LibItem[] { return get<LibItem[]>(LIB, []); }
export function inLib(id: string): boolean { return readLib().some(x => x.id === id); }
export function addLib(item: Omit<LibItem, "ts">): LibItem[] {
  const next = [ { ...item, ts: Date.now() }, ...readLib().filter(x => x.id !== item.id) ].slice(0, 40);
  set(LIB, next); return next;
}
export function removeLib(id: string): LibItem[] { const next = readLib().filter(x => x.id !== id); set(LIB, next); return next; }
export function clearLib(): LibItem[] { set(LIB, []); return []; }

export function readResume(): Resume | null { return get<Resume | null>(RES, null); }
export function writeResume(r: Resume): void { set(RES, r); }
export function clearResume(): void { try { localStorage.removeItem(RES); } catch {} dispatchEvent(new Event("px:lib")); }

export function petalsOn(): boolean { return get<boolean>(PET, true); }
export function setPetals(v: boolean): void { set(PET, v); }
