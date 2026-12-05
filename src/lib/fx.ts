/* Ledakan kelopak kecil dari satu titik layar. */
export type BurstPart = { dx: number; dy: number; r: number; c: string; s: number };

export function burstAt(x: number, y: number, colors: string[], count = 10): void {
  if (typeof window === "undefined") return;
  if (document.documentElement.dataset.motion === "reduce") return;
  const parts: BurstPart[] = Array.from({ length: count }, (_, i) => {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const d = 34 + Math.random() * 46;
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 18, r: (Math.random() - 0.5) * 540, c: colors[i % colors.length], s: 0.7 + Math.random() * 0.7 };
  });
  dispatchEvent(new CustomEvent("px:burst", { detail: { x, y, parts } }));
}

export function centerOf(el: Element | null): { x: number; y: number } {
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
