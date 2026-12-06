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
  const goSearch = () => { buzz(6); pop(660); if (pathname !== "/") { router.push("/"); setTimeout(() => window.dispatchEvent(new Event("px:focus-search")), 480); } else window.dispatchEvent(new Event("px:focus-search")); };
  const event = (name: string, freq: number) => { buzz(6); pop(freq); window.dispatchEvent(new Event(name)); };
  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <Link href="/" prefetch className={home ? "on" : ""} aria-current={home ? "page" : undefined}><span className="nav-ind" onPointerDown={attachRipple}><Icon name="home" size={21} fill={home} /></span><span className="nav-label">Beranda</span></Link>
      <button type="button" onClick={goSearch} aria-label="Cari tulisan"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="search" size={21} /></span><span className="nav-label">Cari</span></button>
      <button type="button" onClick={() => event("px:open-theme", 700)} aria-label="Ganti suasana warna"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="palette" size={21} /></span><span className="nav-label">Warna</span></button>
      <button type="button" onClick={() => event("px:open-saved", 700)} aria-label="Tulisan tersimpan"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="bookmarks" size={21} /></span><span className="nav-label">Simpan</span></button>
      <button type="button" onClick={() => event("px:open-reader", 640)} aria-label="Kenyamanan membaca"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="text_fields" size={21} /></span><span className="nav-label">Baca</span></button>
      <Link href="/about" prefetch className={about ? "on" : ""} aria-current={about ? "page" : undefined}><span className="nav-ind" onPointerDown={attachRipple}><Icon name="info" size={21} fill={about} /></span><span className="nav-label">Tentang</span></Link>
    </nav>
  );
}
