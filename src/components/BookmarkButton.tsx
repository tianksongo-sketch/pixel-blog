"use client";
import { useRef, useState } from "react";
import { addLib, inLib, removeLib } from "@/lib/local";
import { burstAt, centerOf } from "@/lib/fx";
import { attachRipple, Icon } from "./ui";
import { useApp } from "./Providers";
import { moodOf } from "@/lib/theme";
import { pop, buzz } from "@/lib/motion";

export function BookmarkButton({ id, title, readMin }: { id: string; title: string; readMin: number }) {
  const { seed, snack } = useApp();
  const [on, setOn] = useState(() => inLib(id));
  const [spin, setSpin] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    const m = moodOf(seed);
    const c = centerOf(ref.current);
    if (on) {
      removeLib(id); setOn(false); pop(420); buzz(6);
      snack("Dihapus dari simpanan");
    } else {
      addLib({ id, title, readMin }); setOn(true);
      setSpin(Date.now());
      burstAt(c.x, c.y, [m.a1, m.a2, m.a3], 8);
      pop(880); buzz([8, 24, 10]);
      snack("Disimpan ke pustaka");
    }
  };

  return (
    <button ref={ref} key={spin || "s"} className={`btn b-text act${spin ? " bm-spin" : ""}`}
      onPointerDown={attachRipple} onClick={toggle} aria-pressed={on}
      aria-label={on ? "Hapus dari simpanan" : "Simpan tulisan"}>
      <Icon name={on ? "bookmark" : "bookmark_border"} size={20} fill={on} />
    </button>
  );
}
