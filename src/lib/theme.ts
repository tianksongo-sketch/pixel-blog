/* ==========================================================================
   ATLAS 1152 — 96 warna tradisional Jepang × 12 skema harmoni.
   Nama & nilai warna mengikuti khasanah Wada Sanzo (Seigensha, 1933–34).
   Indeks ringan dibangun saat muat; palet penuh dibangun malas + LRU.
   ========================================================================== */

export type Mode = "auto" | "light" | "dark";
export type Vars = Record<string, string>;
export type Family = "netral" | "merah" | "pink" | "jingga" | "kuning" | "hijau" | "biru" | "ungu";

type Swatch = { k: string; jp: string; ro: string; hex: string };

const S: Swatch[] = [
  { k: "shironeri", jp: "白練", ro: "Shironeri", hex: "#FCFAF2" },
  { k: "gofun", jp: "胡粉", ro: "Gofun", hex: "#FFFFFB" },
  { k: "kinari", jp: "生成", ro: "Kinari", hex: "#F7F5EC" },
  { k: "torinoko", jp: "鳥の子", ro: "Torinoko", hex: "#DAC9A6" },
  { k: "sakura", jp: "桜", ro: "Sakura", hex: "#FEDFE1" },
  { k: "toki", jp: "鴇", ro: "Toki", hex: "#EEA9A9" },
  { k: "nadeshiko", jp: "撫子", ro: "Nadeshiko", hex: "#DC9FB4" },
  { k: "sekichiku", jp: "石竹", ro: "Sekichiku", hex: "#E5ABBE" },
  { k: "momohana", jp: "桃花", ro: "Momohana", hex: "#F596AA" },
  { k: "momo", jp: "桃", ro: "Momo", hex: "#F47983" },
  { k: "kobai", jp: "紅梅", ro: "Kobai", hex: "#E16B8C" },
  { k: "tsutsuji", jp: "躑躅", ro: "Tsutsuji", hex: "#E95295" },
  { k: "botan", jp: "牡丹", ro: "Botan", hex: "#C1328E" },
  { k: "ichigo", jp: "苺", ro: "Ichigo", hex: "#B5495B" },
  { k: "beni", jp: "紅", ro: "Beni", hex: "#CB4042" },
  { k: "kurenai", jp: "紅深", ro: "Kurenai", hex: "#CB1B45" },
  { k: "kokia", jp: "深緋", ro: "Kokia", hex: "#C91F37" },
  { k: "enji", jp: "臙脂", ro: "Enji", hex: "#9F353A" },
  { k: "ebicha", jp: "葡萄茶", ro: "Ebicha", hex: "#6C2C2F" },
  { k: "aka", jp: "赤", ro: "Aka", hex: "#C3272B" },
  { k: "benihi", jp: "紅緋", ro: "Benihi", hex: "#E83929" },
  { k: "shu", jp: "朱", ro: "Shu", hex: "#E9546B" },
  { k: "sango", jp: "珊瑚", ro: "Sango", hex: "#F17C67" },
  { k: "araishu", jp: "洗朱", ro: "Araishu", hex: "#FB966E" },
  { k: "shishi", jp: "宍", ro: "Shishi", hex: "#F0A986" },
  { k: "terakaki", jp: "照柿", ro: "Terakaki", hex: "#C04D22" },
  { k: "benikaba", jp: "紅樺", ro: "Benikaba", hex: "#B4533C" },
  { k: "akakuchiba", jp: "赤朽葉", ro: "Akakuchiba", hex: "#DB8449" },
  { k: "kuchiba", jp: "朽葉", ro: "Kuchiba", hex: "#E2943B" },
  { k: "kohaku", jp: "琥珀", ro: "Kohaku", hex: "#CA7A2C" },
  { k: "kitsune", jp: "狐", ro: "Kitsune", hex: "#985F2A" },
  { k: "cha", jp: "茶", ro: "Cha", hex: "#965042" },
  { k: "kogecha", jp: "焦茶", ro: "Kogecha", hex: "#563F2E" },
  { k: "tobi", jp: "鳶色", ro: "Tobi", hex: "#724832" },
  { k: "kuwa", jp: "桑", ro: "Kuwa", hex: "#644D31" },
  { k: "kurumi", jp: "胡桃", ro: "Kurumi", hex: "#947A6D" },
  { k: "sabi", jp: "錆", ro: "Sabi", hex: "#6C5B4C" },
  { k: "tsuchi", jp: "土", ro: "Tsuchi", hex: "#B17370" },
  { k: "umenezumi", jp: "梅鼠", ro: "Umenezumi", hex: "#9E7A7A" },
  { k: "yamabuki", jp: "山吹", ro: "Yamabuki", hex: "#FFB11B" },
  { k: "ukon", jp: "鬱金", ro: "Ukon", hex: "#EFBB24" },
  { k: "tamago", jp: "卵", ro: "Tamago", hex: "#F9BF45" },
  { k: "kuchinashi", jp: "梔子", ro: "Kuchinashi", hex: "#FBCA4D" },
  { k: "nanohana", jp: "菜の花", ro: "Nanohana", hex: "#FFEC47" },
  { k: "kariyasu", jp: "刈安", ro: "Kariyasu", hex: "#E9CD4C" },
  { k: "ominaeshi", jp: "女郎花", ro: "Ominaeshi", hex: "#DDD23B" },
  { k: "hiwa", jp: "鶸", ro: "Hiwa", hex: "#BEC23F" },
  { k: "moegi", jp: "萌黄", ro: "Moegi", hex: "#7BA23F" },
  { k: "aoni", jp: "青丹", ro: "Aoni", hex: "#838A2D" },
  { k: "koke", jp: "苔", ro: "Koke", hex: "#6B7B3A" },
  { k: "rikyucha", jp: "利休茶", ro: "Rikyucha", hex: "#897D55" },
  { k: "wakatake", jp: "若竹", ro: "Wakatake", hex: "#68BE8D" },
  { k: "hisui", jp: "翡翠", ro: "Hisui", hex: "#38B48B" },
  { k: "midori", jp: "緑", ro: "Midori", hex: "#227D51" },
  { k: "tokiwa", jp: "常磐", ro: "Tokiwa", hex: "#007B43" },
  { k: "rokusho", jp: "緑青", ro: "Rokusho", hex: "#40836D" },
  { k: "chitosemidori", jp: "千歳緑", ro: "Chitosemidori", hex: "#36563C" },
  { k: "tetsu", jp: "鉄", ro: "Tetsu", hex: "#005243" },
  { k: "byakuroku", jp: "白緑", ro: "Byakuroku", hex: "#A8D8B9" },
  { k: "usuao", jp: "薄青", ro: "Usuao", hex: "#91B493" },
  { k: "fukagawa", jp: "深川", ro: "Fukagawa", hex: "#97A791" },
  { k: "rikyunezu", jp: "利休鼠", ro: "Rikyunezu", hex: "#707C74" },
  { k: "asagi", jp: "浅葱", ro: "Asagi", hex: "#33A6B8" },
  { k: "hanaasagi", jp: "花浅葱", ro: "Hanaasagi", hex: "#1E88A8" },
  { k: "shinbashi", jp: "新橋", ro: "Shinbashi", hex: "#0089A7" },
  { k: "nando", jp: "納戸", ro: "Nando", hex: "#0086AD" },
  { k: "sabiasagi", jp: "錆浅葱", ro: "Sabiasagi", hex: "#6699A1" },
  { k: "byakugun", jp: "白群", ro: "Byakugun", hex: "#78C2C4" },
  { k: "kamenozoki", jp: "瓶覗", ro: "Kamenozoki", hex: "#A5DEE4" },
  { k: "mizu", jp: "水", ro: "Mizu", hex: "#81C7D4" },
  { k: "chigusa", jp: "千草", ro: "Chigusa", hex: "#3A8FB7" },
  { k: "sora", jp: "空", ro: "Sora", hex: "#58B2DC" },
  { k: "tsuyukusa", jp: "露草", ro: "Tsuyukusa", hex: "#2EA9DF" },
  { k: "wasurenagusa", jp: "勿忘草", ro: "Wasurenagusa", hex: "#7DB9DE" },
  { k: "sei", jp: "青", ro: "Sei", hex: "#0095D9" },
  { k: "hanada", jp: "縹", ro: "Hanada", hex: "#006284" },
  { k: "ai", jp: "藍", ro: "Ai", hex: "#165E83" },
  { k: "ruri", jp: "瑠璃", ro: "Ruri", hex: "#005CAF" },
  { k: "rurikon", jp: "瑠璃紺", ro: "Rurikon", hex: "#1B2A5E" },
  { k: "kon", jp: "紺", ro: "Kon", hex: "#0F2540" },
  { k: "kachi", jp: "褐", ro: "Kachi", hex: "#08192D" },
  { k: "fuji", jp: "藤", ro: "Fuji", hex: "#8B81C3" },
  { k: "fujimurasaki", jp: "藤紫", ro: "Fujimurasaki", hex: "#8A6BBE" },
  { k: "fujinando", jp: "藤納戸", ro: "Fujinando", hex: "#6A6DA9" },
  { k: "shion", jp: "紫苑", ro: "Shion", hex: "#867BA9" },
  { k: "sumire", jp: "菫", ro: "Sumire", hex: "#66327C" },
  { k: "kikyo", jp: "桔梗", ro: "Kikyo", hex: "#6A4C9C" },
  { k: "ayame", jp: "菖蒲", ro: "Ayame", hex: "#6F3381" },
  { k: "kakitsubata", jp: "杜若", ro: "Kakitsubata", hex: "#622954" },
  { k: "murasaki", jp: "紫", ro: "Murasaki", hex: "#592C63" },
  { k: "kodaimurasaki", jp: "古代紫", ro: "Kodaimurasaki", hex: "#895B8A" },
  { k: "nibi", jp: "鈍色", ro: "Nibi", hex: "#656765" },
  { k: "hai", jp: "灰", ro: "Hai", hex: "#828282" },
  { k: "keshizumi", jp: "消炭", ro: "Keshizumi", hex: "#434343" },
  { k: "sumi", jp: "墨", ro: "Sumi", hex: "#1C1C1C" },
  { k: "kurotobi", jp: "黒鳶", ro: "Kurotobi", hex: "#3B2F2F" }
];

