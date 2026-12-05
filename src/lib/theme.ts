export type MoodId = "lemon" | "bubblegum" | "tangerine" | "acid" | "sky" | "lilac";
export type Mode = "auto" | "light" | "dark";
export type Vars = Record<string, string>;

type Mood = {
  id: MoodId; name: string; tag: string;
  bg: string; s1: string; s2: string; s3: string;
  ink: string; ink2: string; ink3: string;
  line: string; line2: string; pop: string;
  a1: string; a2: string; a3: string; a4: string;
  onA: string; bad: string;
};

/* Setiap suasana adalah bidang warna penuh — tidak ada kanvas gelap. */
export const MOODS: Mood[] = [
  {
    id: "lemon", name: "Lemon Riot", tag: "Kuning penuh",
    bg: "#FFDD00", s1: "#FFEB66", s2: "#FFF29E", s3: "#FFF8CC",
    ink: "#1C1600", ink2: "rgba(28,22,0,.76)", ink3: "rgba(28,22,0,.58)",
    line: "rgba(28,22,0,.22)", line2: "rgba(28,22,0,.46)", pop: "rgba(28,22,0,.62)",
    a1: "#D1005C", a2: "#1B3BFF", a3: "#6B14E6", a4: "#006B45", onA: "#FFFFFF", bad: "#A30020"
  },
  {
    id: "bubblegum", name: "Bubblegum", tag: "Pink penuh",
    bg: "#FF6FA8", s1: "#FF9CC4", s2: "#FFC0D9", s3: "#FFDDEA",
    ink: "#2B0014", ink2: "rgba(43,0,20,.78)", ink3: "rgba(43,0,20,.6)",
    line: "rgba(43,0,20,.24)", line2: "rgba(43,0,20,.48)", pop: "rgba(43,0,20,.6)",
    a1: "#0047CC", a2: "#5C00C7", a3: "#006B45", a4: "#A33C00", onA: "#FFFFFF", bad: "#8F0018"
  },
  {
    id: "tangerine", name: "Tangerine", tag: "Oranye penuh",
    bg: "#FF8A2B", s1: "#FFA95C", s2: "#FFC694", s3: "#FFDFC2",
    ink: "#2B1200", ink2: "rgba(43,18,0,.78)", ink3: "rgba(43,18,0,.6)",
    line: "rgba(43,18,0,.24)", line2: "rgba(43,18,0,.48)", pop: "rgba(43,18,0,.6)",
    a1: "#0047CC", a2: "#C7005E", a3: "#5C00C7", a4: "#006B45", onA: "#FFFFFF", bad: "#8F0018"
  },
  {
    id: "acid", name: "Acid Lime", tag: "Hijau penuh",
    bg: "#C6FF1B", s1: "#D9FF66", s2: "#E6FF9E", s3: "#F1FFCC",
    ink: "#16200A", ink2: "rgba(22,32,10,.76)", ink3: "rgba(22,32,10,.58)",
    line: "rgba(22,32,10,.22)", line2: "rgba(22,32,10,.46)", pop: "rgba(22,32,10,.6)",
    a1: "#6B14E6", a2: "#D1005C", a3: "#0047CC", a4: "#006B45", onA: "#FFFFFF", bad: "#A30020"
  },
  {
    id: "sky", name: "Cyan Splash", tag: "Biru muda penuh",
    bg: "#3DDCFF", s1: "#7BE8FF", s2: "#A8F0FF", s3: "#D0F7FF",
    ink: "#00202B", ink2: "rgba(0,32,43,.78)", ink3: "rgba(0,32,43,.6)",
    line: "rgba(0,32,43,.24)", line2: "rgba(0,32,43,.48)", pop: "rgba(0,32,43,.6)",
    a1: "#C7005E", a2: "#1B3BFF", a3: "#6B14E6", a4: "#A33C00", onA: "#FFFFFF", bad: "#8F0018"
  },
  {
    id: "lilac", name: "Lilac Fizz", tag: "Ungu penuh",
    bg: "#B98BFF", s1: "#CDAEFF", s2: "#DFCBFF", s3: "#EDE2FF",
    ink: "#1E0A3C", ink2: "rgba(30,10,60,.78)", ink3: "rgba(30,10,60,.6)",
    line: "rgba(30,10,60,.24)", line2: "rgba(30,10,60,.48)", pop: "rgba(30,10,60,.6)",
    a1: "#0047CC", a2: "#C7005E", a3: "#006B45", a4: "#A33C00", onA: "#FFFFFF", bad: "#8F0018"
  }
];

