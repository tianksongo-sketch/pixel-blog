import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import type { CSSProperties } from "react";
import "./globals.css";
import { isSeed, schemeVars, themeCss, moodOf } from "@/lib/theme";
import { siteUrl } from "@/lib/utils";
import { defaultOgImage, SITE_DESC } from "@/lib/seo";
import { Providers } from "@/components/Providers";
import { Footer } from "@/components/Footer";
import { BottomNav } from "@/components/BottomNav";
import { PageShell } from "@/components/PageShell";
import { CommandPalette } from "@/components/CommandPalette";
import { Perf } from "@/components/Perf";
import { Onboarding } from "@/components/Onboarding";
import { Mascot } from "@/components/Mascot";
import { SavedDrawer, ReaderSheet } from "@/components/ReadingDock";

export const dynamic = "force-dynamic";

/* Tanpa cookie suasana, pakai warna tetap — bukan acak — supaya muat ulang
   tidak pernah mengganti warna yang sedang dipakai pengguna. */
const FALLBACK_MOOD = "yamabuki-comp";

export async function generateMetadata(): Promise<Metadata> {
  const base = siteUrl();
  const og = await defaultOgImage();
  return {
    metadataBase: new URL(base),
    title: { default: "F4KUYY", template: "%s | F4KUYY" },
    description: SITE_DESC,
    icons: { icon: "/favicon.svg" },
    alternates: { canonical: `${base}/`, types: { "application/rss+xml": `${base}/feed.xml` } },
    openGraph: { siteName: "F4KUYY", locale: "id_ID", type: "website", url: `${base}/`, title: "F4KUYY", description: SITE_DESC, images: og ? [{ url: og, width: 1200, height: 900, alt: "F4KUYY" }] : undefined },
    twitter: { card: "summary_large_image", title: "F4KUYY", description: SITE_DESC, images: og ? [og] : undefined },
    robots: { index: true, follow: true }
  };
}

export async function generateViewport(): Promise<Viewport> {
  const c = await cookies();
  const raw = c.get("px_theme")?.value;
  const m = moodOf(isSeed(raw) ? raw : FALLBACK_MOOD);
  return { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: m.bg, colorScheme: m.dark ? "dark" : "light" };
}

const ICONS = `(function(){var d=document;function on(){d.documentElement.classList.add('icons-on')}
if(d.fonts&&d.fonts.ready&&typeof d.fonts.ready.then==='function'){d.fonts.ready.then(on)}setTimeout(on,1400);})();`;

/* Cookie suasana disegarkan dari localStorage sebelum render pertama,
   sehingga muat ulang berikutnya sudah dirender dengan warna yang sama. */
const MOOD_SYNC = `(function(){try{
var v=localStorage.getItem('px:mood');if(!v)return;
if(!/(?:^|;\\s*)px_theme=/.test(document.cookie)){
document.cookie='px_theme='+encodeURIComponent(v.toLowerCase())+';path=/;max-age=31536000;SameSite=Lax';}
}catch(e){}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await cookies();
  const raw = c.get("px_theme")?.value;
  const seed = isSeed(raw) ? raw.toLowerCase() : FALLBACK_MOOD;
  const consent = c.get("px_consent")?.value ?? null;
  const name = c.get("px_name")?.value ?? null;
  const hasVid = !!c.get("px_vid")?.value;
  const m = moodOf(seed);
  const style = Object.fromEntries(Object.entries(schemeVars(seed).light).map(([k, v]) => [`--md-${k}`, v])) as CSSProperties;
  const base = siteUrl();
  const ld = { "@context": "https://schema.org", "@type": "WebSite", name: "F4KUYY", url: base, inLanguage: "id-ID", potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${base}/?q={search_term_string}` }, "query-input": "required name=search_term_string" } };

  return (
    <html lang="id" data-mood={m.cid} data-harmony={m.hk} data-tone={m.dark ? "dark" : "light"} data-motion="full" data-scrolling="0" style={style}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block" rel="stylesheet" />
        <link rel="alternate" type="application/rss+xml" title="F4KUYY" href="/feed.xml" />
        <style id="px-theme" dangerouslySetInnerHTML={{ __html: themeCss(seed) }} />
        <script dangerouslySetInnerHTML={{ __html: MOOD_SYNC }} />
        <script dangerouslySetInnerHTML={{ __html: ICONS }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>
        <Providers initial={{ seed, mode: "auto", consent, name, hasVid }}>
          <Perf />
          <PageShell>{children}</PageShell>
          <Footer />
          <BottomNav />
          <CommandPalette />
          <SavedDrawer />
          <ReaderSheet />
          <Mascot />
          <Onboarding />
        </Providers>
      </body>
    </html>
  );
}
