/* Palet diambil dari kombinasi warna tradisional Jepang pada
   "A Dictionary of Color Combinations" (Wada Sanzo, Seigensha).
   Setiap suasana = satu kombinasi bidang penuh + aksen kontras. */

export type MoodId =
  | "yamabuki" | "nanohana" | "ukon"
  | "sakura" | "momohana" | "kurenai"
  | "sora" | "tsuyukusa" | "asagi" | "ruri"
  | "wakatake" | "tokiwa"
  | "fuji" | "kikyo"
  | "kohaku" | "sumi";

export type Family = "kuning" | "merah" | "biru" | "hijau" | "ungu" | "netral";
export type Mode = "auto" | "light" | "dark";
export type Vars = Record<string, string>;

type Mood = {
  id: MoodId; name: string; jp: string; combo: string; family: Family; dark: boolean;
  bg: string; s1: string; s2: string; s3: string;
  ink: string; ink2: string; ink3: string;
  line: string; line2: string; pop: string;
  a1: string; a2: string; a3: string; a4: string;
  onA: string; bad: string;
};

const D = (ink: string) => ({
  ink2: `color-mix(in srgb, ${ink} 78%, transparent)`,
  ink3: `color-mix(in srgb, ${ink} 58%, transparent)`,
  line: `color-mix(in srgb, ${ink} 24%, transparent)`,
  line2: `color-mix(in srgb, ${ink} 48%, transparent)`,
  pop: `color-mix(in srgb, ${ink} 62%, transparent)`
});

