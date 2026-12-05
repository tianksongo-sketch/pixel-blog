"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { overlayEnter, overlayLeave, suppressNextPop } from "@/lib/overlay";
import { INDEX, FAMILIES, moodOf, randomSeed } from "@/lib/theme";
import { pop, buzz } from "@/lib/motion";
import { Icon } from "./ui";
import { useApp } from "./Providers";

type Item = { id: string; title: string; excerpt: string; labels: string[]; readMin: number };
type Row = { key: string; group: string; icon: string; title: string; sub: string; run: () => void };

export function CommandPalette() {
  const { seed, setTheme, adminUi, lockAdminUi, snack } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [cur, setCur] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);

  const close = useCallback(() => setOpen(false), []);
  const go = useCallback((href: string) => { close(); dispatchEvent(new CustomEvent("px:navigate", { detail: { href } })); }, [close]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(v => !v); } };
    const o = () => setOpen(true);
    addEventListener("keydown", k); addEventListener("px:open-palette", o);
    return () => { removeEventListener("keydown", k); removeEventListener("px:open-palette", o); };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQ(""); setCur(0); overlayEnter();
    try { history.pushState({ ...(history.state || {}), pxOverlay: 1 }, ""); pushed.current = true; } catch {}
    const onPop = () => { if (pushed.current) { pushed.current = false; setOpen(false); } };
    addEventListener("popstate", onPop);
    const t = setTimeout(() => inputRef.current?.focus(), 70);
    setLoading(true);
    void fetch("/api/search", { cache: "no-store" }).then(r => r.ok ? r.json() : { items: [] })
      .then(j => setItems(Array.isArray(j.items) ? j.items : [])).catch(() => setItems([])).finally(() => setLoading(false));
    return () => {
      removeEventListener("popstate", onPop); clearTimeout(t); overlayLeave();
      if (pushed.current) { pushed.current = false; suppressNextPop(); try { history.back(); } catch {} }
    };
  }, [open]);

  const rows = useMemo<Row[]>(() => {
    const n = q.trim().toLowerCase();
    const moods = INDEX.map(e => moodOf(e.id));
    const acts: Row[] = [
      { key: "h", group: "Aksi", icon: "home", title: "Beranda", sub: "Semua tulisan", run: () => go("/") },
      { key: "a", group: "Aksi", icon: "info", title: "Tentang", sub: "Tentang blog ini", run: () => go("/about") },
      { key: "at", group: "Aksi", icon: "palette", title: "Buka atlas warna", sub: "96 suasana tradisional", run: () => { close(); dispatchEvent(new Event("px:open-theme")); } },
      { key: "r", group: "Aksi", icon: "casino", title: "Acak suasana", sub: "Kombinasi baru seketika", run: () => { setTheme(randomSeed(seed)); close(); } },
      ...(adminUi ? [
        { key: "st", group: "Aksi", icon: "edit_note", title: "Buka Studio", sub: "Panel admin", run: () => go("/admin") },
        { key: "lo", group: "Aksi", icon: "logout", title: "Keluar mode admin", sub: "Kunci pintasan admin", run: () => { lockAdminUi(); close(); } }
      ] : []),
      ...FAMILIES.filter(f => f.id !== "semua" && f.id !== "favorit").map(f => ({
        key: `f-${f.id}`, group: "Keluarga warna", icon: "filter_alt", title: f.label,
        sub: `${moods.filter(m => m.family === f.id).length} suasana · acak satu`,
        run: () => { const pool = moods.filter(m => m.family === f.id); setTheme(pool[Math.floor(Math.random() * pool.length)].id); close(); }
      })),
      { key: "rss", group: "Aksi", icon: "rss_feed", title: "Langganan RSS", sub: "/feed.xml", run: () => { open("/feed.xml", "_blank", "noopener"); close(); } },
      { key: "cp", group: "Aksi", icon: "link", title: "Salin tautan beranda", sub: typeof window !== "undefined" ? location.origin : "", run: () => { void navigator.clipboard?.writeText(location.origin).then(() => snack("Tautan disalin")).catch(() => snack("Gagal menyalin")); close(); } }
    ];
    const moodRows: Row[] = moods
      .filter(m => !n || (m.name + m.jp + m.combo + m.id + m.family).toLowerCase().includes(n))
      .slice(0, n ? 12 : 6)
      .map(m => ({ key: `m-${m.id}`, group: "Atlas warna", icon: "circle", title: `${m.jp} · ${m.name}`, sub: m.combo, run: () => { setTheme(m.id); close(); } }));
    const posts: Row[] = items.filter(i => !n || (i.title + i.excerpt + i.labels.join(" ")).toLowerCase().includes(n)).slice(0, 8)
      .map(i => ({ key: `p-${i.id}`, group: "Tulisan", icon: "article", title: i.title, sub: `${i.readMin} mnt baca`, run: () => go(`/post/${i.id}`) }));
    return [...posts, ...moodRows, ...acts.filter(a => !n || (a.title + a.sub).toLowerCase().includes(n))];
  }, [q, items, seed, adminUi, close, go, setTheme, snack, lockAdminUi]);

  useEffect(() => { setCur(0); }, [q]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); setCur(c => rows.length ? (c + 1) % rows.length : 0); pop(880); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setCur(c => rows.length ? (c - 1 + rows.length) % rows.length : 0); pop(880); }
      else if (e.key === "Enter") { e.preventDefault(); buzz(8); rows[cur]?.run(); }
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [open, rows, cur, close]);
  useEffect(() => { listRef.current?.querySelector<HTMLElement>(".pal-row.on")?.scrollIntoView({ block: "nearest" }); }, [cur]);

  if (typeof document === "undefined") return null;
  let last = "";
  return createPortal(
    <AnimatePresence>
      {open && (<>
        <motion.div className="pal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }} onClick={close} />
        <div className="pal-wrap">
          <motion.div className="pal" role="dialog" aria-modal="true" aria-label="Palet perintah"
            initial={{ opacity: 0, y: -20, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14, scale: .97 }}
            transition={{ type: "spring", stiffness: 440, damping: 30 }}>
            <div className="pal-input">
              <Icon name="search" size={21} />
              <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Cari tulisan, warna, atau perintah…" aria-label="Cari" />
              <kbd className="pal-key">ESC</kbd>
            </div>
            <div className="pal-list" ref={listRef}>
              {loading && <div className="pal-empty">Memuat…</div>}
              {!loading && rows.length === 0 && <div className="pal-empty">Tidak ada yang cocok.</div>}
              {rows.map((r, i) => {
                const head = r.group !== last ? r.group : ""; last = r.group;
                return (
                  <div key={r.key}>
                    {head && <div className="pal-group">{head}</div>}
                    <button type="button" className={`pal-row${i === cur ? " on" : ""}`} onMouseEnter={() => setCur(i)} onClick={() => { buzz(6); r.run(); }}>
                      <span className="pal-ic"><Icon name={r.icon} size={18} /></span>
                      <span className="pal-txt"><span className="pal-title">{r.title}</span><span className="pal-sub">{r.sub}</span></span>
                      {i === cur && <Icon name="keyboard_return" size={17} />}
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="pal-foot"><span>↑↓ pilih</span><span>Enter buka</span><span>Esc tutup</span></div>
          </motion.div>
        </div>
      </>)}
    </AnimatePresence>, document.body);
}
