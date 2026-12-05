"use client";
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { BUILD } from "@/lib/version";
import { useApp } from "@/components/Providers";

export function Footer() {
  const router = useRouter();
  const { snack, unlockAdminUi, adminUi } = useApp();
  const taps = useRef<number[]>([]);
  const onTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter(t => now - t < 2600), now];
    if (taps.current.length >= 5) { taps.current = []; unlockAdminUi(); return; }
    if (taps.current.length === 3 && !adminUi) snack("2 ketukan lagi pada ©…");
  };
  return (
    <footer className="footer" data-build={BUILD}>
      <span className="copy" role="button" tabIndex={0} onClick={onTap}
        onKeyDown={e => { if (e.key === "Enter") onTap(); }}
        aria-label="Hak cipta — ketuk lima kali untuk mode admin"
        title="Ketuk 5× untuk mode admin">©</span>
      {" 2026 F4KUYY"}
      <span style={{ marginInline: 8 }}>·</span>
      <button type="button" onClick={() => router.push("/about")}
        style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", color: "inherit", textDecoration: "underline" }}>
        Panduan admin
      </button>
    </footer>
  );
}