"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "./ui";
import { useApp } from "./Providers";
import { buzz, pop } from "@/lib/motion";

export function AdminGuide() {
  const { adminUi, adminStage, unlockAdminUi, lockAdminUi } = useApp();
  const router = useRouter();

  return (
    <section className="guide" aria-label="Panduan mode admin">
      <div className="guide-h">
        <Icon name="shield_person" size={22} />
        <b>Masuk mode admin</b>
        <span className={`guide-badge ${adminUi ? "on" : "off"}`}>
          <Icon name={adminUi ? "lock_open" : "lock"} size={12} />
          {adminUi ? "Aktif" : adminStage === "armed" ? "Tahap 2" : "Terkunci"}
        </span>
      </div>

      <ol className="steps">
        <li>
          Di <b>Beranda</b>, ketuk badge <b>CATATAN SEGAR</b> di atas judul sebanyak <b>5×</b> —
          semua dalam 4,5 detik. Titik kecil di badge menghitung progres, dan badge berubah jadi
          <b> Terbuka setengah</b> saat tahap pertama lolos.
        </li>
        <li>
          Lalu ketuk judul besar <b>“Baca yang bikin penasaran.”</b> sebanyak <b>3×</b> dalam 3,5 detik.
          Judul akan berpendar selama tahap ini terbuka. Kalau didiamkan 14 detik, gestur reset otomatis.
        </li>
        <li>
          Dua tombol muncul di bar atas: <b>pensil</b> berwarna aksen untuk membuka Studio, dan
          <b> tombol keluar gelap</b> berikon <kbd>⎋</kbd> untuk mengunci kembali.
        </li>
        <li>
          Ketuk pensil, lalu masukkan <b>password admin</b> di Studio. Gestur hanya membuka pintasan —
          password tetap wajib untuk mengubah data.
        </li>
      </ol>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        <span className="tapdemo"><Icon name="bolt" size={14} />Catatan segar × 5</span>
        <span className="tapdemo"><Icon name="title" size={14} />Judul × 3</span>
        <span className="tapdemo"><Icon name="keyboard" size={14} />Ctrl + Shift + A</span>
      </div>

      <div className="guide-acts">
        {adminUi ? (<>
          <button className="btn b-filled" onPointerDown={() => buzz(8)} onClick={() => { pop(700); router.push("/admin"); }}>
            <Icon name="edit" size={17} />Buka Studio
          </button>
          <button className="btn b-danger" onClick={lockAdminUi}>
            <Icon name="logout" size={17} />Keluar mode admin
          </button>
        </>) : (<>
          <button className="btn b-tonal" onClick={unlockAdminUi}>
            <Icon name="lock_open" size={17} />Aktifkan dari sini
          </button>
          <Link href="/" className="btn b-outlined">
            <Icon name="home" size={17} />Ke beranda untuk coba gestur
          </Link>
        </>)}
      </div>
    </section>
  );
}
