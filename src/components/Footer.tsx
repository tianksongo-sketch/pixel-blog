"use client";
import { useRouter } from "next/navigation";
import { BUILD } from "@/lib/version";

export function Footer() {
  const router = useRouter();
  return (
    <footer className="footer" data-build={BUILD}>
      <span aria-hidden="true">©</span>{" 2026 F4KUYY"}
      <span style={{ marginInline: 8 }}>·</span>
      <button type="button" onClick={() => router.push("/about")}
        style={{ background: "none", border: 0, padding: 0, cursor: "pointer", font: "inherit", color: "inherit", textDecoration: "underline" }}>
        Panduan admin
      </button>
    </footer>
  );
}
