"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { moodOf } from "@/lib/theme";
import { attachRipple, Icon } from "./ui";
import { useApp } from "./Providers";
import { pop, buzz } from "@/lib/motion";

const NAV_CSS = `
.nav-swatch{position:absolute;right:4px;top:1px;width:10px;height:10px;border-radius:50%;
  border:2px solid var(--md-ink);pointer-events:none}
.navbar .on .nav-swatch{border-color:var(--md-bg)}
`;

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { seed } = useApp();
  const active = moodOf(seed);
  const home = pathname === "/";
  const about = pathname.startsWith("/about");

  const search = () => {
    buzz(6); pop(660);
    if (pathname !== "/") { router.push("/"); setTimeout(() => dispatchEvent(new Event("px:focus-search")), 480); }
    else dispatchEvent(new Event("px:focus-search"));
  };
  const warna = () => { buzz(8); pop(720); dispatchEvent(new Event("px:open-theme")); };

  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <style dangerouslySetInnerHTML={{ __html: NAV_CSS }} />
      <Link href="/" prefetch className={home ? "on" : ""} aria-current={home ? "page" : undefined} data-tour="nav">
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="home" size={21} fill={home} /></span>
        <span className="nav-label">Beranda</span>
      </Link>
      <button type="button" onClick={search} aria-label="Cari tulisan">
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="search" size={21} /></span>
        <span className="nav-label">Cari</span>
      </button>
      <button type="button" onClick={warna} data-tour="palette-mobile"
        aria-label={`Atlas warna — suasana aktif ${active.name}`}>
        <span className="nav-ind" onPointerDown={attachRipple}>
          <Icon name="palette" size={21} />
          <i className="nav-swatch" style={{ background: active.bg }} aria-hidden="true" />
        </span>
        <span className="nav-label">Warna</span>
      </button>
      <Link href="/about" prefetch className={about ? "on" : ""} aria-current={about ? "page" : undefined}>
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="info" size={21} fill={about} /></span>
        <span className="nav-label">Tentang</span>
      </Link>
    </nav>
  );
}
