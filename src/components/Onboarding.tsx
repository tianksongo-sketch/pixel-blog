"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { QUICK, moodOf } from "@/lib/theme";
import { calm, onFrame, splash } from "@/lib/perf";
import { pop, chime, buzz } from "@/lib/motion";
import { Icon } from "./ui";
import { useApp } from "./Providers";
import { noteMood } from "@/lib/store";

const KEY = "px:tour";
const PAD = 10;

type Step = { target: string | null; kicker: string; title: string; body: React.ReactNode; tryColors?: boolean };

const STEPS: Step[] = [
  { target: null, kicker: "Selamat datang", title: "Blog yang bisa kamu warnai sendiri.",
    body: <>F4KUYY punya <b>1152 suasana warna</b> — 96 warna tradisional Jepang dipadankan dengan 12 skema harmoni. Pilihanmu tersimpan, jadi warnanya tetap sama walau halaman dimuat ulang.</> },
  { target: "[data-tour='palette'],[data-tour='palette-mobile']", kicker: "Langkah 1 · Atlas warna",
    title: "Ganti seluruh layar seketika.",
    body: <>Ketuk ikon palet — di bar atas pada layar lebar, atau tab <b>Warna</b> di bar bawah pada ponsel. <b>Coba empat suasana ini sekarang</b>; layar langsung berubah.</>, tryColors: true },
  { target: "[data-tour='search']", kicker: "Langkah 2 · Cari", title: "Temukan tulisan dalam sekejap.",
    body: <>Kolom ini memeriksa judul, cuplikan, dan label sekaligus. Tekan <span className="tour-kbd">/</span> untuk fokus, <span className="tour-kbd">Ctrl + K</span> untuk palet perintah.</> },
  { target: "[data-tour='card']", kicker: "Langkah 3 · Kartu", title: "Kartu yang menanggapi kursor.",
    body: <>Arahkan kursor ke kartu — ia miring mengikuti tanganmu dan cahayanya bergeser. Ketuk gambar atau judul untuk membaca.</> },
  { target: "[data-tour='like']", kicker: "Langkah 4 · Suka & simpan", title: "Satu orang, satu suka.",
    body: <>Ketuk hati untuk menyukai — ada ledakan kecil dan nada naik. Ikon penanda menyimpan tulisan, lalu terbang ke koleksi di bar atas.</> },
  { target: "[data-tour='nav']", kicker: "Langkah 5 · Navigasi", title: "Selalu ada jalan pulang.",
    body: <>Bar ini tetap di tempat saat kamu menggulir. Semua tujuan terjangkau satu ketukan, dan garis warna di bawah bar atas menunjukkan posisi bacamu.</> },
  { target: null, kicker: "Siap", title: "Silakan mulai membaca.",
    body: <>Panduan ini bisa dibuka lagi dari menu bar atas. Suasana warna, simpanan, dan pengaturan bacamu tersimpan di perangkat ini.</> }
];

type Box = { x: number; y: number; w: number; h: number };

/* Pilih sasaran pertama yang benar-benar terlihat — tombol palet bar atas
   disembunyikan pada ponsel, sehingga sorotan pindah ke tab Warna. */
function resolveTarget(sel: string | null): HTMLElement | null {
  if (!sel) return null;
  const list = Array.from(document.querySelectorAll<HTMLElement>(sel));
  for (const el of list) {
    const r = el.getBoundingClientRect();
    if (r.width > 1 && r.height > 1) return el;
  }
  return null;
}
function isFixed(el: HTMLElement): boolean {
  let n: HTMLElement | null = el;
  for (let i = 0; i < 5 && n; i++) {
    if (getComputedStyle(n).position === "fixed") return true;
    n = n.parentElement;
  }
  return false;
}

