"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { INDEX, QUICK, moodOf } from "@/lib/theme";
import { loadMotion, setMotion, pop, buzz } from "@/lib/motion";
import { onFrame } from "@/lib/perf";
import { readLib, petalsOn, setPetals } from "@/lib/local";
import { burstAt, centerOf } from "@/lib/fx";
import { attachRipple, Icon } from "./ui";
import { AppearancePicker } from "./AppearancePicker";
import { LibrarySheet } from "./LibrarySheet";
import { Petals } from "./Petals";
import { useApp } from "./Providers";

export function TopAppBar({ title, back = false, large = false }: { title: string; back?: boolean; large?: boolean }) {
  void large;
  const router = useRouter();
  const { seed, setTheme, adminUi, lockAdminUi } = useApp();
  const [open, setOpen] = useState(false);
  const [libOpen, setLibOpen] = useState(false);
  const [libN, setLibN] = useState(0);
  const [sound, setSound] = useState(true);
  const [petal, setPetal] = useState(false);
  const [wig, setWig] = useState(0);
  const ringRef = useRef<SVGCircleElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const isPost = typeof window !== "undefined" && window.location.pathname.startsWith("/post/");

  useEffect(() => { setSound(loadMotion().sound); setPetal(petalsOn()); setLibN(readLib().length); }, []);
  useEffect(() => {
    const load = () => setLibN(readLib().length);
    addEventListener("px:lib", load);
    return () => removeEventListener("px:lib", load);
  }, []);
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
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!isPost) return;
    const C = 2 * Math.PI * 13;
    let last = -1;
    return onFrame(y => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (Math.abs(p - last) < 0.004) return;
      last = p;
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(C * (1 - p));
    });
  }, [isPost]);

  const toggleSound = () => { const v = !sound; setSound(v); setMotion({ sound: v }); if (v) pop(880); buzz(6); };
  const togglePetal = () => {
    const v = !petal; setPetal(v); setPetals(v);
    if (v) { const m = moodOf(seed); const c = centerOf(markRef.current); burstAt(c.x, c.y, [m.a1, m.a2, m.a3], 10); }
    pop(v ? 820 : 420); buzz(6);
  };
  const wiggle = () => {
    setWig(Date.now());
    const m = moodOf(seed); const c = centerOf(markRef.current);
    burstAt(c.x, c.y, [m.a1, m.a2, m.a3, m.a4], 8);
    pop(700); buzz(8);
  };

  const quick = QUICK.map(id => INDEX.find(e => e.id === id)!).filter(Boolean);

  return (
    <>
      <Petals />
      <header className="topbar">
        <div className="topbar-in container">
          {back ? (
            <span className="tb-acts" style={{ flex: "none" }}>
              <Link href="/" prefetch className="tb-btn" aria-label="Kembali ke beranda" onPointerDown={attachRipple}><Icon name="arrow_back" size={20} /></Link>
            </span>
          ) : (
            <Link href="/" prefetch className="tb-brand" aria-label="F4KUYY" data-tour="nav" onPointerDown={wiggle}>
              <span key={wig || "m"} ref={markRef} className={`tb-mark${wig ? " wiggle" : ""}`}><Icon name="bolt" size={18} fill /></span>
              <span className="tb-name">F4KUYY</span>
            </Link>
          )}
          {back && <span className="tb-title">{title}</span>}
          <span className="tb-sp" />
          <div className="tb-acts">
            {isPost && (
              <svg width="32" height="32" viewBox="0 0 32 32" className="ring" aria-hidden="true">
                <circle cx="16" cy="16" r="13" fill="none" stroke="var(--md-line2)" strokeWidth="3" />
                <circle ref={ringRef} cx="16" cy="16" r="13" fill="none" stroke="var(--md-ink)" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 13} strokeDashoffset={2 * Math.PI * 13} transform="rotate(-90 16 16)" />
              </svg>
            )}
            <div className="moods" role="group" aria-label="Suasana cepat">
              {quick.map(e => (
                <button key={e.id} className={`mood-dot${seed === e.id ? " on" : ""}`} style={{ background: e.bg }}
                  aria-label={e.ro} aria-pressed={seed === e.id} title={`${e.jp} · ${e.ro}`}
                  onClick={ev => { setTheme(e.id); const m = moodOf(e.id); const c = centerOf(ev.currentTarget); burstAt(c.x, c.y, [m.a1, m.a2, m.a3], 8); buzz(8); }} />
              ))}
            </div>
            <button className="tb-btn" data-tour="palette" aria-label="Atlas warna" title="Atlas warna · 96 suasana"
              onClick={() => { setOpen(true); pop(620); }}>
              <Icon name="palette" size={19} />
            </button>
            <span className="tb-wrap">
              <button className="tb-btn" aria-label={`Pustaka simpanan, ${libN} tulisan`} title="Pustaka simpanan"
                onClick={() => { setLibOpen(true); pop(660); }}>
                <Icon name="bookmark" size={19} fill={libN > 0} />
              </button>
              {libN > 0 && <span className="tb-badge" aria-hidden="true">{libN}</span>}
            </span>
            <button className={`tb-btn${petal ? " on" : ""}`} aria-label={petal ? "Matikan hujan kelopak" : "Nyalakan hujan kelopak"}
              title={petal ? "Kelopak aktif" : "Kelopak mati"} onClick={togglePetal}>
              <Icon name="local_florist" size={19} />
            </button>
            <button className="tb-btn" aria-label="Panduan penggunaan" title="Panduan penggunaan"
              onClick={() => { dispatchEvent(new Event("px:open-tour")); pop(700); }}>
              <Icon name="help" size={19} />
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
      <LibrarySheet open={libOpen} onClose={() => setLibOpen(false)} />
    </>
  );
}

export function Glance() { return null; }
