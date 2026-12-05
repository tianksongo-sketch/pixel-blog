"use client";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import { createPortal } from "react-dom";
import { useEffect, useRef, type ReactNode, type PointerEvent as RPE, type ButtonHTMLAttributes } from "react";
import { reducedMotion } from "@/lib/utils";
import { overlayEnter, overlayLeave, suppressNextPop } from "@/lib/overlay";
import { pop, buzz } from "@/lib/motion";

export const SPRING = { type: "spring" as const, stiffness: 420, damping: 28, mass: .85 };
export const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30, mass: .95 };
export const SPRING_SNAPPY = { type: "spring" as const, stiffness: 660, damping: 32, mass: .7 };

function useOverlayHistory(open: boolean, onClose: () => void) {
  const pushed = useRef(false); const at = useRef(""); const cb = useRef(onClose); cb.current = onClose;
  useEffect(() => {
    if (!open) return;
    at.current = location.pathname + location.search;
    overlayEnter();
    try { history.pushState({ ...(history.state || {}), pxOverlay: 1 }, ""); pushed.current = true; } catch {}
    const onPop = () => { if (!pushed.current) return; pushed.current = false; cb.current(); };
    addEventListener("popstate", onPop);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("popstate", onPop); document.body.style.overflow = prev; overlayLeave();
      if (pushed.current) { pushed.current = false; if (at.current === location.pathname + location.search) { suppressNextPop(); try { history.back(); } catch {} } }
    };
  }, [open]);
}

export function Icon({ name, fill = false, size = 24, className = "" }: { name: string; fill?: boolean; size?: number; className?: string; weight?: number }) {
  return <span aria-hidden="true" className={`ms${fill ? " ms-fill" : ""} ${className}`} style={{ fontSize: size }}>{name}</span>;
}

export function attachRipple(ev: RPE<HTMLElement>) {
  if (reducedMotion()) return;
  const el = ev.currentTarget; const r = el.getBoundingClientRect();
  const d = Math.ceil(Math.max(r.width, r.height) * 2 / 8) * 8;
  const s = document.createElement("span"); s.className = "ripple";
  s.style.cssText = `width:${d}px;height:${d}px;left:${ev.clientX - r.left - d / 2}px;top:${ev.clientY - r.top - d / 2}px`;
  el.appendChild(s);
  const kill = () => s.remove();
  s.addEventListener("animationend", kill, { once: true }); setTimeout(kill, 650);
}

type BP = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "filled" | "tonal" | "text" | "outlined" | "elevated" | "icon" };
export function Btn({ variant = "text", className = "", children, onPointerDown, onClick, ...rest }: BP) {
  return (
    <button className={`btn b-${variant} ${className}`}
      onPointerDown={e => { attachRipple(e); buzz(5); onPointerDown?.(e); }}
      onClick={e => { pop(560); onClick?.(e); }} {...rest}>{children}</button>
  );
}

export function Dialog({ open, onClose, title, icon, text, children, actions }: { open: boolean; onClose: () => void; title: string; icon?: string; text?: string; children?: ReactNode; actions: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useOverlayHistory(open, onClose);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k); const t = setTimeout(() => ref.current?.focus(), 80);
    return () => { document.removeEventListener("keydown", k); clearTimeout(t); };
  }, [open, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (<>
        <motion.div className="scrim" style={{ zIndex: 69 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onClick={onClose} />
        <div className="dialog-wrap">
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="dialog"
            initial={{ opacity: 0, scale: .88, y: 22, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: .94, y: 12, transition: { duration: .16 } }} transition={SPRING}>
            {icon && <div className="dialog-icon"><Icon name={icon} size={30} /></div>}
            <h2 className="dialog-title">{title}</h2>
            {text && <p className="dialog-text">{text}</p>}
            {children && <div className="dialog-body">{children}</div>}
            <div className="dialog-actions">{actions}</div>
          </motion.div>
        </div>
      </>)}
    </AnimatePresence>, document.body);
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const controls = useDragControls();
  useOverlayHistory(open, onClose);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (<>
        <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }} onClick={onClose} />
        <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={title}
          drag="y" dragListener={false} dragControls={controls} dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: .5 }} dragMomentum={false}
          onDragEnd={(_, i) => { if (i.offset.y > 100 || i.velocity.y > 550) onClose(); }}
          initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: .2, ease: [.4, 0, 1, 1] } }}
          transition={SPRING_SOFT}>
          <div className="sheet-handle" onPointerDown={e => controls.start(e)}><span /></div>
          <div className="sheet-title">{title}</div>
          <div className="sheet-body">{children}</div>
        </motion.div>
      </>)}
    </AnimatePresence>, document.body);
}

export function RollingNumber({ value }: { value: number }) {
  const digits = String(Math.max(0, value)).split("");
  return (
    <span className="roll" aria-label={String(value)}>
      {digits.map((d, i) => (
        <span className="roll-col" key={digits.length - i}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={d} className="roll-digit" initial={{ y: ".95em", opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-.95em", opacity: 0 }} transition={SPRING_SNAPPY}>{d}</motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initial = (name.trim()[0] || "?").toUpperCase();
  const n = 10, cx = 24, cy = 24, ro = 20, ri = 16.5;
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? ro : ri; const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <svg className="avatar" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <polygon points={pts.join(" ")} fill="var(--md-d2)" stroke="var(--md-d2)" strokeWidth="4" strokeLinejoin="round" />
      <text x="24" y="25.5" textAnchor="middle" dominantBaseline="middle" fill="var(--md-on-a)" fontSize="18" fontWeight="800" fontFamily="inherit">{initial}</text>
    </svg>
  );
}

export function Skel({ h = 16, w = "100%", r = 16, className = "" }: { h?: number; w?: string | number; r?: number; className?: string }) {
  return <div className={`skel ${className}`} style={{ height: h, width: w, borderRadius: r }} />;
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch${checked ? " on" : ""}`}
      onClick={() => { onChange(!checked); buzz(7); pop(checked ? 420 : 720); }}>
      <motion.span className="knob" layout transition={SPRING_SNAPPY}>{checked && <Icon name="check" size={15} />}</motion.span>
    </button>
  );
}

export function LabelChip({ label, onClick, active = false, onRemove }: { label: string; onClick?: () => void; active?: boolean; onRemove?: () => void }) {
  if (onRemove) return (
    <span className="label-chip solid">{label}
      <button type="button" className="chip-x" aria-label={`Hapus label ${label}`} onClick={onRemove}><Icon name="close" size={15} /></button>
    </span>
  );
  return (
    <button type="button" className={`label-chip${active ? " active" : ""}`} onPointerDown={attachRipple}
      onClick={() => { pop(640); onClick?.(); }} aria-pressed={active}>
      {active && <Icon name="check" size={15} />}{label}
    </button>
  );
}

export function useParallax<T extends HTMLElement>(strength = 8) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || matchMedia("(pointer:coarse)").matches) return;
    let raf = 0, vis = true;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: "120px" });
    io.observe(el);
    const upd = () => {
      raf = 0; if (!vis) return;
      const r = el.getBoundingClientRect(); const vh = innerHeight || 1;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      el.style.transform = `translate3d(0,${(p * strength).toFixed(2)}px,0) scale(1.05)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on, { passive: true });
    return () => { io.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, [strength]);
  return ref;
}