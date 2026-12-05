"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { readResume, clearResume, type Resume } from "@/lib/local";
import { attachRipple, Icon } from "./ui";
import { pop } from "@/lib/motion";

export function ResumePill() {
  const [r, setR] = useState<Resume | null>(null);
  useEffect(() => {
    const load = () => {
      const v = readResume();
      setR(v && v.pct > 0.04 && v.pct < 0.96 && Date.now() - v.ts < 1000 * 60 * 60 * 24 * 14 ? v : null);
    };
    load();
    addEventListener("px:lib", load);
    return () => removeEventListener("px:lib", load);
  }, []);
  if (!r) return null;
  return (
    <div className="resume" role="status">
      <Icon name="auto_stories" size={18} className="lead" />
      <b>Lanjutkan: {r.title}</b>
      <span className="pct">{Math.round(r.pct * 100)}%</span>
      <Link href={`/post/${r.id}`} className="btn b-filled" style={{ minHeight: 34, fontSize: 11.5 }} onPointerDown={attachRipple}>
        Baca<Icon name="arrow_forward" size={15} />
      </Link>
      <button className="btn b-text x" aria-label="Sembunyikan lanjutan" onPointerDown={attachRipple}
        onClick={() => { clearResume(); pop(420); }}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
