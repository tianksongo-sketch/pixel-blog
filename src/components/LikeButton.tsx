"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { attachRipple, Icon, RollingNumber } from "./ui";
import { useApp } from "./Providers";
import { chime, pop, buzz } from "@/lib/motion";
import { burstAt, centerOf } from "@/lib/fx";
import { moodOf } from "@/lib/theme";

const COLORS = ["var(--md-d1)", "var(--md-d2)", "var(--md-d3)", "var(--md-d4)"];

export function LikeButton({ postId, count, liked }: { postId: string; count: number; liked: boolean }) {
  const { requireConsent, snack, seed } = useApp();
  const [on, setOn] = useState(liked);
  const [n, setN] = useState(count);
  const [burst, setBurst] = useState(0);
  const [plus, setPlus] = useState(0);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  const send = async () => {
    setBusy(true);
    const next = !on;
    setOn(next); setN(v => Math.max(0, v + (next ? 1 : -1)));
    if (next) {
      const m = moodOf(seed);
      const c = centerOf(ref.current);
      setBurst(Date.now()); setPlus(Date.now());
      burstAt(c.x, c.y - 6, [m.a1, m.a2, m.a3, m.a4], 12);
      chime(); buzz([10, 30, 14]);
    } else { pop(380); buzz(6); }
    try {
      const r = await fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ post: postId }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setOn(!next); setN(count); snack(j.error || "Gagal menyimpan suka"); }
      else { if (typeof j.liked === "boolean") setOn(j.liked); if (typeof j.count === "number") setN(j.count); }
    } catch { setOn(!next); setN(count); snack("Gagal terhubung"); }
    finally { setBusy(false); }
  };

  const fire = () => { if (!busy) requireConsent(() => { void send(); }); };

  return (
    <button ref={ref} className="btn b-text act" onPointerDown={attachRipple} onClick={fire}
      aria-pressed={on} aria-label={on ? `Batalkan suka, ${n} suka` : `Sukai, ${n} suka`}>
      <span className="heart-wrap">
        <motion.span className={`heart${on ? " on" : ""}`} animate={on ? { scale: [1, 1.4, 0.92, 1] } : { scale: 1 }}
          transition={{ type: "spring", stiffness: 620, damping: 18 }}>
          <Icon name="favorite" size={21} fill={on} />
        </motion.span>
        <AnimatePresence>
          {burst > 0 && Array.from({ length: 10 }).map((_, i) => {
            const a = (Math.PI * 2 * i) / 10;
            return (
              <motion.span key={`${burst}-${i}`} className="confetti"
                style={{ background: COLORS[i % 4], borderRadius: i % 3 === 0 ? "50%" : "2px" }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                animate={{ x: Math.cos(a) * 32, y: Math.sin(a) * 32, opacity: 0, scale: .3, rotate: 200 }}
                exit={{ opacity: 0 }} transition={{ duration: .6, ease: [0.16, 1, 0.3, 1] }} />
            );
          })}
        </AnimatePresence>
        <AnimatePresence>
          {plus > 0 && (
            <motion.span key={plus} className="plus1"
              initial={{ y: 0, opacity: 0, scale: .6 }}
              animate={{ y: -26, opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: .7, ease: [0.16, 1, 0.3, 1] }}>+1</motion.span>
          )}
        </AnimatePresence>
      </span>
      <RollingNumber value={n} />
    </button>
  );
}
