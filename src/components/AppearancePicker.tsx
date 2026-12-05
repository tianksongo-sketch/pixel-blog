"use client";
import { useMemo, useState } from "react";
import { MOODS, FAMILIES, randomSeed, type Family } from "@/lib/theme";
import { Icon, Sheet } from "./ui";
import { useApp } from "./Providers";
import { pop, buzz } from "@/lib/motion";

export function AppearancePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { seed, setTheme, adminUi, lockAdminUi } = useApp();
  const [fam, setFam] = useState<Family | "semua">("semua");
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return MOODS.filter(m => {
      if (fam !== "semua" && m.family !== fam) return false;
      if (!n) return true;
      return (m.name + m.jp + m.combo + m.family).toLowerCase().includes(n);
    });
  }, [fam, q]);

  const active = MOODS.find(m => m.id === seed) ?? MOODS[0];

  const pick = (id: string) => { setTheme(id); buzz(8); onClose(); };

  return (
    <Sheet open={open} onClose={onClose} title="Atlas warna">
      <div className="ap-search">
        <Icon name="search" size={19} />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari nama warna atau kombinasi…" aria-label="Cari suasana" />
        {q && (
          <button className="btn b-icon" style={{ width: 32, height: 32, minHeight: 32, boxShadow: "none", borderWidth: 0 }}
            onClick={() => setQ("")} aria-label="Bersihkan pencarian"><Icon name="close" size={16} /></button>
        )}
      </div>

      <div className="ap-fams" role="group" aria-label="Saring keluarga warna">
        {FAMILIES.map(f => (
          <button key={f.id} className={`ap-fam${fam === f.id ? " on" : ""}`} aria-pressed={fam === f.id}
            onClick={() => { setFam(f.id); pop(620); buzz(5); }}>{f.label}</button>
        ))}
      </div>

      <div className="ap-meta">
        <span><b>{shown.length}</b> kombinasi</span><i />
        <span>aktif: <b>{active.jp}</b></span>
      </div>

      {shown.length === 0 ? (
        <div className="ap-empty">Tidak ada kombinasi yang cocok dengan “{q}”.</div>
      ) : (
        <div className="ap-grid">
          {shown.map(m => {
            const on = m.id === seed;
            return (
              <button key={m.id} className={`ap-card${on ? " on" : ""}`}
                style={{ background: m.bg, color: m.ink, ["--ap-bg" as string]: m.bg }}
                onClick={() => pick(m.id)} aria-pressed={on}
                aria-label={`${m.name} — ${m.combo}`}>
                {on && <span className="ap-check"><Icon name="check" size={13} /></span>}
                <span className="ap-jp">{m.jp}</span>
                <span className="ap-name">{m.name}</span>
                <span className="ap-sw">
                  <i style={{ background: m.a1 }} /><i style={{ background: m.a2 }} />
                  <i style={{ background: m.a3 }} /><i style={{ background: m.a4 }} />
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="ap-foot">
        <button className="btn b-tonal" style={{ flex: "1 1 150px", height: 46 }}
          onClick={() => { pick(randomSeed(seed)); }}>
          <Icon name="casino" size={18} />Kejutkan aku
        </button>
        <button className="btn b-outlined" style={{ flex: "1 1 150px", height: 46 }}
          onClick={() => { setFam("semua"); setQ(""); pop(520); }}>
          <Icon name="filter_alt_off" size={18} />Hapus saringan
        </button>
      </div>

      <p className="ap-note">
        Semua kombinasi disusun dari warna tradisional Jepang pada <b>A Dictionary of Color Combinations</b> —
        Wada Sanzo, Seigensha. Bidang utama memakai warna penuh, aksen dipilih cukup dalam supaya teks tetap terbaca.
      </p>

      <div className="set-row" style={{ marginTop: 6 }}>
        <div className="set-copy">
          <strong>Mode admin</strong>
          <span>{adminUi ? "Aktif di perangkat ini" : "Catatan segar 5× lalu judul 3×"}</span>
        </div>
        {adminUi ? (
          <button className="btn b-danger" onClick={() => { lockAdminUi(); onClose(); }}>
            <Icon name="logout" size={17} />Keluar
          </button>
        ) : (
          <a href="/about" className="btn b-outlined" onClick={onClose}>
            <Icon name="help" size={17} />Cara masuk
          </a>
        )}
      </div>
    </Sheet>
  );
}
