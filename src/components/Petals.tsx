"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { moodOf } from "@/lib/theme";
import { petalsOn } from "@/lib/local";
import { calm, deviceTier } from "@/lib/perf";
import { useApp } from "./Providers";
import type { BurstPart } from "@/lib/fx";

function lcg(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const rnd = lcg(20260512);
const FLECKS = Array.from({ length: 14 }, () => ({
  left: +(rnd() * 100).toFixed(2),
  dur: +(9 + rnd() * 9).toFixed(2),
  delay: -(rnd() * 18).toFixed(2),
  w: Math.round(10 + rnd() * 8),
  o: +(0.45 + rnd() * 0.4).toFixed(2)
}));

type Burst = { id: number; x: number; y: number; parts: BurstPart[] };

export function Petals() {
  const { seed } = useApp();
  const [ambient, setAmbient] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const decide = () => setAmbient(petalsOn() && deviceTier() === "full" && !calm());
    decide();
    addEventListener("px:lib", decide);
    addEventListener("resize", decide);
    return () => { removeEventListener("px:lib", decide); removeEventListener("resize", decide); };
  }, []);

  useEffect(() => {
    let n = 0;
    const h = (e: Event) => {
      const d = (e as CustomEvent<{ x: number; y: number; parts: BurstPart[] }>).detail;
      const id = ++n;
      setBursts(b => [...b.slice(-3), { id, ...d }]);
      setTimeout(() => setBursts(b => b.filter(x => x.id !== id)), 950);
    };
    addEventListener("px:burst", h);
    return () => removeEventListener("px:burst", h);
  }, []);

  const m = moodOf(seed);
  const cols = [m.a1, m.a2, m.a3, m.a4];

  if (typeof document === "undefined") return null;
  return createPortal(
    <>
      {ambient && (
        <div className="petals" aria-hidden="true">
          {FLECKS.map((f, i) => (
            <span key={i} className="petal"
              style={{
                left: f.left + "%", width: f.w, height: Math.round(f.w * 0.78),
                background: cols[i % 4], opacity: f.o,
                animationDuration: f.dur + "s", animationDelay: f.delay + "s"
              }} />
          ))}
        </div>
      )}
      <AnimatePresence>
        {bursts.map(b => b.parts.map((p, i) => (
          <motion.span key={`${b.id}-${i}`} className="burst-p"
            style={{ left: b.x, top: b.y, width: 10 * p.s, height: 8 * p.s, background: p.c }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
            animate={{ x: p.dx, y: p.dy + 26, opacity: 0, rotate: p.r, scale: p.s * 0.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
        )))}
      </AnimatePresence>
    </>,
    document.body
  );
}