export function Onboarding() {
  const { seed, setTheme } = useApp();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const [cardH, setCardH] = useState(250);
  const cardRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const scrolledFor = useRef(-1);

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) { const t = setTimeout(() => setOpen(true), 900); return () => clearTimeout(t); } } catch {}
  }, []);
  useEffect(() => {
    const o = () => { setI(0); setOpen(true); };
    addEventListener("px:open-tour", o);
    return () => removeEventListener("px:open-tour", o);
  }, []);

  const finish = useCallback(() => {
    try { localStorage.setItem(KEY, "done"); } catch {}
    setOpen(false); chime(); buzz([10, 30, 12]);
    splash(innerWidth / 2, innerHeight / 2, 18);
  }, []);

  const step = STEPS[i];

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => setVp({ w: innerWidth, h: innerHeight });
    measure();
    addEventListener("resize", measure, { passive: true });
    return () => removeEventListener("resize", measure);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const el = resolveTarget(step.target);
    targetRef.current = el;
    if (!el) { setBox(null); return; }
    const put = () => {
      const r = el.getBoundingClientRect();
      setBox({ x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 });
    };
    const r0 = el.getBoundingClientRect();
    const offscreen = r0.top < 80 || r0.bottom > innerHeight - 200;
    if (offscreen && !isFixed(el) && scrolledFor.current !== i) {
      scrolledFor.current = i;
      el.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
      const t = setTimeout(put, calm() ? 40 : 480);
      put();
      return () => clearTimeout(t);
    }
    put();
  }, [open, i, step.target]);

  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const h = cardRef.current.offsetHeight;
    if (h && Math.abs(h - cardH) > 2) setCardH(h);
  }, [open, i, cardH]);

  useEffect(() => {
    if (!open || !box) return;
    const el = targetRef.current;
    if (!el) return;
    let last = -1;
    return onFrame(() => {
      const r = el.getBoundingClientRect();
      if (Math.abs(r.top - last) < 0.5) return;
      last = r.top;
      setBox({ x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 });
    });
  }, [open, box?.w, box?.h, i]);

  const next = useCallback(() => {
    if (i >= STEPS.length - 1) { finish(); return; }
    setI(v => v + 1); pop(700 + i * 40); buzz(6);
  }, [i, finish]);
  const prevStep = useCallback(() => { if (i > 0) { setI(v => v - 1); pop(520); buzz(5); } }, [i]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); finish(); }
      else if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prevStep(); }
    };
    addEventListener("keydown", k);
    return () => { document.body.style.overflow = prev; removeEventListener("keydown", k); };
  }, [open, finish, next, prevStep]);

  if (typeof document === "undefined") return null;

  const cardW = Math.min(360, Math.max(240, vp.w - 28));
  let cx = 14, cy = 14;
  if (vp.w > 0) {
    if (box) {
      const below = box.y + box.h + 14;
      const above = box.y - cardH - 14;
      cy = below + cardH < vp.h - 14 ? below : (above > 14 ? above : Math.max(14, vp.h - cardH - 14));
      cx = Math.min(Math.max(14, box.x + box.w / 2 - cardW / 2), Math.max(14, vp.w - cardW - 14));
    } else {
      cx = Math.max(14, vp.w / 2 - cardW / 2);
      cy = Math.max(14, vp.h / 2 - cardH / 2);
    }
  }
  const quickMoods = QUICK.slice(0, 4).map(id => moodOf(id));

  return createPortal(
    <AnimatePresence>
      {open && vp.w > 0 && (
        <motion.div className="tour" role="dialog" aria-modal="true" aria-label="Panduan penggunaan"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .22 }}>
          {box ? (<>
            <div className="tour-scrim" style={{ width: vp.w, height: 1, transform: `translate3d(0,0,0) scaleY(${Math.max(0, box.y)})` }} />
            <div className="tour-scrim" style={{ width: vp.w, height: 1, transform: `translate3d(0,${box.y + box.h}px,0) scaleY(${Math.max(0, vp.h - box.y - box.h)})` }} />
            <div className="tour-scrim" style={{ width: 1, height: 1, transform: `translate3d(0,${box.y}px,0) scale(${Math.max(0, box.x)},${box.h})` }} />
            <div className="tour-scrim" style={{ width: 1, height: 1, transform: `translate3d(${box.x + box.w}px,${box.y}px,0) scale(${Math.max(0, vp.w - box.x - box.w)},${box.h})` }} />
            <div className="tour-ring" style={{ width: box.w, height: box.h, transform: `translate3d(${box.x}px,${box.y}px,0)` }} />
          </>) : (
            <div className="tour-scrim" style={{ width: vp.w, height: 1, transform: `translate3d(0,0,0) scaleY(${vp.h})` }} />
          )}

          <motion.div className="tour-card" ref={cardRef} style={{ transform: `translate3d(${cx}px,${cy}px,0)` }}
            initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}>
            <div className="tour-step">{step.kicker}</div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            {step.tryColors && (
              <div className="tour-try" role="group" aria-label="Coba suasana warna">
                {quickMoods.map(m => (
                  <button key={m.id} className={`tour-chip${seed === m.id ? " on" : ""}`} style={{ background: m.bg }}
                    aria-label={m.name} aria-pressed={seed === m.id} title={`${m.jp} · ${m.harmony}`}
                    onClick={ev => { setTheme(m.id); noteMood(m.id); buzz(8); splash(ev.clientX, ev.clientY, 10); }} />
                ))}
              </div>
            )}
            <div className="tour-dots" aria-hidden="true">
              {STEPS.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}
            </div>
            <div className="tour-acts">
              <button className="tour-skip" onClick={finish}>Lewati</button>
              <span className="sp" />
              {i > 0 && <button className="btn b-outlined" style={{ minHeight: 38 }} onClick={prevStep}><Icon name="arrow_back" size={16} />Kembali</button>}
              <button className="btn b-filled" style={{ minHeight: 38 }} onClick={next}>
                {i >= STEPS.length - 1 ? <><Icon name="check" size={16} />Mulai</> : <>Lanjut<Icon name="arrow_forward" size={16} /></>}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>, document.body);
}
