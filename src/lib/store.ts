/* Local storage for favorites, reading history, saved posts, badges,
   reader preferences, and fun settings. One key, one source of truth. */

export type Saved = { id: string; title: string; excerpt: string; ts: number };
export type Hist = { id: string; title: string; pct: number; ts: number };
export type Reader = { size: number; lead: number; width: number; serif: boolean };
export type Fun = { mascot: boolean; sparkle: boolean; cheer: boolean };

export type Badge = { id: string; label: string; note: string; icon: string };

export const BADGES: Badge[] = [
  { id: "first", label: "Langkah Pertama", note: "Membuka tulisan pertamamu", icon: "flag" },
  { id: "explorer", label: "Penjelajah Warna", note: "Mencoba 5 suasana berbeda", icon: "palette" },
  { id: "collector", label: "Kolektor", note: "Menyimpan 3 tulisan", icon: "bookmarks" },
  { id: "hearts", label: "Pemberi Hati", note: "Menyukai 3 tulisan", icon: "favorite" },
  { id: "deep", label: "Pembaca Tekun", note: "Membaca sampai 90%", icon: "auto_stories" },
  { id: "seeker", label: "Sang Pencari", note: "Memakai pencarian", icon: "search" },
  { id: "rainbow", label: "Pelangi Penuh", note: "Mencoba 12 suasana", icon: "looks" },
  { id: "night", label: "Penjaga Malam", note: "Membaca lewat tengah malam", icon: "dark_mode" }
];

type State = {
  saved: Saved[]; hist: Hist[]; reader: Reader; fun: Fun;
  badges: string[]; moods: string[]; likes: number; reads: number; resumeHidden: boolean;
};

const KEY = "px:lib";
const DEF: State = {
  saved: [], hist: [], reader: { size: 17, lead: 1.8, width: 760, serif: false },
  fun: { mascot: true, sparkle: true, cheer: true },
  badges: [], moods: [], likes: 0, reads: 0, resumeHidden: false
};

let s: State = { ...DEF };
const subs = new Set<(v: State) => void>();
let loaded = false;

function applyReader(r: Reader) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--read-size", `${r.size}px`);
  root.style.setProperty("--read-lead", String(r.lead));
  root.style.setProperty("--read-width", `${r.width}px`);
  root.style.setProperty("--read-font", r.serif ? '"Iowan Old Style","Palatino Linotype",Georgia,serif' : "var(--font-body)");
}

export function load(): State {
  if (loaded) return { ...s };
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<State>;
      s = {
        ...DEF, ...p,
        reader: { ...DEF.reader, ...(p.reader ?? {}) },
        fun: { ...DEF.fun, ...(p.fun ?? {}) },
        saved: Array.isArray(p.saved) ? p.saved.slice(0, 60) : [],
        hist: Array.isArray(p.hist) ? p.hist.slice(0, 24) : [],
        badges: Array.isArray(p.badges) ? p.badges : [],
        moods: Array.isArray(p.moods) ? p.moods : []
      };
    }
  } catch { /* abaikan */ }
  applyReader(s.reader);
  return { ...s };
}

function commit(next: State) {
  s = next;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* abaikan */ }
  subs.forEach(f => f({ ...s }));
}

export function get(): State { return { ...s }; }
export function subscribe(f: (v: State) => void): () => void { subs.add(f); return () => { subs.delete(f); }; }

export type DelightKind = "mood" | "like" | "save" | "unsave" | "badge" | "read" | "search" | "poke" | "hello";
export function delight(kind: DelightKind, text?: string) {
  if (typeof window === "undefined") return;
  dispatchEvent(new CustomEvent("px:delight", { detail: { kind, text } }));
}

function unlock(id: string) {
  if (s.badges.includes(id)) return;
  const b = BADGES.find(x => x.id === id);
  if (!b) return;
  commit({ ...s, badges: [...s.badges, id] });
  delight("badge", b.label);
}

export function toggleSave(p: { id: string; title: string; excerpt: string }): boolean {
  const has = s.saved.some(x => x.id === p.id);
  const saved = has ? s.saved.filter(x => x.id !== p.id) : [{ ...p, ts: Date.now() }, ...s.saved].slice(0, 60);
  commit({ ...s, saved });
  delight(has ? "unsave" : "save", has ? "Dilepas dari simpanan" : "Masuk ke simpanan!");
  if (saved.length >= 3) unlock("collector");
  return !has;
}
export function isSaved(id: string): boolean { return s.saved.some(x => x.id === id); }
export function removeSaved(id: string) { commit({ ...s, saved: s.saved.filter(x => x.id !== id) }); }
export function clearSaved() { commit({ ...s, saved: [] }); }

export function setHist(h: Hist) {
  const rest = s.hist.filter(x => x.id !== h.id);
  commit({ ...s, hist: [h, ...rest].slice(0, 24) });
}
export function lastRead(): Hist | null {
  const h = s.hist.find(x => x.pct > 4 && x.pct < 96);
  return h ?? null;
}
export function hideResume(v: boolean) { commit({ ...s, resumeHidden: v }); }

export function setReader(p: Partial<Reader>) {
  const reader = { ...s.reader, ...p };
  commit({ ...s, reader });
  applyReader(reader);
}
export function setFun(p: Partial<Fun>) { commit({ ...s, fun: { ...s.fun, ...p } }); }

export function noteMood(id: string) {
  if (s.moods.includes(id)) return;
  const moods = [...s.moods, id];
  commit({ ...s, moods });
  if (moods.length >= 5) unlock("explorer");
  if (moods.length >= 12) unlock("rainbow");
}
export function noteLike() {
  const likes = s.likes + 1;
  commit({ ...s, likes });
  if (likes >= 3) unlock("hearts");
}
export function noteRead(id: string) {
  const seen = s.hist.some(x => x.id === id);
  if (!seen) { commit({ ...s, reads: s.reads + 1 }); unlock("first"); }
  const h = new Date().getHours();
  if (h >= 0 && h < 5) unlock("night");
}
export function noteDeep() { unlock("deep"); }
export function noteSearch() { unlock("seeker"); }
export function resetAll() { commit({ ...DEF }); applyReader(DEF.reader); }
