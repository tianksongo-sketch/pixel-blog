"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { INDEX, FAMILIES, moodOf, warm, randomSeed, MOOD_COUNT, type Family, type IndexEntry } from "@/lib/theme";
import { Icon, Sheet } from "./ui";
import { useApp } from "./Providers";
import { chunked } from "@/lib/perf";
import { pop, buzz } from "@/lib/motion";

const FAV_KEY = "px:fav";
const ROW_H = 112, GAP = 10;
type Sort = "hue" | "nama";

export function AppearancePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { seed, setTheme } = useApp();
  const [fam, setFam] = useState<Family | "semua" | "favorit">("semua");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("hue");
  const [fav, setFav] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [top, setTop] = useState(0);
  const [cols, setCols] = useState(2);
  const [vw, setVw] = useState(0);
  const vpRef = useRef<HTMLDivElement>(null);

  useEffect(() => { try { const r = localStorage.getItem(FAV_KEY); if (r) setFav(JSON.parse(r)); } catch {} }, []);

  /* bangun palet terpotong hanya ketika atlas dibuka */
  useEffect(() => {
    if (!open || ready) return;
    const stop = chunked(INDEX.map(e => e.id), 12, () => {}, );
    const t = setTimeout(() => setReady(true), 260);
    return () => { stop(); clearTimeout(t); };
  }, [open, ready]);

  useEffect(() => {
    if (!open) return;
    const el = vpRef.current; if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      setVw(w);
      setCols(w >= 520 ? 3 : 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const saveFav = useCallback((next: string[]) => {
    setFav(next);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch {}
  }, []);
  const toggleFav = (id: string) => { saveFav(fav.includes(id) ? fav.filter(x => x !== id) : [...fav, id]); buzz(6); pop(880); };

  const counts = useMemo(() => {
    const c: Record<string, number> = { semua: INDEX.length, favorit: fav.length };
    INDEX.forEach(e => { c[e.family] = (c[e.family] ?? 0) + 1; });
    return c;
  }, [fav]);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = INDEX.filter(e => {
      if (fam === "favorit" && !fav.includes(e.id)) return false;
      if (fam !== "semua" && fam !== "favorit" && e.family !== fam) return false;
      if (!n) return true;
      return (e.ro + e.jp + e.id + e.family).toLowerCase().includes(n);
    });
    return out.sort((a, b) => sort === "nama" ? a.ro.localeCompare(b.ro, "id") : a.hue - b.hue || a.ro.localeCompare(b.ro, "id"));
  }, [fam, q, sort, fav]);

  const active = moodOf(seed);
  const pick = (id: string) => { setTheme(id); buzz(8); onClose(); };

  const cardW = vw > 0 ? (vw - GAP * (cols - 1)) / cols : 150;
  const rows = Math.ceil(shown.length / cols);
  const totalH = Math.max(0, rows * ROW_H + (rows - 1) * GAP);
  const vhPx = vpRef.current?.clientHeight ?? 400;
  const firstRow = Math.max(0, Math.floor(top / (ROW_H + GAP)) - 1);
  const lastRow = Math.min(rows, Math.ceil((top + vhPx) / (ROW_H + GAP)) + 1);

  const visible: Array<{ e: IndexEntry; x: number; y: number }> = [];
  for (let r = firstRow; r < lastRow; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      if (k >= shown.length) break;
      visible.push({ e: shown[k], x: c * (cardW + GAP), y: r * (ROW_H + GAP) });
    }
  }
  if (visible.length) warm(visible.map(v => v.e.id));

  return (
    <Sheet open={open} onClose={onClose} title="Atlas warna">
      <div className="ap-search">
        <Icon name="search" size={19} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={`Cari ${MOOD_COUNT} warna — 山吹, ruri, sakura…`} aria-label="Cari suasana" />
        {q && <button className="btn b-icon" style={{ width: 32, height: 32, minHeight: 32, boxShadow: "none", borderWidth: 0 }} onClick={() => setQ("")} aria-label="Bersihkan"><Icon name="close" size={16} /></button>}
      </div>

      <div className="ap-fams" role="group" aria-label="Saring keluarga warna">
        {FAMILIES.map(f => (
          <button key={f.id} className={`ap-fam${fam === f.id ? " on" : ""}`} aria-pressed={fam === f.id}
            onClick={() => { setFam(f.id); setTop(0); vpRef.current?.scrollTo({ top: 0 }); pop(620); buzz(5); }}>
            {f.id === "favorit" && <Icon name="star" size={12} fill />}{f.label}<em>{counts[f.id] ?? 0}</em>
          </button>
        ))}
      </div>

      <div className="ap-bar">
        <span><b>{shown.length}</b> suasana</span><span className="sp" />
        <span>aktif <b>{active.jp}</b></span>
        <span className="ap-sort" role="group" aria-label="Urutkan">
          <button className={sort === "hue" ? "on" : ""} aria-pressed={sort === "hue"} onClick={() => { setSort("hue"); pop(560); }}>Hue</button>
          <button className={sort === "nama" ? "on" : ""} aria-pressed={sort === "nama"} onClick={() => { setSort("nama"); pop(660); }}>Nama</button>
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="ap-empty">{fam === "favorit" ? "Belum ada favorit. Ketuk bintang pada kartu warna." : `Tidak ada yang cocok dengan “${q}”.`}</div>
      ) : (
        <div className="ap-vp" ref={vpRef} onScroll={e => setTop((e.target as HTMLDivElement).scrollTop)}>
          <div className="ap-spacer" style={{ height: totalH }}>
            {visible.map(({ e, x, y }) => {
              const m = moodOf(e.id);
              const on = e.id === seed;
              const star = fav.includes(e.id);
              return (
                <div key={e.id} className={`ap-card${on ? " on" : ""}`}
                  style={{ background: e.bg, color: m.ink, width: cardW, height: ROW_H, transform: `translate3d(${x}px,${y}px,0)` }}
                  role="button" tabIndex={0} aria-pressed={on} aria-label={`${m.name} — ${m.combo}`}
                  onClick={() => pick(e.id)}
                  onKeyDown={ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(e.id); } }}>
                  <button type="button" className={`ap-star${star ? " on" : ""}`} aria-pressed={star}
                    aria-label={star ? `Hapus ${m.name} dari favorit` : `Tandai ${m.name} sebagai favorit`}
                    onClick={ev => { ev.stopPropagation(); toggleFav(e.id); }}>
                    <Icon name="star" size={15} fill={star} />
                  </button>
                  <span className="ap-jp">{e.jp}</span>
                  <span className="ap-name">{m.name}</span>
                  <span className="ap-sw">
                    <i style={{ background: m.a1 }} /><i style={{ background: m.a2 }} /><i style={{ background: m.a3 }} /><i style={{ background: m.a4 }} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="ap-foot">
        <button className="btn b-tonal" style={{ flex: "1 1 150px", height: 46 }} onClick={() => pick(randomSeed(seed))}>
          <Icon name="casino" size={18} />Kejutkan aku
        </button>
        <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }}
          onClick={() => { setFam("semua"); setQ(""); setSort("hue"); setTop(0); vpRef.current?.scrollTo({ top: 0 }); pop(520); }}>
          <Icon name="filter_alt_off" size={18} />Hapus saringan
        </button>
        {fav.length > 0 && (
          <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }} onClick={() => pick(fav[Math.floor(Math.random() * fav.length)])}>
            <Icon name="star" size={18} />Acak favorit
          </button>
        )}
      </div>

      <p className="ap-note">
        Sembilan puluh enam bidang warna dari khasanah warna tradisional Jepang yang dihimpun <b>Wada Sanzo</b>.
        Setiap suasana menurunkan empat aksennya sendiri, dilaraskan otomatis sampai semua teks lolos kontras AA.
      </p>
    </Sheet>
  );
}
