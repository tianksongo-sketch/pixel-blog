"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { attachRipple, Icon } from "./ui";
import { pop, buzz } from "@/lib/motion";

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const home = pathname === "/";
  const about = pathname.startsWith("/about");
  const search = () => {
    buzz(6); pop(660);
    if (pathname !== "/") { router.push("/"); setTimeout(() => window.dispatchEvent(new Event("px:focus-search")), 480); }
    else window.dispatchEvent(new Event("px:focus-search"));
  };
  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <Link href="/" prefetch className={home ? "on" : ""} aria-current={home ? "page" : undefined}>
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="home" size={21} fill={home} /></span>
        <span className="nav-label">Beranda</span>
      </Link>
      <button type="button" onClick={search} aria-label="Cari tulisan">
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="search" size={21} /></span>
        <span className="nav-label">Cari</span>
      </button>
      <button type="button" onClick={() => { window.dispatchEvent(new Event("px:open-theme")); pop(700); buzz(6); }} aria-label="Ganti suasana warna">
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="palette" size={21} /></span>
        <span className="nav-label">Warna</span>
      </button>
      <Link href="/about" prefetch className={about ? "on" : ""} aria-current={about ? "page" : undefined}>
        <span className="nav-ind" onPointerDown={attachRipple}><Icon name="info" size={21} fill={about} /></span>
        <span className="nav-label">Tentang</span>
      </Link>
    </nav>
  );
}