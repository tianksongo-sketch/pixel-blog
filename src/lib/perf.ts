/* Satu scheduler rAF, umpan balik tekan seketika, tier perangkat,
   dan pekerjaan idle terpotong. Tidak ada baca layout di jalur scroll. */

export type Tier = "lite" | "full";
let tier: Tier | null = null;

export function deviceTier(): Tier {
  if (tier) return tier;
  if (typeof window === "undefined") { tier = "full"; return tier; }
  const nav = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number; connection?: { saveData?: boolean } };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const coarse = matchMedia("(pointer:coarse)").matches;
  tier = (coarse || innerWidth < 1024 || cores <= 4 || mem <= 4 || nav.connection?.saveData) ? "lite" : "full";
  return tier;
}

export function calm(): boolean {
  if (typeof window === "undefined") return true;
  return document.documentElement.dataset.motion === "reduce"
    || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* ---------- scheduler tunggal ---------- */
type Task = (y: number) => void;
const tasks = new Set<Task>();
let raf = 0, bound = false;
const frame = () => { raf = 0; const y = scrollY; tasks.forEach(t => { try { t(y); } catch { /* satu gagal tidak menghentikan lainnya */ } }); };
const ping = () => { if (!raf) raf = requestAnimationFrame(frame); };

export function onFrame(t: Task): () => void {
  tasks.add(t);
  if (!bound && typeof window !== "undefined") {
    addEventListener("scroll", ping, { passive: true });
    addEventListener("resize", ping, { passive: true });
    bound = true;
  }
  ping();
  return () => {
    tasks.delete(t);
    if (!tasks.size && bound) {
      removeEventListener("scroll", ping); removeEventListener("resize", ping);
      bound = false; if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
  };
}

/* ---------- tekan: turun seketika, lepas membal ---------- */
const PRESSABLE = ".btn,.tb-btn,.mood-dot,.chip,.label-chip,.ap-card,.ap-fam,.ap-star,.seg button,.sort-toggle button,.alp-view,.tool-btn,.share-pill,.post-nav-card,.fc-act,.hero-kicker";
let pressEl: HTMLElement | null = null;

function release() {
  if (!pressEl) return;
  pressEl.classList.remove("is-press");
  pressEl = null;
}

export function initPress(): () => void {
  const down = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const t = (e.target as HTMLElement | null)?.closest?.(PRESSABLE) as HTMLElement | null;
    if (!t || t.hasAttribute("disabled")) return;
    release();
    pressEl = t;
    t.classList.add("is-press");
  };
  addEventListener("pointerdown", down, { passive: true, capture: true });
  addEventListener("pointerup", release, { passive: true, capture: true });
  addEventListener("pointercancel", release, { passive: true, capture: true });
  addEventListener("blur", release);
  return () => {
    release();
    removeEventListener("pointerdown", down, true);
    removeEventListener("pointerup", release, true);
    removeEventListener("pointercancel", release, true);
    removeEventListener("blur", release);
  };
}

/* ---------- status gulir: beku backdrop-filter saat bergerak ---------- */
export function initScrollState(): () => void {
  const root = document.documentElement;
  let t = 0;
  const mark = () => {
    if (root.dataset.scrolling !== "1") root.dataset.scrolling = "1";
    clearTimeout(t);
    t = window.setTimeout(() => { root.dataset.scrolling = "0"; }, 130);
  };
  addEventListener("scroll", mark, { passive: true });
  return () => { removeEventListener("scroll", mark); clearTimeout(t); root.dataset.scrolling = "0"; };
}

/* ---------- kerja idle terpotong ---------- */
export function chunked<T>(items: T[], size: number, run: (batch: T[], done: number) => void): () => void {
  let i = 0, cancelled = false, handle = 0;
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const step = () => {
    if (cancelled) return;
    const batch = items.slice(i, i + size);
    i += batch.length;
    if (batch.length) run(batch, i / items.length);
    if (i < items.length) schedule();
  };
  const schedule = () => {
    if (ric) handle = ric(step, { timeout: 120 });
    else handle = window.setTimeout(step, 16);
  };
  schedule();
  return () => { cancelled = true; if (ric) { const cic = (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback; cic?.(handle); } else clearTimeout(handle); };
}

/* ---------- reveal bertahap tanpa observer per elemen ---------- */
export function initReveal(): () => void {
  if (calm()) {
    document.querySelectorAll("[data-reveal]").forEach(n => n.classList.add("in"));
    return () => {};
  }
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement;
      const sibs = Array.from(el.parentElement?.children ?? []);
      el.style.setProperty("--d", `${Math.min(Math.max(sibs.indexOf(el), 0), 6) * 42}ms`);
      el.classList.add("in");
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });

  const scan = () => {
    document.querySelectorAll<HTMLElement>(".cell,.hero,.ticker,.sec-head,.stat-strip,.widget,.guide").forEach(el => {
      if (el.dataset.reveal) return;
      el.dataset.reveal = "1";
      io.observe(el);
    });
  };
  scan();
  let t = 0;
  const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(scan, 120); });
  mo.observe(document.body, { childList: true, subtree: true });
  return () => { io.disconnect(); mo.disconnect(); clearTimeout(t); };
}
