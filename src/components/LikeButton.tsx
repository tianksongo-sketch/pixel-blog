"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { attachRipple, Icon, RollingNumber } from "./ui";
import { useApp } from "./Providers";
import { chime, pop, buzz } from "@/lib/motion";

const COLORS = ["var(--md-d1)", "var(--md-d2)", "var(--md-d3)", "var(--md-d4)"];

export function LikeButton({ postId, count, liked }: { postId: string; count: number; liked: boolean }) {
  const { requireConsent, snack } = useApp();
  const [on, setOn] = useState(liked);
  const [n, setN] = useState(count);
  const [burst, setBurst] = useState(0);
  const [busy, setBusy] = useState(false);

  const fire = () => {
    if (busy) return;
    requireConsent(() => { void send(); });
  };

  const send = async () => {
    setBusy(true);
    const next = !on;
    setOn(next); setN(v => Math.max(0, v + (next ? 1 : -1)));
    if (next) { setBurst(Date.now()); chime(); buzz([10, 30, 14]); } else { pop(380); buzz(6); }
    try {
      const r = await fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ post: postId }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setOn(!next); setN(count); snack(j.error || "Gagal menyimpan suka"); }
      else { if (typeof j.liked === "boolean") setOn(j.liked); if (typeof j.count === "number") setN(j.count); }
    } catch { setOn(!next); setN(count); snack("Gagal terhubung"); }
    finally { setBusy(false); }
  };

  return (
    <button className="btn b-text act" onPointerDown={attachRipple} onClick={fire}
      aria-pressed={on} aria-label={on ? `Batalkan suka, ${n} suka` : `Sukai, ${n} suka`}>
      <span className="heart-wrap">
        <motion.span className={`heart${on ? " on" : ""}`} animate={on ? { scale: [1, 1.35, 1] } : { scale: 1 }}
          transition={{ type: "spring", stiffness: 620, damping: 18 }}>
          <Icon name="favorite" size={21} fill={on} />
        </motion.span>
        <AnimatePresence>
          {burst > 0 && Array.from({ length: 12 }).map((_, i) => {
            const a = (Math.PI * 2 * i) / 12;
            return (
              <motion.span key={`${burst}-${i}`} className="confetti"
                style={{ background: COLORS[i % 4], borderRadius: i % 3 === 0 ? "50%" : "2px" }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, opacity: 0, scale: .3, rotate: 220 }}
                exit={{ opacity: 0 }} transition={{ duration: .62, ease: [.16, 1, .3, 1] }} />
            );
          })}
        </AnimatePresence>
      </span>
      <RollingNumber value={n} />
    </button>
  );
}