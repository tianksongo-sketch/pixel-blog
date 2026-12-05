import type { Metadata } from "next";
import Link from "next/link";
import { listCards } from "@/lib/db";
import { defaultOgImage, SITE_DESC } from "@/lib/seo";
import { TopAppBar } from "@/components/TopAppBar";
import { Icon } from "@/components/ui";
import { AdminGuide } from "@/components/AdminGuide";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const og = await defaultOgImage();
  return {
    title: "Tentang", description: SITE_DESC,
    openGraph: { title: "Tentang | F4KUYY", description: SITE_DESC, images: og ? [{ url: og, width: 1200, height: 900 }] : undefined },
    twitter: { card: "summary_large_image", title: "Tentang | F4KUYY", images: og ? [og] : undefined }
  };
}

export default async function AboutPage() {
  const posts = await listCards(false).catch(() => []);
  const labels = [...new Set(posts.flatMap(p => p.labels))];
  const latest = posts[0] ?? null;
  return (
    <>
      <TopAppBar title="Tentang" back />
      <main className="container page article">
        <section className="hero" style={{ paddingTop: 8 }}>
          <span className="hero-kicker"><Icon name="waving_hand" size={13} />Halo</span>
          <h1 className="hero-title">Catatan kecil,<br /><em>cerita besar.</em></h1>
          <p className="hero-sub">
            F4KUYY adalah blog pribadi berisi tugas sekolah, wawancara, dan hal-hal kecil yang ternyata
            punya cerita menarik. Ditulis santai, dibaca cepat, dan warnanya bisa kamu ubah sesuka hati.
          </p>
        </section>

        <div className="stat-strip">
          <div className="stat-box"><b>{posts.length}</b><span><Icon name="article" size={13} />Tulisan</span></div>
          <div className="stat-box"><b>{labels.length}</b><span><Icon name="label" size={13} />Label</span></div>
          <div className="stat-box"><b>{latest ? new Date(latest.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : "—"}</b><span><Icon name="schedule" size={13} />Terbaru</span></div>
        </div>

        <AdminGuide />

        <div className="sec-head"><h2>Yang bisa kamu lakukan</h2></div>
        <div className="article-body" style={{ marginTop: 0 }}>
          <ul>
            <li><b>Ganti suasana.</b> Sembilan puluh enam bidang warna tradisional Jepang — dari 山吹 Yamabuki sampai 墨 Sumi. Ketuk ikon palet di bar atas, saring per keluarga, tandai favorit dengan bintang.</li>
            <li><b>Cari dan saring.</b> Kolom pencarian memeriksa judul, cuplikan, dan label. Tekan <code>/</code> untuk langsung fokus, atau <code>Ctrl+K</code> untuk palet perintah yang juga mencari nama warna.</li>
            <li><b>Sukai dan komentari.</b> Satu orang satu suka per tulisan. Komentar cukup pakai nama, tanpa daftar akun.</li>
            <li><b>Bagikan.</b> Setiap tulisan punya tautan sendiri lengkap dengan gambar pratinjau.</li>
          </ul>
        </div>

        <div className="sec-head" style={{ marginTop: 28 }}><h2>Privasi</h2></div>
        <div className="article-body" style={{ marginTop: 0 }}>
          <p>Cookie kecil hanya disimpan kalau kamu mengizinkan: suasana warna, daftar favorit, nama tampilan, dan penanda acak agar suka tidak dobel. Tidak ada pelacak, iklan, atau penjualan data.</p>
        </div>

        <div className="share-row" style={{ marginTop: 28 }}>
          <span className="share-row-label">Mulai dari sini</span>
          <div className="share-row-pills">
            <Link href="/" prefetch className="share-pill"><Icon name="home" size={16} />Beranda</Link>
            {latest && <Link href={`/post/${latest.id}`} prefetch className="share-pill"><Icon name="auto_stories" size={16} />Tulisan terbaru</Link>}
          </div>
        </div>
      </main>
    </>
  );
}
