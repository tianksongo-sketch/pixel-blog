"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { attachRipple, Icon } from "./ui";
import { LibrarySheet } from "./LibrarySheet";
import { pop, buzz } from "@/lib/motion";
import { readLib } from "@/lib/local";

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [savedOpen, setSavedOpen] = useState(false);
  const home = pathname === "/";
  const about = pathname.startsWith("/about");
  const search = () => { buzz(6); pop(660); if (pathname !== "/") { router.push("/"); setTimeout(() => dispatchEvent(new Event("px:focus-search")), 420); } else dispatchEvent(new Event("px:focus-search")); };
  const openSaved = () => { buzz(6); pop(700); setSavedOpen(true); };
  const openPalette = () => { buzz(6); pop(620); dispatchEvent(new Event("px:open-theme")); };
  useEffect(() => { const on = () => setSavedOpen(true); addEventListener("px:open-saved", on); return () => removeEventListener("px:open-saved", on); }, []);
  return (<>
    <nav className="navbar" aria-label="Navigasi utama">
      <Link href="/" prefetch className={home ? "on" : ""} aria-current={home ? "page" : undefined} data-tour="nav"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="home" size={21} fill={home} /></span><span className="nav-label">Beranda</span></Link>
      <button type="button" onClick={search} aria-label="Cari tulisan"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="search" size={21} /></span><span className="nav-label">Cari</span></button>
      <button type="button" onClick={openPalette} data-tour="palette-mobile" aria-label="Atlas warna"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="palette" size={21} /></span><span className="nav-label">Warna</span></button>
      <button type="button" onClick={openSaved} aria-label="Tulisan tersimpan"><span className="nav-ind" onPointerDown={attachRipple}><Icon name="bookmarks" size={21} /></span><span className="nav-label">Simpan</span></button>
      <Link href="/about" prefetch className={about ? "on" : ""} aria-current={about ? "page" : undefined}><span className="nav-ind" onPointerDown={attachRipple}><Icon name="info" size={21} fill={about} /></span><span className="nav-label">Tentang</span></Link>
    </nav>
    <LibrarySheet open={savedOpen} onClose={() => setSavedOpen(false)} />
  </>);
}
