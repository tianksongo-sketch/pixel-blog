"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { applyThemeDom, updateThemeMetas, isSeed, type Mode } from "@/lib/theme";
import { readMood, writeMood } from "@/lib/mood";
import { loadMotion, pop, chime, buzz } from "@/lib/motion";
import { delight } from "@/lib/store";
import { reducedMotion } from "@/lib/utils";
import { Btn, Dialog, Icon, Sheet } from "./ui";

export type AdminTapTarget = "badge" | "title" | "brand" | "glance";
export type AdminStage = "idle" | "armed";
export type AppState = {
  seed: string; mode: Mode; consent: string | null; name: string | null; hasVid: boolean;
  adminUi: boolean; adminStage: AdminStage; badgeTaps: number; titleTaps: number;
  setTheme: (seed: string, origin?: { x: number; y: number }) => void;
  setMode: (m: Mode) => void;
  snack: (msg: string) => void;
  allowConsent: () => Promise<boolean>;
  denyConsent: () => void;
  requireConsent: (run: () => void) => void;
  saveName: (n: string) => Promise<"ok" | "consent" | "error">;
  registerAdminTap: (t: AdminTapTarget) => void;
  unlockAdminUi: () => void;
  lockAdminUi: () => void;
};
const Ctx = createContext<AppState | null>(null);
export function useApp(): AppState { const v = useContext(Ctx); if (!v) throw new Error("useApp di luar Providers"); return v; }
type Initial = { seed: string; mode: Mode; consent: string | null; name: string | null; hasVid: boolean };
async function pj(url: string, body: unknown) { return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
const ERR = /gagal|tidak bisa|menolak|error|salah|terlalu/i;
const AK = "px:adminui";

const BADGE_N = 5, TITLE_N = 3;
const BADGE_WIN = 4500, TITLE_WIN = 3500, ARM_TTL = 14000;

export function Providers({ initial, children }: { initial: Initial; children: ReactNode }) {
  const router = useRouter();
  const [seed, setSeed] = useState(initial.seed);
  const [consent, setConsent] = useState(initial.consent);
  const [name, setName] = useState(initial.name);
  const [hasVid, setHasVid] = useState(initial.hasVid);
  const [adminUi, setAdminUi] = useState(false);
  const [stage, setStage] = useState<AdminStage>("idle");
  const [badgeTaps, setBadgeTaps] = useState(0);
  const [titleTaps, setTitleTaps] = useState(0);
  const [msg, setMsg] = useState<{ m: string; id: number } | null>(null);
  const [cSheet, setCSheet] = useState(false);
  const [cDlg, setCDlg] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const seedRef = useRef(seed); seedRef.current = seed;
  const adminRef = useRef(adminUi); adminRef.current = adminUi;
  const stageRef = useRef(stage); stageRef.current = stage;
  const bTaps = useRef<number[]>([]);
  const tTaps = useRef<number[]>([]);
  const armTimer = useRef<number | null>(null);
  const decayTimer = useRef<number | null>(null);

  const snack = useCallback((m: string) => setMsg({ m, id: Date.now() }), []);
  useEffect(() => { loadMotion(); }, []);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 3400); return () => clearTimeout(t); }, [msg]);
  useEffect(() => { try { if (localStorage.getItem(AK) === "1") setAdminUi(true); } catch {} }, []);
  useEffect(() => { if (initial.consent !== null) return; const t = setTimeout(() => setCSheet(true), 1100); return () => clearTimeout(t); }, []);
  useEffect(() => { const on = () => updateThemeMetas(seedRef.current); addEventListener("resize", on, { passive: true }); return () => removeEventListener("resize", on); }, []);
  useEffect(() => {
    const stored = readMood();
    if (!stored || !isSeed(stored) || stored === seedRef.current) return;
    applyThemeDom(stored); setSeed(stored);
  }, []);
  useEffect(() => () => { if (armTimer.current) clearTimeout(armTimer.current); if (decayTimer.current) clearTimeout(decayTimer.current); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "a") { e.preventDefault(); router.push("/admin"); }
    };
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
    const apply = () => { applyThemeDom(next); setSeed(next); writeMood(next); delight("mood"); pj("/api/theme", { seed: next, mode: "auto" }).catch(() => {}); };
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

  const resetGesture = useCallback(() => {
    bTaps.current = []; tTaps.current = [];
    setBadgeTaps(0); setTitleTaps(0); setStage("idle");
    if (armTimer.current) { clearTimeout(armTimer.current); armTimer.current = null; }
    if (decayTimer.current) { clearTimeout(decayTimer.current); decayTimer.current = null; }
  }, []);

  const unlockAdminUi = useCallback(() => {
    if (adminRef.current) { snack("Mode admin sudah aktif"); resetGesture(); return; }
    setAdminUi(true); resetGesture();
    try { localStorage.setItem(AK, "1"); } catch {}
    chime(); buzz([12, 40, 18]);
    snack("Mode admin aktif — ketuk pensil untuk masuk Studio");
  }, [snack, resetGesture]);

  /* Tahap 1: "Catatan segar" 5×. Tahap 2: judul besar 3×. */
  const registerAdminTap = useCallback((t: AdminTapTarget) => {
    if (t !== "badge" && t !== "title") return;
    if (adminRef.current) { snack("Mode admin sudah aktif"); return; }
    const now = Date.now();

    if (t === "badge") {
      if (stageRef.current === "armed") { pop(880); buzz(6); snack("Sekarang ketuk judul besarnya 3×"); return; }
      bTaps.current = [...bTaps.current.filter(x => now - x <= BADGE_WIN), now];
      const n = bTaps.current.length;
      setBadgeTaps(n);
      if (decayTimer.current) clearTimeout(decayTimer.current);
      decayTimer.current = window.setTimeout(() => { bTaps.current = []; setBadgeTaps(0); }, BADGE_WIN + 120);
      if (n >= BADGE_N) {
        bTaps.current = []; setBadgeTaps(0); setStage("armed");
        if (decayTimer.current) { clearTimeout(decayTimer.current); decayTimer.current = null; }
        pop(980); buzz([10, 26, 10]);
        snack("Terkunci setengah. Ketuk judul besarnya 3×");
        armTimer.current = window.setTimeout(() => {
          tTaps.current = []; setTitleTaps(0); setStage("idle");
          snack("Waktu habis. Ulangi dari Catatan segar 5×");
        }, ARM_TTL);
        return;
      }
      pop(480 + n * 90); buzz(6);
      snack(`${BADGE_N - n} ketukan lagi pada Catatan segar`);
      return;
    }

    if (stageRef.current !== "armed") {
      pop(300); buzz(4);
      snack("Ketuk Catatan segar 5× dulu, baru judulnya");
      return;
    }
    tTaps.current = [...tTaps.current.filter(x => now - x <= TITLE_WIN), now];
    const n = tTaps.current.length;
    setTitleTaps(n);
    if (n >= TITLE_N) {
      if (armTimer.current) { clearTimeout(armTimer.current); armTimer.current = null; }
      unlockAdminUi();
      return;
    }
    pop(640 + n * 140); buzz(8);
    snack(`${TITLE_N - n} ketukan lagi pada judul`);
  }, [snack, unlockAdminUi]);

  const lockAdminUi = useCallback(() => {
    setAdminUi(false); resetGesture();
    try { localStorage.removeItem(AK); } catch {}
    pop(360); buzz(10);
    snack("Mode admin dikunci");
  }, [snack, resetGesture]);

  const state = useMemo<AppState>(() => ({
    seed, mode: "auto", consent, name, hasVid, adminUi, adminStage: stage, badgeTaps, titleTaps,
    setTheme, setMode, snack, allowConsent, denyConsent, requireConsent, saveName,
    registerAdminTap, unlockAdminUi, lockAdminUi
  }), [seed, consent, name, hasVid, adminUi, stage, badgeTaps, titleTaps, setTheme, setMode, snack,
    allowConsent, denyConsent, requireConsent, saveName, registerAdminTap, unlockAdminUi, lockAdminUi]);

  const bad = !!msg && ERR.test(msg.m);
  return (
    <Ctx.Provider value={state}>
      <MotionConfig reducedMotion="user">
        {children}
        <AnimatePresence>
          {msg && (
            <motion.div key={msg.id} className="snackbar" role={bad ? "alert" : "status"}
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

