"use client";
import { useEffect, useMemo, useState } from "react";
import { INDEX, FAMILIES, moodOf, randomSeed, MOOD_COUNT, type Family } from "@/lib/theme";
import { Icon, Sheet } from "./ui";
import { useApp } from "./Providers";
import { burstAt, centerOf } from "@/lib/fx";
import { pop, buzz } from "@/lib/motion";

const FAV_KEY = "px:fav";
type Sort = "hue" | "nama";

export function AppearancePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { seed, setTheme } = useApp();
  const [fam, setFam] = useState<Family | "semua" | "favorit">("semua");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("hue");
  const [fav, setFav] = useState<string[]>([]);

  useEffect(() => { try { const r = localStorage.getItem(FAV_KEY); if (r) setFav(JSON.parse(r)); } catch {} }, []);
  const saveFav = (next: string[]) => { setFav(next); try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch {} };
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

  const pick = (id: string, el: HTMLElement | null) => {
    const m = moodOf(id);
    const c = centerOf(el);
    burstAt(c.x, c.y, [m.a1, m.a2, m.a3, m.a4], 12);
    setTheme(id); buzz(8); onClose();
  };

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
            onClick={() => { setFam(f.id); pop(620); buzz(5); }}>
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
        <div className="ap-grid2">
          {shown.map(e => {
            const m = moodOf(e.id);
            const on = e.id === seed;
            const star = fav.includes(e.id);
            return (
              <button key={e.id} type="button" className={`ap-card2${on ? " on" : ""}`}
                style={{ background: e.bg, color: m.ink }}
                aria-pressed={on} aria-label={`${m.name} — ${m.combo}`}
                onClick={ev => pick(e.id, ev.currentTarget)}>
                <span className="ap-star" role="button" tabIndex={-1} aria-hidden="true"
                  onClick={ev => { ev.stopPropagation(); toggleFav(e.id); }}>
                  <Icon name="star" size={15} fill={star} />
                </span>
                <span className="ap-jp">{e.jp}</span>
                <span className="ap-name">{m.name}</span>
                <span className="ap-sw">
                  <i style={{ background: m.a1 }} /><i style={{ background: m.a2 }} /><i style={{ background: m.a3 }} /><i style={{ background: m.a4 }} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="ap-foot">
        <button className="btn b-tonal" style={{ flex: "1 1 150px", height: 46 }}
          onClick={ev => pick(randomSeed(seed), ev.currentTarget)}>
          <Icon name="casino" size={18} />Kejutkan aku
        </button>
        <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }}
          onClick={() => { setFam("semua"); setQ(""); setSort("hue"); pop(520); }}>
          <Icon name="filter_alt_off" size={18} />Hapus saringan
        </button>
        {fav.length > 0 && (
          <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }}
            onClick={ev => pick(fav[Math.floor(Math.random() * fav.length)], ev.currentTarget)}>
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
