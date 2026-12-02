import type { Metadata } from "next";
import Link from "next/link";
import { listCards } from "@/lib/db";
import { defaultOgImage, SITE_DESC } from "@/lib/seo";
import { TopAppBar } from "@/components/TopAppBar";
import { Icon } from "@/components/ui";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const og = await defaultOgImage(); return { title: "Tentang", description: SITE_DESC, openGraph: { title: "Tentang | F4KUYY", description: SITE_DESC, images: og ? [{ url: og, width: 1200, height: 900 }] : undefined }, twitter: { card: "summary_large_image", title: "Tentang | F4KUYY", images: og ? [og] : undefined } }; }

export default async function AboutPage() {
  const posts = await listCards(false).catch(() => []);
  const labels = [...new Set(posts.flatMap(p => p.labels))];
  const latest = posts[0] ?? null;
  const shortDate = latest ? new Date(latest.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" }) : "—";
  return (
    <>
      <TopAppBar title="Tentang" back />
      <main className="container page article">
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ position: "relative", margin: 8, height: 170, borderRadius: 20, overflow: "hidden" }}>
            <span className="cover-mesh" aria-hidden="true" />
            <div style={{ position: "relative", zIndex: 1, height: "100%", display: "grid", placeItems: "center", alignContent: "center", gap: 12 }}>
              <span className="brand-mark" aria-hidden="true" style={{ transform: "scale(1.8)" }}><i /><i /><i /><i /></span>
              <strong style={{ fontSize: 26, fontWeight: 800, color: "var(--md-on-primary-container)" }}>F4KUYY</strong>
            </div>
          </div>
          <div className="card-body" style={{ padding: "12px 20px 22px" }}>
            <h1 className="article-title" style={{ fontSize: 26 }}>Tempat catatan yang layak dibagikan.</h1>
            <p style={{ color: "var(--md-on-surface-variant)", fontSize: 15, lineHeight: 1.6 }}>Blog pribadi berisi tugas, catatan belajar, dan hal-hal kecil yang menarik untuk disimpan. Ditulis santai, dibaca cepat, dan tampilannya bisa kamu ubah sendiri.</p>
          </div>
        </div>
        <div className="stat-strip" style={{ marginTop: 18 }}>
          <div className="stat-box"><b>{posts.length}</b><span><Icon name="article" size={14} />Tulisan</span></div>
          <div className="stat-box"><b>{labels.length}</b><span><Icon name="label" size={14} />Label</span></div>
          <div className="stat-box"><b>{shortDate}</b><span><Icon name="schedule" size={14} />Terbaru</span></div>
        </div>
        <div className="section-head"><h2>Yang bisa kamu lakukan</h2></div>
        <div className="article-body" style={{ marginTop: 0 }}>
          <ul>
            <li><b>Ubah warna sesukamu.</b> Ketuk Warna atau tab Tema, pilih satu dari 14 warna dasar.</li>
            <li><b>Cari dan saring.</b> Kolom pencarian memeriksa judul, cuplikan, dan label.</li>
            <li><b>Sukai dan komentari.</b> Satu orang satu suka per tulisan. Komentar cukup pakai nama.</li>
            <li><b>Bagikan.</b> Setiap tulisan punya tautan sendiri dengan gambar pratinjau.</li>
          </ul>
        </div>
        <div className="section-head" style={{ marginTop: 26 }}><h2>Privasi</h2></div>
        <div className="article-body" style={{ marginTop: 0 }}><p>Cookie kecil hanya disimpan kalau kamu mengizinkan: warna tema, nama tampilan, dan penanda acak agar suka tidak dobel. Tidak ada pelacak, iklan, atau penjualan data.</p></div>
        <div className="share-row" style={{ marginTop: 26 }}>
          <span className="share-row-label">Mulai dari sini</span>
          <div className="share-row-pills">
            <Link href="/" prefetch className="share-pill"><Icon name="home" size={18} />Beranda</Link>
            {latest && <Link href={`/post/${latest.id}`} prefetch className="share-pill"><Icon name="auto_stories" size={18} />Tulisan terbaru</Link>}
          </div>
        </div>
      </main>
    </>
  );
}
