"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { reducedMotion } from "@/lib/utils";
import { anyOverlay, popSuppressed } from "@/lib/overlay";

export function PageShell({ children }: { children: ReactNode }) {
  const router = useRouter(); const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const gen = useRef(0); const leaving = useRef(false); const based = useRef(false);

  const reveal = () => { const el = ref.current; if (!el) return; el.classList.remove("px-leave", "px-enter"); el.style.opacity = ""; el.style.transform = ""; el.style.willChange = ""; leaving.current = false; };
  const enter = () => {
    const el = ref.current; if (!el) return; reveal();
    document.querySelectorAll("[data-reveal]").forEach(n => n.classList.remove("in"));
    requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>(".cell, .hero, .ticker, .sec-head, .widget, .stat-strip").forEach((n, i) => {
        n.dataset.reveal = "1"; n.style.setProperty("--d", `${Math.min(i, 8) * 45}ms`);
        requestAnimationFrame(() => n.classList.add("in"));
      });
    });
    if (reducedMotion()) return;
    void el.offsetWidth; el.style.willChange = "transform,opacity"; el.classList.add("px-enter");
    const mine = ++gen.current;
    setTimeout(() => { if (gen.current !== mine) return; el.classList.remove("px-enter"); el.style.willChange = ""; }, 560);
  };
  const commit = (href: string) => { if (location.pathname === "/") router.push(href); else router.replace(href); };
  const go = (href: string) => {
    const el = ref.current; if (leaving.current) return;
    if (!el || reducedMotion()) { commit(href); return; }
    leaving.current = true; const mine = ++gen.current;
    el.style.willChange = "transform,opacity"; el.classList.remove("px-enter"); void el.offsetWidth; el.classList.add("px-leave");
    setTimeout(() => { if (gen.current !== mine) return; commit(href); setTimeout(() => { if (gen.current === mine) reveal(); }, 1000); }, 160);
  };

  useEffect(() => {
    if (based.current) return; based.current = true;
    try { if (location.pathname !== "/") { const cur = location.href, st = history.state; history.replaceState(st, "", "/"); history.pushState(st, "", cur); } } catch {}
  }, []);
  useEffect(() => { gen.current += 1; leaving.current = false; enter(); }, [pathname]);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const onEnd = (e: AnimationEvent) => { if (e.animationName === "app-in") { el.classList.remove("px-enter"); el.style.willChange = ""; } };
    const onPop = () => { if (anyOverlay() || popSuppressed()) return; gen.current += 1; leaving.current = false; if (location.pathname !== "/") { router.replace("/"); return; } reveal(); enter(); };
    const onShow = () => { gen.current += 1; reveal(); };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anyOverlay()) return;
      const a = (e.target as HTMLElement)?.closest?.("a") as HTMLAnchorElement | null; if (!a) return;
      const raw = a.getAttribute("href"); if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      let u: URL; try { u = new URL(a.href, location.href); } catch { return; }
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname) { if (u.hash) return; e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); return; }
      e.preventDefault(); go(u.pathname + u.search + u.hash);
    };
    const onCustom = (e: Event) => { const h = (e as CustomEvent<{ href?: string }>).detail?.href; if (typeof h === "string" && h.startsWith("/")) go(h); };
    el.addEventListener("animationend", onEnd);
    addEventListener("popstate", onPop); addEventListener("pageshow", onShow);
    document.addEventListener("click", onClick, true); addEventListener("px:navigate", onCustom);
    return () => {
      el.removeEventListener("animationend", onEnd);
      removeEventListener("popstate", onPop); removeEventListener("pageshow", onShow);
      document.removeEventListener("click", onClick, true); removeEventListener("px:navigate", onCustom);
    };
  }, [router]);

  return <div ref={ref} className="px-shell">{children}</div>;
}