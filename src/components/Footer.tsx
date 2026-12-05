"use client";
import { BUILD } from "@/lib/version";

export function Footer() {
  return (
    <footer className="footer" data-build={BUILD}>
      <span aria-hidden="true">©</span>{" 2026 F4KUYY"}
    </footer>
  );
}
