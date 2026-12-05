"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { applyThemeDom, updateThemeMetas, type Mode } from "@/lib/theme";
import { loadMotion, pop } from "@/lib/motion";
import { reducedMotion } from "@/lib/utils";
import { Btn, Dialog, Icon, Sheet } from "./ui";

export type AdminTapTarget = "brand" | "glance";
export type AppState = {
  seed: string; mode: Mode; consent: string | null; name: string | null; hasVid: boolean; adminUi: boolean;
  setTheme: (seed: string, origin?: { x: number; y: number }) => void;
  setMode: (m: Mode) => void;
  snack: (msg: string) => void;
  allowConsent: () => Promise<boolean>;
  denyConsent: () => void;
  requireConsent: (run: () => void) => void;
  saveName: (n: string) => Promise<"ok" | "consent" | "error">;
  registerAdminTap: (t: AdminTapTarget) => void;
  lockAdminUi: () => void;
};
const Ctx = createContext<AppState | null>(null);
export function useApp(): AppState { const v = useContext(Ctx); if (!v) throw new Error("useApp di luar Providers"); return v; }
type Initial = { seed: string; mode: Mode; consent: string | null; name: string | null; hasVid: boolean };
async function pj(url: string, body: unknown) { return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
const ERR = /gagal|tidak bisa|menolak|error|salah|terlalu/i;
const AK = "px:adminui";

export function Providers({ initial, children }: { initial: Initial; children: ReactNode }) {
  const router = useRouter();
  const [seed, setSeed] = useState(initial.seed);
  const [consent, setConsent] = useState(initial.consent);
  const [name, setName] = useState(initial.name);
  const [hasVid, setHasVid] = useState(initial.hasVid);
  const [adminUi, setAdminUi] = useState(false);
  const [msg, setMsg] = useState<{ m: string; id: number } | null>(null);
  const [cSheet, setCSheet] = useState(false);
  const [cDlg, setCDlg] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const seedRef = useRef(seed); seedRef.current = seed;
  const adminRef = useRef(adminUi); adminRef.current = adminUi;

  const snack = useCallback((m: string) => setMsg({ m, id: Date.now() }), []);
  useEffect(() => { loadMotion(); }, []);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 3200); return () => clearTimeout(t); }, [msg]);
  useEffect(() => { try { if (localStorage.getItem(AK) === "1") setAdminUi(true); } catch {} }, []);
  useEffect(() => { if (initial.consent !== null) return; const t = setTimeout(() => setCSheet(true), 1100); return () => clearTimeout(t); }, []);
  useEffect(() => { const on = () => updateThemeMetas(seedRef.current); addEventListener("resize", on, { passive: true }); return () => removeEventListener("resize", on); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") { e.preventDefault(); router.push("/admin"); } };
    addEventListener("keydown", onKey); return () => removeEventListener("keydown", onKey);
  }, [router]);

  const allowConsent = useCallback(async () => {
    try { const r = await pj("/api/consent", { allow: true, seed: seedRef.current }); if (!r.ok) throw new Error(); setConsent("1"); setHasVid(true); return true; }
    catch { snack("Gagal menyimpan preferensi"); return false; }
  }, [snack]);
  const denyConsent = useCallback(() => { setConsent("0"); pj("/api/consent", { allow: false }).catch(() => {}); }, []);
  const requireConsent = useCallback((run: () => void) => { if (hasVid) { run(); return; } pending.current = run; setCDlg(true); }, [hasVid]);
  const saveName = useCallback(async (n: string): Promise<"ok" | "consent" | "error"> => {
    try { const r = await pj("/api/name", { name: n }); if (r.status === 403) return "consent"; if (!r.ok) return "error"; setName(n); return "ok"; } catch { return "error"; }
  }, []);
  const setMode = useCallback((_m: Mode) => {}, []);
  const setTheme = useCallback((next: string, origin?: { x: number; y: number }) => {
    const apply = () => { applyThemeDom(next); setSeed(next); pj("/api/theme", { seed: next, mode: "auto" }).catch(() => {}); };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    if (!reducedMotion() && doc.startViewTransition) {
      const x = origin?.x ?? innerWidth - 60, y = origin?.y ?? 40;
      const root = document.documentElement;
      const vt = doc.startViewTransition(apply);
      vt.ready.then(() => {
        const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 620, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" } as KeyframeAnimationOptions);
      }).catch(() => {});
    } else apply();
    pop(760);
  }, []);
  const registerAdminTap = useCallback((_t: AdminTapTarget) => {}, []);
  const lockAdminUi = useCallback(() => { setAdminUi(false); try { localStorage.removeItem(AK); } catch {} snack("Mode admin dikunci"); }, [snack]);

  const state = useMemo<AppState>(() => ({
    seed, mode: "auto", consent, name, hasVid, adminUi, setTheme, setMode, snack,
    allowConsent, denyConsent, requireConsent, saveName, registerAdminTap, lockAdminUi
  }), [seed, consent, name, hasVid, adminUi, setTheme, setMode, snack, allowConsent, denyConsent, requireConsent, saveName, registerAdminTap, lockAdminUi]);

  const bad = !!msg && ERR.test(msg.m);
  return (
    <Ctx.Provider value={state}>
      <MotionConfig reducedMotion="user">
        {children}
        <AnimatePresence>
          {msg && (
            <motion.div key={msg.id} className="snackbar" role={bad ? "alert" : "status"}
              style={bad ? { boxShadow: "5px 5px 0 #FF4D5E" } : undefined}
              initial={{ opacity: 0, y: 26, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: .96 }} transition={{ type: "spring", stiffness: 520, damping: 30 }}>
              <Icon name={bad ? "error" : "check_circle"} size={19} />{msg.m}
            </motion.div>
          )}
        </AnimatePresence>
        <Sheet open={cSheet} onClose={() => { denyConsent(); setCSheet(false); }} title="Cookie dulu, ya?">
          <p style={{ color: "var(--md-ink2)", fontSize: 14.5 }}>Izinkan cookie untuk menyimpan suasana warna, nama, dan suka kamu?</p>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 9, marginTop: 20 }}>
            <Btn variant="text" onClick={() => { denyConsent(); setCSheet(false); }}>Tolak</Btn>
            <Btn variant="filled" onClick={async () => { const ok = await allowConsent(); setCSheet(false); if (ok) snack("Siap! Pilihanmu akan diingat"); }}>Izinkan</Btn>
          </div>
        </Sheet>
        <Dialog open={cDlg} onClose={() => { setCDlg(false); pending.current = null; }} icon="cookie" title="Butuh izin cookie"
          text="Untuk suka dan komentar, kami perlu cookie kecil supaya satu orang satu suka dan namamu diingat. Boleh?"
          actions={<>
            <Btn variant="text" onClick={() => { setCDlg(false); pending.current = null; }}>Nanti saja</Btn>
            <Btn variant="filled" onClick={async () => { const ok = await allowConsent(); setCDlg(false); if (ok) { snack("Cookie diizinkan"); const r = pending.current; pending.current = null; r?.(); } }}>Izinkan</Btn>
          </>} />
      </MotionConfig>
    </Ctx.Provider>
  );
}