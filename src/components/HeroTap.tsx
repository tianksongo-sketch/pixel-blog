"use client";
import { Icon } from "./ui";
import { useApp } from "./Providers";

export function HeroTap() {
  const { registerAdminTap } = useApp();
  return (
    <>
      <button type="button" className="hero-kicker" onClick={() => registerAdminTap("badge")} tabIndex={-1} aria-hidden="true">
        <Icon name="bolt" size={13} />Catatan segar
      </button>
      <h1 className="hero-title">
        <button type="button" className="hero-tap" onClick={() => registerAdminTap("title")} tabIndex={-1}>
          Baca yang<br /><em>bikin penasaran.</em>
        </button>
      </h1>
    </>
  );
}