export const SEEDS: string[] = MOODS.map(m => m.id);

export function isSeed(s?: string | null): s is string { return !!s && SEEDS.includes(s.toLowerCase()); }
export function randomSeed(exclude?: string): string {
  const pool = SEEDS.filter(s => s !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}
export function moodOf(id?: string | null): Mood {
  return MOODS.find(m => m.id === (id ?? "").toLowerCase()) ?? MOODS[0];
}

export function schemeVars(id?: string | null): { light: Vars; dark: Vars } {
  const m = moodOf(id);
  const v: Vars = {
    "primary": m.a1, "on-primary": m.onA,
    "primary-container": m.s2, "on-primary-container": m.ink,
    "secondary": m.a2, "on-secondary": m.onA,
    "secondary-container": m.s2, "on-secondary-container": m.ink,
    "tertiary": m.a3, "on-tertiary": m.onA,
    "tertiary-container": m.s2, "on-tertiary-container": m.ink,
    "error": m.bad, "on-error": "#FFFFFF",
    "error-container": m.bad, "on-error-container": "#FFFFFF",
    "surface": m.bg, "on-surface": m.ink, "on-surface-variant": m.ink2,
    "surface-container-lowest": m.s3, "surface-container-low": m.s1,
    "surface-container": m.s2, "surface-container-high": m.s3,
    "surface-container-highest": m.s3,
    "surface-dim": m.bg, "surface-bright": m.s3,
    "outline": m.line2, "outline-variant": m.line,
    "inverse-surface": m.ink, "inverse-on-surface": m.bg,
    "inverse-primary": m.a1, "surface-tint": m.a1,
    "scrim": "#000000", "shadow": "#000000",
    "d1": m.a1, "d2": m.a2, "d3": m.a3, "d4": m.a4,
    "bg": m.bg, "s1": m.s1, "s2": m.s2, "s3": m.s3,
    "ink": m.ink, "ink2": m.ink2, "ink3": m.ink3,
    "line": m.line, "line2": m.line2, "pop": m.pop,
    "on-a": m.onA, "bad": m.bad
  };
  return { light: v, dark: v };
}

export function varsToCss(v: Vars, important = false): string {
  return Object.entries(v).map(([k, val]) => `--md-${k}:${val}${important ? " !important" : ""}`).join(";");
}
export function themeCss(id?: string | null): string {
  const { light } = schemeVars(moodOf(id).id);
  return `:root{${varsToCss(light)};color-scheme:light}`;
}
export function updateThemeMetas(id: string, _mode?: Mode): void {
  if (typeof document === "undefined") return;
  const m = moodOf(id);
  document.querySelectorAll('meta[name="theme-color"]').forEach(el => el.setAttribute("content", m.bg));
}
export function applyThemeDom(id: string, _mode?: Mode): void {
  if (typeof document === "undefined") return;
  let el = document.getElementById("px-theme") as HTMLStyleElement | null;
  if (!el) { el = document.createElement("style"); el.id = "px-theme"; document.head.appendChild(el); }
  el.textContent = themeCss(id);
  const root = document.documentElement;
  const { light } = schemeVars(id);
  Object.entries(light).forEach(([k, v]) => root.style.setProperty(`--md-${k}`, v));
  root.dataset.mood = moodOf(id).id;
  updateThemeMetas(id);
}