"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MOODS, randomSeed } from "@/lib/theme";
import { loadMotion, setMotion, pop, buzz } from "@/lib/motion";
import { attachRipple, Icon, Sheet } from "./ui";
import { useApp } from "./Providers";

export function TopAppBar({ title, back = false, large = false }: { title: string; back?: boolean; large?: boolean }) {
  void large;
  const router = useRouter();
  const { seed, setTheme, adminUi, registerAdminTap, lockAdminUi } = useApp();
  const [moodOpen, setMoodOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [pct, setPct] = useState(0);
  const [armed, setArmed] = useState(false);
  const armTimer = useRef<number | null>(null);
  const isPost = typeof window !== "undefined" && window.location.pathname.startsWith("/post/");

  useEffect(() => { setSound(loadMotion().sound); }, []);
  useEffect(() => {
    const open = () => setMoodOpen(true);
    addEventListener("px:open-theme", open);
    return () => removeEventListener("px:open-theme", open);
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
  useEffect(() => () => { if (armTimer.current) clearTimeout(armTimer.current); }, []);

  const R = 13, C = 2 * Math.PI * R;
  const pick = (id: string) => { setTheme(id); buzz(8); };
  const toggleSound = () => { const v = !sound; setSound(v); setMotion({ sound: v }); if (v) pop(880); buzz(6); };

  const tapLogo = () => {
    registerAdminTap("brand");
    setArmed(true);
    if (armTimer.current) clearTimeout(armTimer.current);
    armTimer.current = window.setTimeout(() => setArmed(false), 1700);
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-in container">
          {back ? (
            <Link href="/" prefetch className="tb-btn" aria-label="Kembali ke beranda" onPointerDown={attachRipple}><Icon name="arrow_back" size={20} /></Link>
          ) : (
            <button type="button" className="tb-brand" onClick={tapLogo}
              aria-label="F4KUYY — ketuk tiga kali cepat untuk mode admin" title="Ketuk 3× cepat untuk mode admin">
              <span className={`tb-mark${armed ? " armed" : ""}`}><Icon name="bolt" size={18} fill /></span>
              <span className="tb-name">F4KUYY</span>
            </button>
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
            <div className="moods" role="group" aria-label="Pilih suasana warna">
              {MOODS.map(m => (
                <button key={m.id} className={`mood-dot${seed === m.id ? " on" : ""}`} style={{ background: m.bg }}
                  aria-label={m.name} aria-pressed={seed === m.id} title={`${m.name} — ${m.tag}`} onClick={() => pick(m.id)} />
              ))}
            </div>
            <button className="tb-btn" aria-label="Ganti suasana" title="Ganti suasana" onClick={() => { setMoodOpen(true); pop(620); }}>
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

      <Sheet open={moodOpen} onClose={() => setMoodOpen(false)} title="Suasana warna">
        <div className="mood-grid">
          {MOODS.map(m => (
            <button key={m.id} className={`mood-card${seed === m.id ? " on" : ""}`}
              style={{ background: m.bg, color: m.ink }} onClick={() => { pick(m.id); setMoodOpen(false); }} aria-pressed={seed === m.id}>
              <b>{m.name}</b><small>{m.tag}</small>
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

        <div className="set-row" style={{ marginTop: 18 }}>
          <div className="set-copy">
            <strong>Mode admin</strong>
            <span>{adminUi ? "Aktif di perangkat ini" : "Ketuk logo ⚡ 3× di beranda"}</span>
          </div>
          {adminUi ? (
            <button className="btn b-danger" onClick={() => { lockAdminUi(); setMoodOpen(false); }}>
              <Icon name="logout" size={17} />Keluar
            </button>
          ) : (
            <Link href="/about" className="btn b-outlined" onClick={() => setMoodOpen(false)}>
              <Icon name="help" size={17} />Cara masuk
            </Link>
          )}
        </div>
      </Sheet>
    </>
  );
}

export function Glance() { return null; }