export const MOODS: Mood[] = [
  {
    id: "yamabuki", name: "Yamabuki × Kon", jp: "山吹 × 紺", combo: "Emas yamabuki, tinta kon, aksen ruri & kurenai",
    family: "kuning", dark: false,
    bg: "#FFB11B", s1: "#FFC44D", s2: "#FFD580", s3: "#FFE6B3", ink: "#0F2540",
    ...D("#0F2540"),
    a1: "#005CAF", a2: "#9F353A", a3: "#007B43", a4: "#66327C", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "nanohana", name: "Nanohana × Sumire", jp: "菜の花 × 菫", combo: "Kuning rapeseed, ungu sumire, merah beni",
    family: "kuning", dark: false,
    bg: "#FFEC47", s1: "#FFF27A", s2: "#FFF7A8", s3: "#FFFBD1", ink: "#2A2410",
    ...D("#2A2410"),
    a1: "#66327C", a2: "#9F353A", a3: "#005CAF", a4: "#007B43", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "ukon", name: "Ukon × Hanada", jp: "鬱金 × 縹", combo: "Kunyit ukon, indigo hanada, enji & tokiwa",
    family: "kuning", dark: false,
    bg: "#EFBB24", s1: "#F3CA55", s2: "#F7D986", s3: "#FAE8B7", ink: "#2A2008",
    ...D("#2A2008"),
    a1: "#006284", a2: "#9F353A", a3: "#007B43", a4: "#66327C", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "sakura", name: "Sakura × Enji", jp: "桜 × 臙脂", combo: "Kelopak sakura, cochineal enji, kikyō & tokiwa",
    family: "merah", dark: false,
    bg: "#FEDFE1", s1: "#FFEDEE", s2: "#FFF5F5", s3: "#FFFAFA", ink: "#4A1218",
    ...D("#4A1218"),
    a1: "#9F353A", a2: "#6A4C9C", a3: "#007B43", a4: "#8A5A00", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "momohana", name: "Momohana × Moegi", jp: "桃花 × 萌黄", combo: "Bunga persik, tunas moegi, ruri & sumire",
    family: "merah", dark: false,
    bg: "#F596AA", s1: "#F8AEBE", s2: "#FBC7D2", s3: "#FDDFE6", ink: "#3D0E1A",
    ...D("#3D0E1A"),
    a1: "#4F7A1F", a2: "#005CAF", a3: "#66327C", a4: "#A32E12", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "kurenai", name: "Kurenai × Gofun", jp: "紅 × 胡粉", combo: "Merah dalam kurenai, putih gofun, nanohana & sora",
    family: "merah", dark: true,
    bg: "#CB1B45", s1: "#A81539", s2: "#86102D", s3: "#640C22", ink: "#FFF6F8",
    ...D("#FFF6F8"),
    a1: "#FFEC47", a2: "#58B2DC", a3: "#68BE8D", a4: "#FFB11B", onA: "#2A2410", bad: "#FFD3D9"
  },
  {
    id: "sora", name: "Sora × Yamabuki", jp: "空 × 山吹", combo: "Langit sora, emas yamabuki, enji & sumire",
    family: "biru", dark: false,
    bg: "#58B2DC", s1: "#7CC4E4", s2: "#A3D6EC", s3: "#C9E7F4", ink: "#06263A",
    ...D("#06263A"),
    a1: "#9F353A", a2: "#66327C", a3: "#007B43", a4: "#8A5A00", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "tsuyukusa", name: "Tsuyukusa × Kuchinashi", jp: "露草 × 梔子", combo: "Bunga tsuyukusa, gardenia, enji & kikyō",
    family: "biru", dark: false,
    bg: "#2EA9DF", s1: "#5CBCE5", s2: "#8BCFEC", s3: "#B9E2F3", ink: "#04222F",
    ...D("#04222F"),
    a1: "#A32E12", a2: "#6A4C9C", a3: "#007B43", a4: "#8A5A00", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "asagi", name: "Asagi × Sango", jp: "浅葱 × 珊瑚", combo: "Biru pucat asagi, koral sango, sumire & moegi",
    family: "biru", dark: false,
    bg: "#33A6B8", s1: "#5FB9C7", s2: "#8BCCD6", s3: "#B7DFE5", ink: "#05262B",
    ...D("#05262B"),
    a1: "#A33A28", a2: "#66327C", a3: "#4F7A1F", a4: "#8A5A00", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "ruri", name: "Ruri × Nanohana", jp: "瑠璃 × 菜の花", combo: "Lapis ruri, kuning nanohana, wakatake & momohana",
    family: "biru", dark: true,
    bg: "#005CAF", s1: "#004A8F", s2: "#003A70", s3: "#002A52", ink: "#F0F7FF",
    ...D("#F0F7FF"),
    a1: "#FFEC47", a2: "#FFB11B", a3: "#68BE8D", a4: "#F596AA", onA: "#2A2410", bad: "#FFD3D9"
  },
  {
    id: "wakatake", name: "Wakatake × Beni", jp: "若竹 × 紅", combo: "Bambu muda wakatake, merah beni, ruri & sumire",
    family: "hijau", dark: false,
    bg: "#68BE8D", s1: "#8ACDA6", s2: "#ADDBC0", s3: "#D0E9D9", ink: "#0A2A18",
    ...D("#0A2A18"),
    a1: "#9F353A", a2: "#005CAF", a3: "#66327C", a4: "#8A5A00", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "tokiwa", name: "Tokiwa × Kuchinashi", jp: "常磐 × 梔子", combo: "Hijau abadi tokiwa, gardenia, nanohana & sora",
    family: "hijau", dark: true,
    bg: "#007B43", s1: "#006337", s2: "#004C2A", s3: "#00361E", ink: "#F0FFF6",
    ...D("#F0FFF6"),
    a1: "#FFEC47", a2: "#FBCA4D", a3: "#F596AA", a4: "#58B2DC", onA: "#2A2410", bad: "#FFD3D9"
  },
  {
    id: "fuji", name: "Fuji × Kariyasu", jp: "藤紫 × 刈安", combo: "Wisteria fuji, jerami kariyasu, wakatake & momohana",
    family: "ungu", dark: true,
    bg: "#7A5AB0", s1: "#6A4C9C", s2: "#573D82", s3: "#452F68", ink: "#F8F3FF",
    ...D("#F8F3FF"),
    a1: "#FFEC47", a2: "#FFB11B", a3: "#68BE8D", a4: "#F596AA", onA: "#2A2410", bad: "#FFD3D9"
  },
  {
    id: "kikyo", name: "Kikyō × Tamago", jp: "桔梗 × 卵", combo: "Bellflower kikyō, kuning tamago, wakatake & sango",
    family: "ungu", dark: true,
    bg: "#6A4C9C", s1: "#573D82", s2: "#452F68", s3: "#33224E", ink: "#F6F1FF",
    ...D("#F6F1FF"),
    a1: "#F9BF45", a2: "#FFEC47", a3: "#68BE8D", a4: "#F17C67", onA: "#2A2410", bad: "#FFD3D9"
  },
  {
    id: "kohaku", name: "Kohaku × Shironeri", jp: "琥珀 × 白練", combo: "Amber kohaku, sutra shironeri, enji & hanada",
    family: "netral", dark: false,
    bg: "#DAC9A6", s1: "#E4D7BC", s2: "#EEE4D2", s3: "#F7F0E3", ink: "#3A2C18",
    ...D("#3A2C18"),
    a1: "#8A5A00", a2: "#9F353A", a3: "#006284", a4: "#4F7A1F", onA: "#FFFFFF", bad: "#8F1020"
  },
  {
    id: "sumi", name: "Sumi × Yamabuki", jp: "墨 × 山吹", combo: "Tinta sumi, emas yamabuki, beni & sora",
    family: "netral", dark: true,
    bg: "#1C1C1C", s1: "#2A2A2A", s2: "#383838", s3: "#464646", ink: "#F7F5EC",
    ...D("#F7F5EC"),
    a1: "#FFB11B", a2: "#CB4042", a3: "#58B2DC", a4: "#68BE8D", onA: "#2A2410", bad: "#FFD3D9"
  }
];

export const FAMILIES: Array<{ id: Family | "semua"; label: string }> = [
  { id: "semua", label: "Semua" },
  { id: "kuning", label: "Kuning & Emas" },
  { id: "merah", label: "Merah & Pink" },
  { id: "biru", label: "Biru & Cyan" },
  { id: "hijau", label: "Hijau" },
  { id: "ungu", label: "Ungu" },
  { id: "netral", label: "Netral" }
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
    "error": m.bad, "on-error": m.dark ? "#2A0A10" : "#FFFFFF",
    "error-container": m.bad, "on-error-container": m.dark ? "#2A0A10" : "#FFFFFF",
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
  const m = moodOf(id);
  const { light } = schemeVars(m.id);
  return `:root{${varsToCss(light)};color-scheme:${m.dark ? "dark" : "light"}}`;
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
  root.dataset.tone = m.dark ? "dark" : "light";
  updateThemeMetas(id);
}
