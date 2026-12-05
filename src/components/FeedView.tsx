"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PostWithStats } from "@/lib/db";
import { attachRipple, Icon, LabelChip } from "./ui";
import { PostCard } from "./PostCard";
import { pop, buzz } from "@/lib/motion";

export function FeedView({ posts, initialLabel }: { posts: PostWithStats[]; initialLabel?: string }) {
  const [q, setQ] = useState("");
  const [label, setLabel] = useState<string | null>(initialLabel ?? null);
  const [sort, setSort] = useState<"new" | "top">("new");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focus = () => {
      inputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => inputRef.current?.focus(), 300);
    };
    addEventListener("px:focus-search", focus);
    return () => removeEventListener("px:focus-search", focus);
  }, []);

  const labels = useMemo(() => {
    const c = new Map<string, number>();
    posts.forEach(p => p.labels.forEach(l => c.set(l, (c.get(l) ?? 0) + 1)));
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([l]) => l);
  }, [posts]);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = posts.filter(p => {
      if (label && !p.labels.some(l => l.toLowerCase() === label.toLowerCase())) return false;
      if (!n) return true;
      return (p.title + " " + p.excerpt + " " + p.labels.join(" ")).toLowerCase().includes(n);
    });
    return [...out].sort((a, b) => sort === "top" ? b.likes - a.likes || b.createdAt - a.createdAt : b.createdAt - a.createdAt);
  }, [posts, q, label, sort]);

  const filtered = !!q.trim() || !!label;

  return (
    <>
      <div className="tools">
        <div className="search" data-tour="search">
          <Icon name="search" size={20} />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Cari tulisan…" aria-label="Cari tulisan" />
          {q && <button className="btn b-icon" style={{ width: 34, height: 34, minHeight: 34, boxShadow: "none", borderWidth: 0 }} onPointerDown={attachRipple} onClick={() => setQ("")} aria-label="Bersihkan"><Icon name="close" size={17} /></button>}
        </div>
        <div className="seg" role="group" aria-label="Urutkan">
          <button className={sort === "new" ? "on" : ""} onPointerDown={attachRipple} onClick={() => { setSort("new"); pop(600); buzz(5); }} aria-pressed={sort === "new"}>
            <Icon name={sort === "new" ? "check" : "schedule"} size={15} />Baru
          </button>
          <button className={sort === "top" ? "on" : ""} onPointerDown={attachRipple} onClick={() => { setSort("top"); pop(700); buzz(5); }} aria-pressed={sort === "top"}>
            <Icon name={sort === "top" ? "check" : "favorite"} size={15} />Populer
          </button>
        </div>
      </div>

      {labels.length > 0 && (
        <div className="chips">
          <LabelChip label="Semua" active={!label} onClick={() => setLabel(null)} />
          {labels.map(l => <LabelChip key={l} label={l} active={label?.toLowerCase() === l.toLowerCase()} onClick={() => setLabel(label?.toLowerCase() === l.toLowerCase() ? null : l)} />)}
        </div>
      )}

      <div className="sec-head">
        <h2>{filtered ? "Hasil" : sort === "top" ? "Paling disukai" : "Tulisan terbaru"}</h2>
        <span className="count">{shown.length}</span>
      </div>

      {shown.length === 0 ? (
        <div className="empty">
          <Icon name={posts.length ? "search_off" : "edit_note"} size={52} />
          <p style={{ marginTop: 14, fontWeight: 700 }}>{posts.length ? "Tidak ada yang cocok. Coba kata lain." : "Belum ada tulisan."}</p>
          {posts.length > 0 && filtered && (
            <button className="btn b-tonal" style={{ marginTop: 18 }} onPointerDown={attachRipple} onClick={() => { setQ(""); setLabel(null); }}>
              <Icon name="filter_alt_off" size={17} />Hapus saringan
            </button>
          )}
        </div>
      ) : (
        <div className="grid">
          {shown.map((p, i) => (
            <div key={p.id} className="cell" data-tour={i === 0 ? "card" : undefined}>
              <PostCard post={p} index={i} onLabel={l => setLabel(l)} first={i === 0} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
