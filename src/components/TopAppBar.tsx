"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MOODS, QUICK } from "@/lib/theme";
import { loadMotion, setMotion, pop, buzz } from "@/lib/motion";
import { attachRipple, Icon } from "./ui";
import { AppearancePicker } from "./AppearancePicker";
import { useApp } from "./Providers";

export function TopAppBar({ title, back = false, large = false }: { title: string; back?: boolean; large?: boolean }) {
  void large;
  const router = useRouter();
  const { seed, setTheme, adminUi, lockAdminUi } = useApp();
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [pct, setPct] = useState(0);
  const isPost = typeof window !== "undefined" && window.location.pathname.startsWith("/post/");

  useEffect(() => { setSound(loadMotion().sound); }, []);
  useEffect(() => {
    const o = () => setOpen(true);
    addEventListener("px:open-theme", o);
    return () => removeEventListener("px:open-theme", o);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (!typing && e.key === "/" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); dispatchEvent(new Event("px:focus-search")); }
    };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!isPost) return;
    let raf = 0;
    const upd = () => { raf = 0; const d = document.documentElement; const max = d.scrollHeight - innerHeight; setPct(max > 0 ? Math.min(1, scrollY / max) : 0); };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on, { passive: true });
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, [isPost]);

  const R = 13, C = 2 * Math.PI * R;
  const toggleSound = () => { const v = !sound; setSound(v); setMotion({ sound: v }); if (v) pop(880); buzz(6); };
  const quick = QUICK.map(id => MOODS.find(m => m.id === id)).filter(Boolean) as typeof MOODS;

  return (
    <>
      <header className="topbar">
        <div className="topbar-in container">
          {back ? (
            <span className="tb-acts" style={{ flex: "none" }}>
              <Link href="/" prefetch className="tb-btn" aria-label="Kembali ke beranda" onPointerDown={attachRipple}>
                <Icon name="arrow_back" size={20} />
              </Link>
            </span>
          ) : (
            <Link href="/" prefetch className="tb-brand" aria-label="F4KUYY">
              <span className="tb-mark"><Icon name="bolt" size={18} fill /></span>
              <span className="tb-name">F4KUYY</span>
            </Link>
          )}
          {back && <span className="tb-title">{title}</span>}
          <span className="tb-sp" />
          <div className="tb-acts">
            {isPost && (
              <svg className="ring" width="32" height="32" viewBox="0 0 32 32" aria-label={`${Math.round(pct * 100)}% dibaca`}>
                <circle cx="16" cy="16" r={R} fill="none" stroke="var(--md-line2)" strokeWidth="3" />
                <circle cx="16" cy="16" r={R} fill="none" stroke="var(--md-ink)" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 16 16)" />
              </svg>
            )}
            <div className="moods" role="group" aria-label="Suasana cepat">
              {quick.map(m => (
                <button key={m.id} className={`mood-dot${seed === m.id ? " on" : ""}`} style={{ background: m.bg }}
                  aria-label={m.name} aria-pressed={seed === m.id} title={`${m.jp} · ${m.name}`}
                  onClick={() => { setTheme(m.id); buzz(8); }} />
              ))}
            </div>
            <button className="tb-btn" aria-label="Atlas warna — 96 suasana" title="Atlas warna · 96 suasana"
              onClick={() => { setOpen(true); pop(620); }}>
              <Icon name="palette" size={19} />
            </button>
            <button className={`tb-btn${sound ? " on" : ""}`} aria-label={sound ? "Matikan suara" : "Nyalakan suara"}
              title={sound ? "Suara aktif" : "Suara mati"} onClick={toggleSound}>
              <Icon name={sound ? "volume_up" : "volume_off"} size={19} />
            </button>
            {adminUi && (<>
              <button className="tb-btn tb-admin" aria-label="Buka Studio admin" title="Buka Studio admin"
                onPointerDown={attachRipple} onClick={() => { buzz(10); pop(700); router.push("/admin"); }}>
                <Icon name="edit" size={19} />
              </button>
              <button className="tb-btn tb-exit" aria-label="Keluar dari mode admin" title="Keluar dari mode admin"
                onPointerDown={attachRipple} onClick={lockAdminUi}>
                <Icon name="logout" size={19} />
              </button>
            </>)}
          </div>
        </div>
      </header>
      <AppearancePicker open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function Glance() { return null; }
