"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MOODS, randomSeed } from "@/lib/theme";
import { getMotion, loadMotion, setMotion, pop, buzz } from "@/lib/motion";
import { attachRipple, Icon, Sheet } from "./ui";
import { useApp } from "./Providers";

export function TopAppBar({ title, back = false, large = false }: { title: string; back?: boolean; large?: boolean }) {
  void large;
  const router = useRouter();
  const { seed, setTheme, adminUi, lockAdminUi } = useApp();
  const [moodOpen, setMoodOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [pct, setPct] = useState(0);
  const lp = useRef<number | null>(null);
  const fired = useRef(false);
  const isPost = typeof window !== "undefined" && window.location.pathname.startsWith("/post/");

  useEffect(() => { setSound(loadMotion().sound); }, []);
  useEffect(() => {
    const open = () => setMoodOpen(true);
    window.addEventListener("px:open-theme", open);
    return () => window.removeEventListener("px:open-theme", open);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if (!typing && e.key === "/" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); window.dispatchEvent(new Event("px:focus-search")); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!isPost) return;
    let raf = 0;
    const upd = () => { raf = 0; const d = document.documentElement; const max = d.scrollHeight - innerHeight; setPct(max > 0 ? Math.min(1, scrollY / max) : 0); };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on, { passive: true });
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, [isPost]);
  useEffect(() => () => { if (lp.current) clearTimeout(lp.current); }, []);

  const R = 13, C = 2 * Math.PI * R;
  const pick = (id: string) => { setTheme(id); pop(700); buzz(8); };
  const toggleSound = () => { const v = !sound; setSound(v); setMotion({ sound: v }); if (v) pop(880); buzz(6); };
  const down = () => { fired.current = false; lp.current = window.setTimeout(() => { fired.current = true; lockAdminUi(); }, 650); };
  const up = () => { if (lp.current) { clearTimeout(lp.current); lp.current = null; } };

  return (
    <>
      <header className="topbar">
        <div className="topbar-in container">
          {back ? (
            <Link href="/" prefetch className="tb-btn" aria-label="Kembali ke beranda" onPointerDown={attachRipple}><Icon name="arrow_back" size={20} /></Link>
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
                <circle cx="16" cy="16" r={R} fill="none" stroke="var(--md-line)" strokeWidth="3" />
                <circle cx="16" cy="16" r={R} fill="none" stroke="var(--md-d1)" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 16 16)" />
              </svg>
            )}
            <div className="moods" role="group" aria-label="Pilih suasana warna">
              {MOODS.map(m => (
                <button key={m.id} className={`mood-dot${seed === m.id ? " on" : ""}`} style={{ background: m.a1 }}
                  aria-label={m.name} aria-pressed={seed === m.id} title={m.name} onClick={() => pick(m.id)} />
              ))}
            </div>
            <button className="tb-btn" aria-label="Ganti suasana" title="Ganti suasana" onClick={() => { setMoodOpen(true); pop(620); }}>
              <Icon name="palette" size={19} />
            </button>
            <button className={`tb-btn${sound ? " on" : ""}`} aria-label={sound ? "Matikan suara" : "Nyalakan suara"}
              title={sound ? "Suara aktif" : "Suara mati"} onClick={toggleSound}>
              <Icon name={sound ? "volume_up" : "volume_off"} size={19} />
            </button>
            {adminUi && (
              <button className="tb-btn" aria-label="Panel admin" title="Panel admin · tekan lama untuk keluar"
                onPointerDown={e => { attachRipple(e); down(); }} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}
                onClick={() => { if (fired.current) { fired.current = false; return; } buzz(10); router.push("/admin"); }}>
                <Icon name="edit" size={19} />
              </button>
            )}
          </div>
        </div>
      </header>

      <Sheet open={moodOpen} onClose={() => setMoodOpen(false)} title="Suasana warna">
        <div className="mood-grid">
          {MOODS.map(m => (
            <button key={m.id} className={`mood-card${seed === m.id ? " on" : ""}`} onClick={() => { pick(m.id); setMoodOpen(false); }}
              aria-pressed={seed === m.id}>
              <b>{m.name}</b>
              <span className="mood-sw">
                <i style={{ background: m.a1 }} /><i style={{ background: m.a2 }} /><i style={{ background: m.a3 }} /><i style={{ background: m.a4 }} />
              </span>
            </button>
          ))}
        </div>
        <button className="btn b-tonal" style={{ width: "100%", height: 48 }}
          onClick={() => { pick(randomSeed(seed)); setMoodOpen(false); }}>
          <Icon name="casino" size={19} />Kejutkan aku
        </button>
      </Sheet>
    </>
  );
}

export function Glance() { return null; }