export type Harmony = { k: string; name: string; offs: [number, number, number, number]; lift: [number, number, number]; target: number };

export const HARMONIES: Harmony[] = [
  { k: "comp", name: "Komplementer", offs: [180, 150, 210, 30], lift: [.16, .32, .48], target: 4.6 },
  { k: "triad", name: "Triadik", offs: [120, 240, 60, 300], lift: [.16, .32, .48], target: 4.6 },
  { k: "split", name: "Belah", offs: [150, 210, 180, 330], lift: [.18, .36, .54], target: 4.6 },
  { k: "tetra", name: "Tetradik", offs: [90, 180, 270, 45], lift: [.16, .32, .48], target: 4.6 },
  { k: "square", name: "Bujur", offs: [90, 180, 270, 135], lift: [.14, .28, .44], target: 5.2 },
  { k: "analog", name: "Analog", offs: [30, 330, 60, 300], lift: [.20, .40, .58], target: 4.4 },
  { k: "warm", name: "Hangat", offs: [20, 40, 340, 60], lift: [.14, .30, .46], target: 4.8 },
  { k: "cool", name: "Sejuk", offs: [320, 280, 180, 240], lift: [.18, .36, .54], target: 4.6 },
  { k: "deep", name: "Pekat", offs: [180, 120, 240, 0], lift: [.08, .18, .30], target: 6.2 },
  { k: "soft", name: "Lembut", offs: [160, 200, 140, 220], lift: [.26, .48, .66], target: 3.8 },
  { k: "pop", name: "Kontras", offs: [180, 60, 300, 120], lift: [.12, .26, .40], target: 7.0 },
  { k: "dusk", name: "Senja", offs: [200, 160, 220, 140], lift: [.20, .38, .56], target: 4.8 }
];

