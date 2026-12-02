"use client";
import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/utils";
import { Btn, Dialog, Icon } from "./ui";

const SHORTCUTS: Array<[string, string]> = [["Ctrl / ⌘ + K", "Buka palet perintah"], ["/", "Fokus ke pencarian"], ["G lalu H", "Ke beranda"], ["G lalu A", "Ke Tentang"], ["G lalu T", "Buka tema"], ["?", "Pintasan ini"], ["Esc", "Tutup panel"]];

export function Alive() {
  const [help, setHelp] = useState(false);
  const gKey = useRef(0);
  useEffect(() => {
    if (reducedMotion()) { document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("al-in")); return; }
    const io = new IntersectionObserver(entries => { entries.forEach(e => { if (!e.isIntersecting) return; const el = e.target as HTMLElement; const sibs = Array.from(el.parentElement?.children ?? []); el.style.setProperty("--al-delay", `${Math.min(Math.max(sibs.indexOf(el), 0), 8) * 55}ms`); el.classList.add("al-in"); io.unobserve(el); }); }, { rootMargin: "0px 0px -6% 0px", threshold: .04 });
    const scan = () => { document.querySelectorAll<HTMLElement>(".feed-grid > *, .admin-list > *, .stat-strip > *, .gs > *, .gs-tile").forEach(el => { if (el.dataset.reveal) return; el.dataset.reveal = "1"; io.observe(el); }); document.querySelectorAll<HTMLElement>(".card").forEach(card => { if (card.querySelector(":scope > .al-spot")) return; const s = document.createElement("span"); s.className = "al-spot"; s.setAttribute("aria-hidden", "true"); card.appendChild(s); }); };
    scan(); let t = 0; const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(scan, 110); }); mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); clearTimeout(t); };
  }, []);
  useEffect(() => {
    if (reducedMotion() || window.matchMedia("(hover:none)").matches) return;
    let raf = 0, target: HTMLElement | null = null, px = 0, py = 0;
    const apply = () => { raf = 0; if (!target) return; const r = target.getBoundingClientRect(); const nx = (px - r.left) / r.width, ny = (py - r.top) / r.height; target.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`); target.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`); };
    const onMove = (e: PointerEvent) => { const card = (e.target as HTMLElement)?.closest?.(".card") as HTMLElement | null; target = card; if (!card) return; px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(apply); };
    window.addEventListener("pointermove", onMove, { passive: true }); return () => window.removeEventListener("pointermove", onMove);
  }, []);
  useEffect(() => {
    const typing = (el: EventTarget | null) => { const n = el as HTMLElement | null; if (!n) return false; return n.tagName === "INPUT" || n.tagName === "TEXTAREA" || n.tagName === "SELECT" || n.isContentEditable; };
    const onKey = (e: KeyboardEvent) => { if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === "?") { e.preventDefault(); setHelp(true); return; } if (e.key === "/") { e.preventDefault(); window.dispatchEvent(new Event("px:focus-search")); return; } const k = e.key.toLowerCase(); if (k === "g") { gKey.current = Date.now(); return; } if (Date.now() - gKey.current < 900) { if (k === "h") { e.preventDefault(); window.dispatchEvent(new CustomEvent("px:navigate", { detail: { href: "/" } })); gKey.current = 0; } else if (k === "a") { e.preventDefault(); window.dispatchEvent(new CustomEvent("px:navigate", { detail: { href: "/about" } })); gKey.current = 0; } else if (k === "t") { e.preventDefault(); window.dispatchEvent(new Event("px:open-theme")); gKey.current = 0; } } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <Dialog open={help} onClose={() => setHelp(false)} icon="keyboard" title="Pintasan keyboard" actions={<Btn variant="filled" onClick={() => setHelp(false)}>Mengerti</Btn>}>
      <div className="al-keys">{SHORTCUTS.map(([k, d]) => <div className="al-keyrow" key={k}><kbd className="al-pal-key">{k}</kbd><span>{d}</span></div>)}</div>
    </Dialog>
  );
}
