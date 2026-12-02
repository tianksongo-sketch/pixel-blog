"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { randomSeed, type Mode } from "@/lib/theme";
import { attachRipple, Icon } from "./ui";
import { useApp } from "./Providers";

const NEXT: Record<Mode, Mode> = { auto: "light", light: "dark", dark: "auto" };
const ICON: Record<Mode, string> = { auto: "brightness_auto", light: "light_mode", dark: "dark_mode" };
const LABEL: Record<Mode, string> = { auto: "Otomatis", light: "Terang", dark: "Gelap" };

export function TopAppBar({ title, large = false, back = false }: { title: string; large?: boolean; back?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { seed, mode, setMode, setTheme, adminUi, registerAdminTap, lockAdminUi } = useApp();
  const router = useRouter();
  const lp = useRef<number | null>(null);
  const fired = useRef(false);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!large) { el.style.setProperty("--ab-p", "1"); return; }
    let raf = 0;
    const update = () => { raf = 0; el.style.setProperty("--ab-p", String(Math.min(1, window.scrollY / 76))); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [large]);

  useEffect(() => () => { if (lp.current) clearTimeout(lp.current); }, []);
  const down = () => { fired.current = false; lp.current = window.setTimeout(() => { fired.current = true; lockAdminUi(); }, 650); };
  const up = () => { if (lp.current) { clearTimeout(lp.current); lp.current = null; } };
  const clickPencil = () => { if (fired.current) { fired.current = false; return; } router.push("/admin"); };

  return (
    <>
      <header ref={ref} className={`appbar${large ? "" : " appbar-solid"}`}>
        <div className="appbar-bg" />
        <div className="appbar-row container">
          {back ? (
            <Link href="/" prefetch className="btn b-icon" aria-label="Kembali" onPointerDown={attachRipple}><Icon name="arrow_back" size={24} /></Link>
          ) : (
            <Link href="/" prefetch className="brand" aria-label="Beranda"><span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span></Link>
          )}
          <span className="appbar-title-sm">{title}</span>
          <div className="appbar-actions">
            {adminUi && (
              <button className="btn b-icon" aria-label="Buka panel admin" title="Panel admin · tekan lama untuk keluar"
                onPointerDown={(e) => { attachRipple(e); down(); }} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onClick={clickPencil}>
                <Icon name="edit" size={24} />
              </button>
            )}
            <button className="btn b-icon" onPointerDown={attachRipple} onClick={() => setMode(NEXT[mode])} aria-label={`Mode: ${LABEL[mode]}`} title={LABEL[mode]}>
              <Icon name={ICON[mode]} size={24} />
            </button>
            <button className="btn b-icon" onPointerDown={attachRipple} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTheme(randomSeed(seed), { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }} aria-label="Acak warna" title="Acak warna">
              <Icon name="palette" size={24} />
            </button>
          </div>
        </div>
        {large && <div className="appbar-hero container"><h1 className="appbar-title-lg">{title}</h1></div>}
      </header>
      <div className={large ? "appbar-space-lg" : "appbar-space-sm"} />
    </>
  );
}

export function Glance() {
  const [now, setNow] = useState<Date | null>(null);
  const { registerAdminTap } = useApp();
  useEffect(() => { setNow(new Date()); }, []);
  let line = "\u00A0";
  if (now) { const h = now.getHours(); const g = h < 5 ? "Selamat malam" : h < 11 ? "Selamat pagi" : h < 15 ? "Selamat siang" : h < 19 ? "Selamat sore" : "Selamat malam"; line = `${g} · ${now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`; }
  const stealth: CSSProperties = { background: "none", border: 0, padding: 0, margin: 0, font: "inherit", color: "inherit", letterSpacing: "inherit", textAlign: "left", cursor: "default", display: "block", width: "100%", userSelect: "none", WebkitTapHighlightColor: "transparent" };
  return (
    <section className="glance">
      <h2><button type="button" style={stealth} onClick={() => registerAdminTap("glance")} aria-label="Sekilas">Sekilas</button></h2>
      <p suppressHydrationWarning>{line}</p>
    </section>
  );
}