const BY = new Map(S.map(s => [s.k, s]));
const HY = new Map(HARMONIES.map(h => [h.k, h]));

const rgbCache = new Map<string, [number, number, number]>();
const lumCache = new Map<string, number>();

function rgb(h: string): [number, number, number] {
  let v = rgbCache.get(h);
  if (!v) { const n = parseInt(h.slice(1), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; rgbCache.set(h, v); }
  return v;
}
const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
function mix(a: string, b: string, t: number): string {
  const A = rgb(a), B = rgb(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
const lin = (c: number) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
function lum(h: string): number {
  let v = lumCache.get(h);
  if (v === undefined) { const [r, g, b] = rgb(h); v = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); lumCache.set(h, v); }
  return v;
}
const ratio = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

function toHsl(h: string): [number, number, number] {
  const [r0, g0, b0] = rgb(h).map(v => v / 255) as [number, number, number];
  const mx = Math.max(r0, g0, b0), mn = Math.min(r0, g0, b0), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let hh = 0;
  if (mx === r0) hh = ((g0 - b0) / d + (g0 < b0 ? 6 : 0));
  else if (mx === g0) hh = (b0 - r0) / d + 2;
  else hh = (r0 - g0) / d + 4;
  return [hh * 60, s, l];
}
function fromHsl(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  return toHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
const hueOf = (h: string) => toHsl(h)[0];
const gap = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

function tune(color: string, against: string, target: number, dir: -1 | 1): string {
  if (ratio(color, against) >= target) return color;
  const to = dir < 0 ? "#000000" : "#FFFFFF";
  let lo = 0, hi = 1, best = mix(color, to, 1);
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    const c = mix(color, to, mid);
    if (ratio(c, against) >= target) { best = c; hi = mid; } else lo = mid;
  }
  return best;
}

const DEEP = ["enji", "ebicha", "kokia", "benikaba", "terakaki", "kitsune", "kogecha", "tobi", "kuwa",
  "aoni", "koke", "rikyucha", "chitosemidori", "tetsu", "rokusho", "hanada", "ai", "ruri", "rurikon",
  "kon", "sumire", "kikyo", "ayame", "kakitsubata", "murasaki", "botan", "ichigo", "cha"];
const BRIGHT = ["nanohana", "kariyasu", "ominaeshi", "tamago", "kuchinashi", "yamabuki", "hiwa",
  "sakura", "sekichiku", "momohana", "momo", "sango", "araishu", "shishi", "byakuroku", "wakatake",
  "hisui", "mizu", "kamenozoki", "byakugun", "sora", "wasurenagusa", "fuji", "shion", "nadeshiko", "toki"];

export type IndexEntry = {
  id: string; cid: string; hk: string; jp: string; ro: string; harmony: string;
  bg: string; family: Family; hue: number; dark: boolean;
};
export type Mood = IndexEntry & {
  name: string; combo: string;
  s1: string; s2: string; s3: string;
  ink: string; ink2: string; ink3: string; line: string; line2: string; pop: string;
  a1: string; a2: string; a3: string; a4: string; onA: string; bad: string;
};

function familyOf(hex: string): Family {
  const [h, s] = toHsl(hex);
  if (s < 0.13) return "netral";
  if (h < 16 || h >= 345) return "merah";
  if (h < 42) return "jingga";
  if (h < 68) return "kuning";
  if (h < 165) return "hijau";
  if (h < 255) return "biru";
  if (h < 300) return "ungu";
  return "pink";
}

export const CANVASES = S.map(s => {
  const [h] = toHsl(s.hex);
  return { ...s, family: familyOf(s.hex), hue: Math.round(h), dark: lum(s.hex) < 0.36 };
});
const CV = new Map(CANVASES.map(c => [c.k, c]));

export const INDEX: IndexEntry[] = [];
for (const c of CANVASES) {
  for (const h of HARMONIES) {
    INDEX.push({
      id: `${c.k}-${h.k}`, cid: c.k, hk: h.k, jp: c.jp, ro: c.ro, harmony: h.name,
      bg: c.hex, family: c.family, hue: c.hue, dark: c.dark
    });
  }
}
const IDX = new Map(INDEX.map(e => [e.id, e]));

const LRU = new Map<string, Mood>();
const LRU_MAX = 260;

function build(id: string): Mood {
  const hit = LRU.get(id);
  if (hit) { LRU.delete(id); LRU.set(id, hit); return hit; }
  const e = IDX.get(id) ?? INDEX[0];
  const c = CV.get(e.cid)!;
  const h = HY.get(e.hk)!;
  const bg = c.hex;
  const [H, Sv] = toHsl(bg);
  const dark = c.dark;

  let ink = dark ? fromHsl(H, Math.min(0.2, Sv * 0.35), 0.965) : fromHsl(H, Math.min(0.45, Math.max(0.2, Sv * 0.6)), 0.085);
  ink = tune(ink, bg, 7.5, dark ? 1 : -1);

  const to = dark ? "#000000" : "#FFFFFF";
  const s1 = mix(bg, to, h.lift[0]), s2 = mix(bg, to, h.lift[1]), s3 = mix(bg, to, h.lift[2]);

  const pool = (dark ? BRIGHT : DEEP).map(k => BY.get(k)!).filter(Boolean);
  const used = new Set<string>();
  const picks: Swatch[] = [];
  for (const off of h.offs) {
    const want = (H + off + 360) % 360;
    let best: Swatch | null = null, bd = Infinity;
    for (const p of pool) {
      if (used.has(p.k)) continue;
      const d = gap(hueOf(p.hex), want);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) { used.add(best.k); picks.push(best); }
  }
  while (picks.length < 4) { const p = pool.find(x => !used.has(x.k))!; used.add(p.k); picks.push(p); }

  const dir: -1 | 1 = dark ? 1 : -1;
  const acc = picks.map(p => tune(p.hex, s1, h.target, dir));
  const darkInk = fromHsl(H, 0.3, 0.07);
  const onA = ratio("#FFFFFF", acc[0]) >= ratio(darkInk, acc[0]) ? "#FFFFFF" : darkInk;

  const m: Mood = {
    ...e,
    name: `${c.ro} · ${h.name}`,
    combo: `${c.ro} penuh dengan aksen ${picks[0].ro}, ${picks[1].ro}, ${picks[2].ro} & ${picks[3].ro}`,
    s1, s2, s3, ink,
    ink2: mix(ink, bg, 0.24), ink3: mix(ink, bg, 0.44),
    line: mix(ink, bg, 0.76), line2: mix(ink, bg, 0.52), pop: mix(ink, bg, 0.38),
    a1: acc[0], a2: acc[1], a3: acc[2], a4: acc[3], onA,
    bad: tune("#C3272B", s1, Math.max(4.6, h.target), dir)
  };
  LRU.set(id, m);
  if (LRU.size > LRU_MAX) { const first = LRU.keys().next().value; if (first) LRU.delete(first); }
  return m;
}

export function moodOf(id?: string | null): Mood {
  const k = (id ?? "").toLowerCase();
  return build(IDX.has(k) ? k : "yamabuki-comp");
}
export function warm(ids: string[]): void { ids.forEach(build); }
export function harmoniesOf(cid: string): Mood[] { return HARMONIES.map(h => build(`${cid}-${h.k}`)); }

export const FAMILIES: Array<{ id: Family | "semua" | "favorit"; label: string }> = [
  { id: "semua", label: "Semua" }, { id: "favorit", label: "Favorit" },
  { id: "merah", label: "Merah" }, { id: "pink", label: "Pink" }, { id: "jingga", label: "Jingga" },
  { id: "kuning", label: "Kuning" }, { id: "hijau", label: "Hijau" }, { id: "biru", label: "Biru" },
  { id: "ungu", label: "Ungu" }, { id: "netral", label: "Netral" }
];

export const SEEDS = INDEX.map(e => e.id);
export const MOOD_COUNT = INDEX.length;
export const CANVAS_COUNT = CANVASES.length;
export const QUICK = ["yamabuki-comp", "sakura-triad", "sora-pop", "wakatake-analog", "kurenai-soft", "fuji-dusk", "torinoko-deep", "sumi-soft"];

export function isSeed(s?: string | null): s is string { return !!s && IDX.has(s.toLowerCase()); }
export function randomSeed(exclude?: string): string {
  let id = exclude ?? "";
  for (let i = 0; i < 8 && id === (exclude ?? ""); i++) id = INDEX[Math.floor(Math.random() * INDEX.length)].id;
  return id;
}
export function randomOfCanvas(cid: string): string {
  const h = HARMONIES[Math.floor(Math.random() * HARMONIES.length)];
  return `${cid}-${h.k}`;
}

export function schemeVars(id?: string | null): { light: Vars; dark: Vars } {
  const m = moodOf(id);
  const v: Vars = {
    "primary": m.a1, "on-primary": m.onA, "primary-container": m.s2, "on-primary-container": m.ink,
    "secondary": m.a2, "on-secondary": m.onA, "secondary-container": m.s2, "on-secondary-container": m.ink,
    "tertiary": m.a3, "on-tertiary": m.onA, "tertiary-container": m.s2, "on-tertiary-container": m.ink,
    "error": m.bad, "on-error": m.onA, "error-container": m.bad, "on-error-container": m.onA,
    "surface": m.bg, "on-surface": m.ink, "on-surface-variant": m.ink2,
    "surface-container-lowest": m.s3, "surface-container-low": m.s1, "surface-container": m.s2,
    "surface-container-high": m.s3, "surface-container-highest": m.s3,
    "surface-dim": m.bg, "surface-bright": m.s3,
    "outline": m.line2, "outline-variant": m.line,
    "inverse-surface": m.ink, "inverse-on-surface": m.bg, "inverse-primary": m.a1, "surface-tint": m.a1,
    "scrim": "#000000", "shadow": "#000000",
    "d1": m.a1, "d2": m.a2, "d3": m.a3, "d4": m.a4,
    "bg": m.bg, "s1": m.s1, "s2": m.s2, "s3": m.s3,
    "ink": m.ink, "ink2": m.ink2, "ink3": m.ink3,
    "line": m.line, "line2": m.line2, "pop": m.pop, "on-a": m.onA, "bad": m.bad
  };
  return { light: v, dark: v };
}

export function varsToCss(v: Vars): string { return Object.entries(v).map(([k, val]) => `--md-${k}:${val}`).join(";"); }
export function themeCss(id?: string | null): string {
  const m = moodOf(id);
  return `:root{${varsToCss(schemeVars(m.id).light)};color-scheme:${m.dark ? "dark" : "light"}}`;
}
export function updateThemeMetas(id: string, _m?: Mode): void {
  if (typeof document === "undefined") return;
  const m = moodOf(id);
  document.querySelectorAll('meta[name="theme-color"]').forEach(el => el.setAttribute("content", m.bg));
}
export function applyThemeDom(id: string, _m?: Mode): void {
  if (typeof document === "undefined") return;
  let el = document.getElementById("px-theme") as HTMLStyleElement | null;
  if (!el) { el = document.createElement("style"); el.id = "px-theme"; document.head.appendChild(el); }
  el.textContent = themeCss(id);
  const root = document.documentElement;
  Object.entries(schemeVars(id).light).forEach(([k, v]) => root.style.setProperty(`--md-${k}`, v));
  const m = moodOf(id);
  root.dataset.mood = m.cid;
  root.dataset.harmony = m.hk;
  root.dataset.tone = m.dark ? "dark" : "light";
  updateThemeMetas(id);
}
