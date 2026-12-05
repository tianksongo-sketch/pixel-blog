"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "./ui";
import { useApp } from "./Providers";
import { buzz, pop } from "@/lib/motion";

export function AdminGuide() {
  const { adminUi, unlockAdminUi, lockAdminUi } = useApp();
  const router = useRouter();

  return (
    <section className="guide" aria-label="Panduan mode admin">
      <div className="guide-h">
        <Icon name="shield_person" size={22} />
        <b>Masuk mode admin</b>
        <span className={`guide-badge ${adminUi ? "on" : "off"}`}>
          <Icon name={adminUi ? "lock_open" : "lock"} size={12} />{adminUi ? "Aktif" : "Terkunci"}
        </span>
      </div>

      <ol className="steps">
        <li>
          Buka <b>Beranda</b>, lalu ketuk logo <b>⚡ F4KUYY</b> di kiri atas <b>3× cepat</b> — semua dalam
          1,6 detik. Setiap ketukan berbunyi dan menghitung sisa ketukan lewat pesan kecil di bawah layar.
        </li>
        <li>
          Setelah berhasil, dua tombol baru muncul di bar atas: <b>pensil</b> berwarna aksen untuk membuka
          Studio, dan <b>tombol keluar</b> berwarna gelap dengan ikon <kbd>⎋</kbd> untuk mengunci kembali.
        </li>
        <li>
          Ketuk <b>pensil</b> untuk masuk halaman Studio. Masukkan <b>password admin</b> di sana —
          mode admin hanya membuka pintasan, password tetap wajib untuk mengubah data.
        </li>
        <li>
          Untuk keluar, ketuk <b>tombol keluar</b> di bar atas, atau buka sheet <b>Warna</b> dan tekan
          <b> Keluar</b> pada baris Mode admin. Status tersimpan per perangkat.
        </li>
      </ol>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        <span className="tapdemo"><Icon name="bolt" size={14} />× 3</span>
        <span className="tapdemo"><Icon name="keyboard" size={14} />Ctrl + Shift + A</span>
        <span className="tapdemo"><Icon name="copyright" size={14} />× 5 di footer</span>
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