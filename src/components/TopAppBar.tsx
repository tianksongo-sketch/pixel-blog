"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CANVASES, QUICK, moodOf } from "@/lib/theme";
import { loadMotion, setMotion, pop, buzz } from "@/lib/motion";
import { onFrame, splash } from "@/lib/perf";
import { attachRipple, Icon, Sheet } from "./ui";
import { AppearancePicker } from "./AppearancePicker";
import { useApp } from "./Providers";
import { load, noteMood, subscribe } from "@/lib/store";

export function TopAppBar({ title, back = false, large = false }: { title: string; back?: boolean; large?: boolean }) {
  void large;
  const router = useRouter();
  const { seed, setTheme, adminUi, lockAdminUi } = useApp();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [sound, setSound] = useState(true);
  const [savedN, setSavedN] = useState(0);
  const ringRef = useRef<SVGCircleElement>(null);
  const isPost = typeof window !== "undefined" && window.location.pathname.startsWith("/post/");

  useEffect(() => { setSound(loadMotion().sound); setSavedN(load().saved.length); return subscribe(v => setSavedN(v.saved.length)); }, []);
  useEffect(() => {
    const o = () => setOpen(true);
    addEventListener("px:open-theme", o);
    return () => removeEventListener("px:open-theme", o);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if ((t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "/") { e.preventDefault(); dispatchEvent(new Event("px:focus-search")); }
      else if (e.key.toLowerCase() === "b") { e.preventDefault(); dispatchEvent(new Event("px:open-saved")); pop(660); }
      else if (e.key.toLowerCase() === "r") { e.preventDefault(); dispatchEvent(new Event("px:open-reader")); pop(620); }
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
  const apply = (id: string, ev?: { clientX: number; clientY: number }) => {
    setTheme(id); noteMood(id); buzz(8);
    if (ev) splash(ev.clientX, ev.clientY, 10);
  };
  const quick = QUICK.map(id => moodOf(id));
  const active = moodOf(seed);

  return (
    <>
      <header className="topbar">
        <div className="topbar-in container">
          {back ? (
            <span className="tb-acts" style={{ flex: "none" }}>
              <Link href="/" prefetch className="tb-btn" aria-label="Kembali ke beranda" onPointerDown={attachRipple}><Icon name="arrow_back" size={20} /></Link>
            </span>
          ) : (
            <Link href="/" prefetch className="tb-brand" aria-label="F4KUYY" data-tour="nav">
              <span className="tb-mark"><Icon name="bolt" size={18} fill /></span>
              <span className="tb-name">F4KUYY</span>
            </Link>
          )}
          {back && <span className="tb-title">{title}</span>}
          <span className="tb-sp" />
          <div className="tb-acts">
            {isPost && (
              <svg width="32" height="32" viewBox="0 0 32 32" className="ring tb-desk" aria-hidden="true">
                <circle cx="16" cy="16" r="13" fill="none" stroke="var(--md-line2)" strokeWidth="3" />
                <circle ref={ringRef} cx="16" cy="16" r="13" fill="none" stroke="var(--md-ink)" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 13} strokeDashoffset={2 * Math.PI * 13} transform="rotate(-90 16 16)" />
              </svg>
            )}
            <div className="moods" role="group" aria-label="Suasana cepat">
              {quick.map(m => (
                <button key={m.id} className={`mood-dot${seed === m.id ? " on" : ""}`} style={{ background: m.bg }}
                  aria-label={m.name} aria-pressed={seed === m.id} title={`${m.jp} · ${m.harmony}`}
                  onClick={ev => apply(m.id, ev)} />
              ))}
            </div>

            {/* Disembunyikan pada ponsel — tab Warna di bar bawah mengambil tugas ini. */}
            <button className="tb-btn tb-desk" data-tour="palette" data-magnet aria-label="Atlas warna"
              title={`Atlas warna · ${active.jp} ${active.harmony}`} onClick={() => { setOpen(true); pop(620); }}>
              <Icon name="palette" size={19} />
            </button>

            <button className="tb-btn" data-saved-anchor aria-label={`Tulisan tersimpan, ${savedN} item`} title="Tersimpan · B"
              onClick={() => { dispatchEvent(new Event("px:open-saved")); pop(700); }}>
              <Icon name="bookmarks" size={19} fill={savedN > 0} />
              {savedN > 0 && <span className="tb-badge">{savedN}</span>}
            </button>
            <button className="tb-btn tb-desk" data-magnet aria-label="Kenyamanan membaca" title="Kenyamanan membaca · R"
              onClick={() => { dispatchEvent(new Event("px:open-reader")); pop(640); }}>
              <Icon name="text_fields" size={19} />
            </button>
            <button className="tb-btn tb-desk" aria-label="Panduan penggunaan" title="Panduan penggunaan"
              onClick={() => { dispatchEvent(new Event("px:open-tour")); pop(700); }}>
              <Icon name="help" size={19} />
            </button>
            <button className={`tb-btn tb-desk${sound ? " on" : ""}`} aria-label={sound ? "Matikan suara" : "Nyalakan suara"}
              title={sound ? "Suara aktif" : "Suara mati"} onClick={toggleSound}>
              <Icon name={sound ? "volume_up" : "volume_off"} size={19} />
            </button>
            {adminUi && (<>
              <button className="tb-btn tb-admin tb-desk" aria-label="Buka Studio admin" title="Buka Studio admin"
                onPointerDown={attachRipple} onClick={() => { buzz(10); pop(700); router.push("/admin"); }}>
                <Icon name="edit" size={19} />
              </button>
              <button className="tb-btn tb-exit tb-desk" aria-label="Keluar dari mode admin" title="Keluar dari mode admin"
                onPointerDown={attachRipple} onClick={lockAdminUi}>
                <Icon name="logout" size={19} />
              </button>
            </>)}
            <button className="tb-btn tb-more" aria-label="Menu lainnya" aria-expanded={more}
              onClick={() => { setMore(true); pop(600); }}>
              <Icon name="more_horiz" size={19} />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={more} onClose={() => setMore(false)} title="Menu">
        <div className="more-list">
          <button className={`more-row${sound ? " on" : ""}`} onClick={toggleSound}>
            <Icon name={sound ? "volume_up" : "volume_off"} size={20} />
            <span>Suara antarmuka<small>{sound ? "Aktif — ketuk untuk mematikan" : "Mati — ketuk untuk menyalakan"}</small></span>
            <Icon name={sound ? "check" : "close"} size={18} />
          </button>
          <button className="more-row" onClick={() => { setMore(false); setOpen(true); pop(620); }}>
            <Icon name="palette" size={20} />
            <span>Atlas warna<small>{active.jp} · {active.harmony}</small></span>
            <Icon name="chevron_right" size={18} />
          </button>
          <button className="more-row" onClick={() => { setMore(false); dispatchEvent(new Event("px:open-reader")); pop(640); }}>
            <Icon name="text_fields" size={20} />
            <span>Kenyamanan membaca<small>Ukuran teks, jarak baris, lebar kolom</small></span>
            <Icon name="chevron_right" size={18} />
          </button>
          <button className="more-row" onClick={() => { setMore(false); dispatchEvent(new Event("px:open-tour")); pop(700); }}>
            <Icon name="help" size={20} />
            <span>Panduan penggunaan<small>Enam langkah singkat</small></span>
            <Icon name="chevron_right" size={18} />
          </button>
          {adminUi && (<>
            <button className="more-row" onClick={() => { setMore(false); buzz(10); router.push("/admin"); }}>
              <Icon name="edit_note" size={20} /><span>Buka Studio<small>Panel admin</small></span>
              <Icon name="chevron_right" size={18} />
            </button>
            <button className="more-row" onClick={() => { setMore(false); lockAdminUi(); }}>
              <Icon name="logout" size={20} /><span>Keluar mode admin<small>Kunci pintasan</small></span>
            </button>
          </>)}
        </div>
        <p className="ap-note">
          Suasana aktif: <b>{active.name}</b> — {CANVASES.length} warna dasar × 12 skema harmoni.
          Pilihanmu tersimpan dan tetap dipakai setelah halaman dimuat ulang.
        </p>
      </Sheet>

      <AppearancePicker open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function Glance() { return null; }
