"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { INDEX, QUICK, moodOf } from "@/lib/theme";
import { calm, onFrame } from "@/lib/perf";
import { pop, chime, buzz } from "@/lib/motion";
import { Icon } from "./ui";
import { useApp } from "./Providers";

const KEY = "px:tour";
const PAD = 10;

type Step = {
  target: string | null;
  kicker: string;
  title: string;
  body: React.ReactNode;
  tryColors?: boolean;
};

const STEPS: Step[] = [
  {
    target: null, kicker: "Selamat datang",
    title: "Blog yang bisa kamu warnai sendiri.",
    body: <>F4KUYY punya <b>96 suasana warna</b> dari khasanah warna tradisional Jepang. Enam langkah singkat ini menunjukkan semuanya — bisa dilewati kapan saja.</>
  },
  {
    target: "[data-tour='palette']", kicker: "Langkah 1 · Atlas warna",
    title: "Ganti seluruh layar seketika.",
    body: <>Ketuk ikon palet untuk membuka atlas. Saring per keluarga warna, tandai favorit dengan bintang. <b>Coba empat warna ini sekarang</b> — layar langsung berubah.</>,
    tryColors: true
  },
  {
    target: "[data-tour='search']", kicker: "Langkah 2 · Cari",
    title: "Temukan tulisan dalam sekejap.",
    body: <>Kolom ini memeriksa judul, cuplikan, dan label sekaligus. Di papan ketik, tekan <span className="tour-kbd">/</span> untuk langsung fokus, atau <span className="tour-kbd">Ctrl + K</span> untuk palet perintah.</>
  },
  {
    target: "[data-tour='card']", kicker: "Langkah 3 · Kartu",
    title: "Setiap kartu adalah pintu masuk.",
    body: <>Ketuk gambar atau judulnya untuk membaca. Label di atas kartu menyaring topik serupa, dan tautan luar terbuka di tab baru.</>
  },
  {
    target: "[data-tour='like']", kicker: "Langkah 4 · Suka",
    title: "Satu orang, satu suka.",
    body: <>Ketuk hati untuk menyukai — ada ledakan kecil dan nada naik sebagai tanda. Komentar cukup pakai nama, tanpa daftar akun.</>
  },
  {
    target: "[data-tour='nav']", kicker: "Langkah 5 · Navigasi",
    title: "Selalu ada jalan pulang.",
    body: <>Bar ini tetap di tempat saat kamu menggulir. Beranda, Cari, Warna, dan Tentang selalu terjangkau satu ketukan.</>
  },
  {
    target: null, kicker: "Siap",
    title: "Silakan mulai membaca.",
    body: <>Panduan ini bisa dibuka lagi lewat ikon <b>bantuan</b> di bar atas. Suasana warnamu tersimpan di perangkat ini.</>
  }
];

type Box = { x: number; y: number; w: number; h: number };

export function Onboarding() {
  const { seed, setTheme } = useApp();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [vw, setVw] = useState(0);
  const [vh, setVh] = useState(0);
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
    setOpen(false);
    chime(); buzz([10, 30, 12]);
  }, []);

  const step = STEPS[i];

  /* ukur target; gulirkan ke tengah bila perlu; satu pengukuran per langkah */
  useLayoutEffect(() => {
    if (!open) return;
    setVw(innerWidth); setVh(innerHeight);
    const el = step.target ? document.querySelector<HTMLElement>(step.target) : null;
    targetRef.current = el;
    if (!el) { setBox(null); return; }
    const r = el.getBoundingClientRect();
    const needScroll = r.top < 80 || r.bottom > innerHeight - 190;
    if (needScroll && scrolledFor.current !== i) {
      scrolledFor.current = i;
      el.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
      const t = setTimeout(() => {
        const q = el.getBoundingClientRect();
        setBox({ x: q.left - PAD, y: q.top - PAD, w: q.width + PAD * 2, h: q.height + PAD * 2 });
      }, calm() ? 30 : 460);
      return () => clearTimeout(t);
    }
    setBox({ x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 });
  }, [open, i, step.target]);

  /* kotak mengikuti target saat halaman bergulir — tanpa re-render React */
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
  }, [open, i, finish]);

  const next = () => {
    if (i >= STEPS.length - 1) { finish(); return; }
    setI(v => v + 1); pop(700 + i * 40); buzz(6);
  };
  const prevStep = () => { if (i > 0) { setI(v => v - 1); pop(520); buzz(5); } };

  /* posisi kartu: di bawah target, atau di atas bila ruang kurang */
  const cardW = Math.min(360, vw - 28);
  const cardH = cardRef.current?.offsetHeight ?? 250;
  let cx = 14, cy = 14;
  if (box) {
    const below = box.y + box.h + 14;
    const above = box.y - cardH - 14;
    cy = below + cardH < vh - 14 ? below : (above > 14 ? above : Math.max(14, vh - cardH - 14));
    cx = Math.min(Math.max(14, box.x + box.w / 2 - cardW / 2), vw - cardW - 14);
  } else {
    cx = Math.max(14, vw / 2 - cardW / 2);
    cy = Math.max(14, vh / 2 - cardH / 2);
  }

  if (typeof document === "undefined") return null;
  const anim = calm() ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };
  const quickMoods = QUICK.slice(0, 4).map(id => moodOf(id));

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="tour" role="dialog" aria-modal="true" aria-label="Panduan penggunaan"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .22 }}>
          {box ? (<>
            <div className="tour-scrim" style={{ width: vw, height: 1, transform: `translate3d(0,0,0) scaleY(${Math.max(0, box.y)})` }} />
            <div className="tour-scrim" style={{ width: vw, height: 1, transform: `translate3d(0,${box.y + box.h}px,0) scaleY(${Math.max(0, vh - box.y - box.h)})` }} />
            <div className="tour-scrim" style={{ width: 1, height: 1, transform: `translate3d(0,${box.y}px,0) scale(${Math.max(0, box.x)},${box.h})` }} />
            <div className="tour-scrim" style={{ width: 1, height: 1, transform: `translate3d(${box.x + box.w}px,${box.y}px,0) scale(${Math.max(0, vw - box.x - box.w)},${box.h})` }} />
            <div className="tour-ring" style={{ width: box.w, height: box.h, transform: `translate3d(${box.x}px,${box.y}px,0)` }} />
          </>) : (
            <div className="tour-scrim" style={{ width: vw, height: 1, transform: `translate3d(0,0,0) scaleY(${vh})` }} />
          )}

          <motion.div className="tour-card" ref={cardRef}
            style={{ transform: `translate3d(${cx}px,${cy}px,0)` }}
            initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}>
            <div className="tour-step">{step.kicker}</div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>

            {step.tryColors && (
              <div className="tour-try" role="group" aria-label="Coba suasana warna">
                {quickMoods.map(m => (
                  <button key={m.id} className={`tour-chip${seed === m.id ? " on" : ""}`} style={{ background: m.bg }}
                    aria-label={m.name} aria-pressed={seed === m.id} title={`${m.jp} · ${m.name}`}
                    onClick={() => { setTheme(m.id); buzz(8); }} />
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
    </AnimatePresence>,
    document.body
  );
}
