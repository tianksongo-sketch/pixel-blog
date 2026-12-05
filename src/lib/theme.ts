export type MoodId = "riot" | "soda" | "citrus" | "mint" | "cream" | "paper";
export type Mode = "auto" | "light" | "dark";
export type Vars = Record<string, string>;

type Mood = {
  id: MoodId; name: string; light: boolean;
  bg: string; s1: string; s2: string; s3: string;
  ink: string; ink2: string; ink3: string;
  line: string; line2: string;
  a1: string; a2: string; a3: string; a4: string;
  onA: string;
};

export const MOODS: Mood[] = [
  { id: "riot", name: "Candy Riot", light: false, bg: "#0D0A14", s1: "#171226", s2: "#1F1833", s3: "#2A2042", ink: "#FFF4FA", ink2: "rgba(255,244,250,.72)", ink3: "rgba(255,244,250,.5)", line: "rgba(255,244,250,.18)", line2: "rgba(255,244,250,.32)", a1: "#FF2D95", a2: "#C6FF3D", a3: "#00E5FF", a4: "#FFB020", onA: "#12060F" },
  { id: "soda", name: "Grape Soda", light: false, bg: "#0B0714", s1: "#150E24", s2: "#1D1433", s3: "#281C44", ink: "#F6F0FF", ink2: "rgba(246,240,255,.72)", ink3: "rgba(246,240,255,.5)", line: "rgba(246,240,255,.18)", line2: "rgba(246,240,255,.32)", a1: "#8B5CFF", a2: "#FF6FD8", a3: "#4DD0FF", a4: "#FFE03D", onA: "#0B0714" },
  { id: "citrus", name: "Citrus Pop", light: false, bg: "#140A05", s1: "#24140B", s2: "#301B10", s3: "#3E2416", ink: "#FFF6EC", ink2: "rgba(255,246,236,.72)", ink3: "rgba(255,246,236,.5)", line: "rgba(255,246,236,.18)", line2: "rgba(255,246,236,.32)", a1: "#FF6B2C", a2: "#FFD23F", a3: "#FF3D7F", a4: "#7CFF6B", onA: "#1A0A02" },
  { id: "mint", name: "Mint Rush", light: false, bg: "#04120E", s1: "#0A211A", s2: "#0F2E24", s3: "#153C2F", ink: "#EAFFF7", ink2: "rgba(234,255,247,.72)", ink3: "rgba(234,255,247,.5)", line: "rgba(234,255,247,.18)", line2: "rgba(234,255,247,.32)", a1: "#00FFA3", a2: "#2D7FFF", a3: "#FFF03D", a4: "#FF4D9D", onA: "#02120C" },
  { id: "cream", name: "Cream Soda", light: true, bg: "#FFF6EC", s1: "#FFFFFF", s2: "#FFEFE0", s3: "#FFE4CC", ink: "#1A1024", ink2: "rgba(26,16,36,.72)", ink3: "rgba(26,16,36,.52)", line: "rgba(26,16,36,.16)", line2: "rgba(26,16,36,.3)", a1: "#FF2D95", a2: "#6B4DFF", a3: "#00B894", a4: "#FF8A00", onA: "#FFFFFF" },
  { id: "paper", name: "Blueprint", light: true, bg: "#F0F2FF", s1: "#FFFFFF", s2: "#E4E8FF", s3: "#D6DCFF", ink: "#12142A", ink2: "rgba(18,20,42,.72)", ink3: "rgba(18,20,42,.52)", line: "rgba(18,20,42,.16)", line2: "rgba(18,20,42,.3)", a1: "#2D4DFF", a2: "#FF3D7F", a3: "#00C2A8", a4: "#FFB020", onA: "#FFFFFF" }
];

export const SEEDS: string[] = MOODS.map(m => m.id);

export function isSeed(s?: string | null): s is string {
  return !!s && SEEDS.includes(s.toLowerCase());
}
export function randomSeed(exclude?: string): string {
  const pool = SEEDS.filter(s => s !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}
export function moodOf(id?: string | null): Mood {
  return MOODS.find(m => m.id === (id ?? "").toLowerCase()) ?? MOODS[0];
}

function mix(a: string, b: string, pct: number): string {
  return `color-mix(in srgb, ${a} ${pct}%, ${b})`;
}

export function schemeVars(id?: string | null): { light: Vars; dark: Vars } {
  const m = moodOf(id);
  const v: Vars = {
    "primary": m.a1, "on-primary": m.onA,
    "primary-container": mix(m.a1, m.s1, 22), "on-primary-container": m.a1,
    "secondary": m.a2, "on-secondary": m.onA,
    "secondary-container": mix(m.a2, m.s1, 20), "on-secondary-container": m.a2,
    "tertiary": m.a3, "on-tertiary": m.onA,
    "tertiary-container": mix(m.a3, m.s1, 20), "on-tertiary-container": m.a3,
    "error": "#FF4D5E", "on-error": "#FFFFFF",
    "error-container": "rgba(255,77,94,.2)", "on-error-container": "#FF8A94",
    "surface": m.bg, "on-surface": m.ink, "on-surface-variant": m.ink2,
    "surface-container-lowest": m.bg, "surface-container-low": m.s1,
    "surface-container": m.s2, "surface-container-high": m.s3,
    "surface-container-highest": mix(m.ink, m.s3, 8),
    "surface-dim": m.bg, "surface-bright": m.s3,
    "outline": m.line2, "outline-variant": m.line,
    "inverse-surface": m.ink, "inverse-on-surface": m.bg,
    "inverse-primary": m.a1, "surface-tint": m.a1,
    "scrim": "#000000", "shadow": "#000000",
    "d1": m.a1, "d2": m.a2, "d3": m.a3, "d4": m.a4,
    "bg": m.bg, "s1": m.s1, "s2": m.s2, "s3": m.s3,
    "ink": m.ink, "ink2": m.ink2, "ink3": m.ink3,
    "line": m.line, "line2": m.line2, "on-a": m.onA
  };
  return { light: v, dark: v };
}

export function varsToCss(v: Vars, important = false): string {
  return Object.entries(v).map(([k, val]) => `--md-${k}:${val}${important ? " !important" : ""}`).join(";");
}

export function themeCss(id?: string | null): string {
  const m = moodOf(id);
  const { light } = schemeVars(m.id);
  return `:root{${varsToCss(light)};color-scheme:${m.light ? "light" : "dark"}}`;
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
  const m = moodOf(id);
  root.dataset.mood = m.id;
  root.dataset.tone = m.light ? "light" : "dark";
  updateThemeMetas(id);
}