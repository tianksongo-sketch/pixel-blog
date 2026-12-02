import Link from "next/link";
import { Icon } from "@/components/ui";
export default function NotFound() {
  return (<main className="container page nf"><div className="nf-badge">404</div><h1>Halaman tidak ditemukan</h1><p>Tautan yang kamu buka mungkin sudah dihapus atau salah ketik.</p><Link href="/" className="btn b-filled"><Icon name="home" size={18} />Kembali ke beranda</Link></main>);
}
