"use client";
import { Icon } from "./ui";
import { useApp } from "./Providers";

function Pips({ n, total }: { n: number; total: number }) {
  if (n <= 0) return null;
  return (
    <span className="tap-pips" aria-hidden="true">
      {Array.from({ length: total }).map((_, i) => <i key={i} className={i < n ? "on" : ""} />)}
    </span>
  );
}

export function HeroTap() {
  const { registerAdminTap, adminStage, adminUi, badgeTaps, titleTaps } = useApp();
  const armed = adminStage === "armed";

  return (
    <>
      <button type="button" className={`hero-kicker${armed ? " armed" : ""}`}
        onClick={() => registerAdminTap("badge")}
        aria-label="Catatan segar — ketuk lima kali untuk tahap pertama mode admin">
        <Icon name={armed ? "lock_open" : "bolt"} size={13} />
        {armed ? "Terbuka setengah" : "Catatan segar"}
        <Pips n={badgeTaps} total={5} />
      </button>

      <h1 className="hero-title">
        <button type="button" className={`hero-tap${armed ? " armed" : ""}`}
          onClick={() => registerAdminTap("title")}
          aria-label="Baca yang bikin penasaran — ketuk tiga kali setelah tahap pertama">
          Baca yang<br /><em>bikin penasaran.</em>
          <Pips n={titleTaps} total={3} />
        </button>
      </h1>

      {armed && !adminUi && (
        <span className="gesture-hint">
          <Icon name="touch_app" size={14} />Sekarang ketuk judul ini 3×
        </span>
      )}
    </>
  );
}
