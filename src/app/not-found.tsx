import Link from "next/link";
import { TopAppBar } from "@/components/TopAppBar";
import { Icon } from "@/components/ui";

export default function NotFound() {
  return (<>
    <TopAppBar title="Tidak ditemukan" back />
    <main className="container page nf">
      <div className="nf-badge">404</div>
      <h1>Halaman tidak ditemukan</h1>
      <p>Tautan yang kamu buka mungkin sudah dihapus, salah ketik, atau memang tidak pernah ada.</p>
      <Link href="/" className="btn b-filled"><Icon name="home" size={18} />Kembali ke beranda</Link>
    </main>
  </>);
}