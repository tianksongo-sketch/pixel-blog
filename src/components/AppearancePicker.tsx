"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MOODS, FAMILIES, randomSeed, type Family } from "@/lib/theme";
import { Icon, Sheet } from "./ui";
import { useApp } from "./Providers";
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
  const saveFav = useCallback((next: string[]) => {
    setFav(next);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch {}
  }, []);
  const toggleFav = (id: string) => {
    saveFav(fav.includes(id) ? fav.filter(x => x !== id) : [...fav, id]);
    buzz(6); pop(880);
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { semua: MOODS.length, favorit: fav.length };
    MOODS.forEach(m => { c[m.family] = (c[m.family] ?? 0) + 1; });
    return c;
  }, [fav]);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = MOODS.filter(m => {
      if (fam === "favorit" && !fav.includes(m.id)) return false;
      if (fam !== "semua" && fam !== "favorit" && m.family !== fam) return false;
      if (!n) return true;
      return (m.name + m.jp + m.combo + m.family + m.id).toLowerCase().includes(n);
    });
    return out.sort((a, b) => sort === "nama" ? a.name.localeCompare(b.name, "id") : a.hue - b.hue || a.name.localeCompare(b.name, "id"));
  }, [fam, q, sort, fav]);

  const active = MOODS.find(m => m.id === seed) ?? MOODS[0];
  const pick = (id: string) => { setTheme(id); buzz(8); onClose(); };

  return (
    <Sheet open={open} onClose={onClose} title="Atlas warna">
      <div className="ap-search">
        <Icon name="search" size={19} />
        <input value={q} onChange={e => setQ(e.target.value)}
          placeholder="Cari 96 warna — mis. 山吹, ruri, sakura, kon…" aria-label="Cari suasana" />
        {q && (
          <button className="btn b-icon" style={{ width: 32, height: 32, minHeight: 32, boxShadow: "none", borderWidth: 0 }}
            onClick={() => setQ("")} aria-label="Bersihkan pencarian"><Icon name="close" size={16} /></button>
        )}
      </div>

      <div className="ap-fams" role="group" aria-label="Saring keluarga warna">
        {FAMILIES.map(f => (
          <button key={f.id} className={`ap-fam${fam === f.id ? " on" : ""}`} aria-pressed={fam === f.id}
            onClick={() => { setFam(f.id); pop(620); buzz(5); }}>
            {f.id === "favorit" && <Icon name="star" size={12} fill />}
            {f.label}<em>{counts[f.id] ?? 0}</em>
          </button>
        ))}
      </div>

      <div className="ap-bar">
        <span><b>{shown.length}</b> suasana</span>
        <span className="sp" />
        <span>aktif <b>{active.jp}</b></span>
        <span className="ap-sort" role="group" aria-label="Urutkan">
          <button className={sort === "hue" ? "on" : ""} aria-pressed={sort === "hue"} onClick={() => { setSort("hue"); pop(560); }}>Hue</button>
          <button className={sort === "nama" ? "on" : ""} aria-pressed={sort === "nama"} onClick={() => { setSort("nama"); pop(660); }}>Nama</button>
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="ap-empty">
          {fam === "favorit" ? "Belum ada favorit. Ketuk bintang pada kartu warna." : `Tidak ada yang cocok dengan “${q}”.`}
        </div>
      ) : (
        <div className="ap-grid ap-scroll">
          {shown.map(m => {
            const on = m.id === seed;
            const starred = fav.includes(m.id);
            return (
              <div key={m.id} className={`ap-card${on ? " on" : ""}`}
                style={{ background: m.bg, color: m.ink }}
                role="button" tabIndex={0} aria-pressed={on}
                aria-label={`${m.name} — ${m.combo}`}
                onClick={() => pick(m.id)}
                onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(m.id); } }}>
                <button type="button" className={`ap-star${starred ? " on" : ""}`}
                  aria-label={starred ? `Hapus ${m.name} dari favorit` : `Tandai ${m.name} sebagai favorit`}
                  aria-pressed={starred}
                  onClick={e => { e.stopPropagation(); toggleFav(m.id); }}>
                  <Icon name="star" size={15} fill={starred} />
                </button>
                <span className="ap-jp">{m.jp}</span>
                <span className="ap-name">{m.name}</span>
                <span className="ap-sw">
                  <i style={{ background: m.a1 }} /><i style={{ background: m.a2 }} />
                  <i style={{ background: m.a3 }} /><i style={{ background: m.a4 }} />
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div className="ap-foot">
        <button className="btn b-tonal" style={{ flex: "1 1 150px", height: 46 }} onClick={() => pick(randomSeed(seed))}>
          <Icon name="casino" size={18} />Kejutkan aku
        </button>
        <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }}
          onClick={() => { setFam("semua"); setQ(""); setSort("hue"); pop(520); }}>
          <Icon name="filter_alt_off" size={18} />Hapus saringan
        </button>
        {fav.length > 0 && (
          <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }}
            onClick={() => pick(fav[Math.floor(Math.random() * fav.length)])}>
            <Icon name="star" size={18} />Acak favorit
          </button>
        )}
      </div>

      <p className="ap-note">
        Sembilan puluh enam bidang warna dari khasanah warna tradisional Jepang yang dihimpun
        <b> Wada Sanzo</b>. Setiap suasana menurunkan empat aksennya sendiri pada jarak hue互补 dan triadik,
        lalu dilaraskan otomatis sampai semua teks lolos kontras AA — jadi tidak ada satu pun kombinasi yang sulit dibaca.
      </p>
    </Sheet>
  );
}
