"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Icon } from "./ui";

export type HeroStatsData = { posts: number; likes: number; comments: number; views: number; labels: number };

function Tile({ value, label, icon, i }: { value: number; label: string; icon: string; i: number }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (value === 0) { setN(0); return; }
      const t0 = performance.now(); let raf = 0;
      const step = (t: number) => { const p = Math.min(1, (t - t0) / 800); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }, { threshold: .2 });
    io.observe(el); return () => io.disconnect();
  }, [value]);
  return (
    <motion.div className="gs-tile" ref={ref} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 320, damping: 30, delay: i * .05 }}>
      <div className="gs-num">{n.toLocaleString("id-ID")}</div>
      <div className="gs-lab"><Icon name={icon} size={13} />{label}</div>
    </motion.div>
  );
}

export function HeroStats({ stats }: { stats: HeroStatsData }) {
  return (
    <div>
      <div className="gs-strip"><span>Arsip</span><i /><span>{stats.labels} label</span></div>
      <div className="gs">
        <Tile i={0} value={stats.posts} label="Tulisan" icon="article" />
        <Tile i={1} value={stats.views} label="Pembaca" icon="visibility" />
        <Tile i={2} value={stats.likes} label="Suka" icon="favorite" />
        <Tile i={3} value={stats.comments} label="Komentar" icon="chat_bubble" />
      </div>
    </div>
  );
}
