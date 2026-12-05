"use client";
import { useEffect } from "react";

/* AdminApp menyuntikkan <style> sendiri saat mount. Karena urutan sisipan
   tidak bisa dijamin, lapisan override disuntik ulang ke akhir <head>
   setelah mount dan setiap kali <head> berubah. Non-destruktif: tidak
   menghapus style apa pun, hanya menang cascade. */
const FIX_ID = "px-canvas-fix";

const RULES = `
html,body{background:var(--md-bg)!important;color:var(--md-ink)!important}
.admin-shell,.admin-wrap,.admin-root,.admin-page,.admin-bg,.admin-main,
.dashboard,.dash,.studio,.studio-shell,.studio-wrap,.page-admin{background:transparent!important;color:var(--md-ink)!important}
.card,.admin-item,.alp-row,.stat-box,.alp-meter,.widget,.storage-chip,.cover-row,
.editor-card,.rt-meta,.editor-toolbar,.alp-preview,.alp-search,.alp-sel,.search-pill,
.sort-toggle,.seg,.cm-input,.cm-bubble,.input,.photo-pick,.post-nav-card,.share-pill,
.chip,.label-chip,.pal,.dialog,.sheet,.guide{background:var(--md-s3)!important;color:var(--md-ink)!important;border-color:var(--md-ink)!important}
.editor-card,.rt-editor,.input,.alp-preview{background:var(--md-s2)!important}
.admin-title,.alp-row-title,.stat-box b,.alp-meter b,.card-title,.cm-name,.article-author,
.post-nav-title,.pal-title,.alp-preview-title,.dialog-title,.sheet-title,.sec-head h2,
.admin-top h2,.alp-head h2,.guide-h b,.tb-name,.tb-title,.hero h1,.article-title,.nf h1,
.mood-card b,.set-copy strong,.publish-copy strong,.cover-row-info strong,.stat-pill b,
.alp-toprow span{color:var(--md-ink)!important}
.admin-sub,.alp-row-sub,.stat-box span,.alp-meter span,.card-meta,.card-excerpt,.cm-text,
.cm-time,.cm-count,.field-label,.field-count,.article-meta,.crumbs,.pal-sub,.pal-group,
.pal-foot,.alp-preview-host,.alp-preview-desc,.alp-toprow b,.storage-chip,.cover-row-info,
.publish-copy span,.set-copy span,.hero-sub,.notif-b p,.notif-t,.footer,.post-nav-dir,
.share-row-label,.ticker-item,.empty,.nf p{color:var(--md-ink2)!important}
.b-filled,.cm-send,.share-ic,.notif-ic,.thumb-fallback,.alp-toprow em,.hero-kicker,
.badge-pub,.nf-badge{background:var(--md-d1)!important;color:var(--md-on-a)!important}
.b-tonal,.banner,.label-chip.active,.label-chip.solid{background:var(--md-d2)!important;color:var(--md-on-a)!important}
.sec-head .count{background:var(--md-d3)!important;color:var(--md-on-a)!important}
.switch.on{background:var(--md-d4)!important}
.seg .on,.sort-toggle .on,.pal-row.on,.navbar .on .nav-ind,.tool-btn.on,.tool-btn.soft-on,
.alp-view.on,.steps li::before,.tb-btn.tb-exit,.snackbar,.undo-bar,.alp-undo,.alp-bulk{
  background:var(--md-ink)!important;color:var(--md-bg)!important}
.undo-bar .btn,.alp-undo .btn,.alp-bulk .btn{color:var(--md-bg)!important;border-color:var(--md-bg)!important}
.b-danger,.field-err{background:var(--md-bad)!important;color:#fff!important}
.alp-search,.search-pill,.admin-search{flex:1 1 240px!important;display:flex!important;align-items:center!important;
  gap:10px!important;height:50px!important;min-height:50px!important;border-radius:999px!important;
  border:2px solid var(--md-ink)!important;padding:0 10px 0 17px!important;box-shadow:3px 3px 0 var(--md-pop)!important}
.alp-search input,.search-pill input,.admin-search input,.admin-top input[type="text"],
.admin-top input[type="search"]{flex:1!important;min-width:0!important;width:100%!important;height:100%!important;
  border:0!important;background:none!important;outline:none!important;box-shadow:none!important;
  font:inherit!important;font-size:15px!important;font-weight:700!important;color:var(--md-ink)!important;padding:0!important}
.sort-toggle,.admin-sort,.seg{display:flex!important;gap:4px!important;padding:4px!important;flex:none!important;
  border-radius:999px!important;border:2px solid var(--md-ink)!important;box-shadow:3px 3px 0 var(--md-pop)!important;height:auto!important}
.sort-toggle button,.admin-sort button,.seg button{display:inline-flex!important;align-items:center!important;gap:6px!important;
  height:36px!important;padding:0 14px!important;border:0!important;border-radius:999px!important;background:none!important;
  cursor:pointer!important;font-family:var(--font-mono)!important;font-size:10.5px!important;font-weight:700!important;
  letter-spacing:.06em!important;text-transform:uppercase!important;color:var(--md-ink2)!important;box-shadow:none!important}
.stat-strip,.alp-meters{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:11px!important}
@media(min-width:760px){.stat-strip,.alp-meters{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
.stat-box,.alp-meter{border:2px solid var(--md-ink)!important;border-radius:18px!important;box-shadow:3px 3px 0 var(--md-pop)!important;padding:14px 16px!important}
.admin-row .btn.b-icon,.alp-row .btn.b-icon{background:var(--md-s2)!important;border:2px solid var(--md-ink)!important;
  box-shadow:3px 3px 0 var(--md-pop)!important;color:var(--md-ink)!important}
.admin-row .btn.b-danger,.alp-row .btn.b-danger{background:var(--md-bad)!important;color:#fff!important}
.fab{background:var(--md-s3)!important;color:var(--md-ink)!important;border:2px solid var(--md-ink)!important}
.fab-admin{background:var(--md-d2)!important;color:var(--md-on-a)!important}
.topbar{background:color-mix(in srgb,var(--md-bg) 90%,transparent)!important;border-bottom:3px solid var(--md-ink)!important}
.tb-btn{background:var(--md-s3)!important;border:2px solid var(--md-ink)!important;color:var(--md-ink)!important}
.tb-mark{background:var(--md-ink)!important;color:var(--md-bg)!important;box-shadow:3px 3px 0 var(--md-d1)!important}
.tb-mark.armed{background:var(--md-d1)!important;color:var(--md-on-a)!important}
.moods{background:var(--md-s3)!important;border:2px solid var(--md-ink)!important}
`;

function ensureLast() {
  let el = document.getElementById(FIX_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = FIX_ID;
    el.textContent = RULES;
  }
  if (document.head.lastElementChild !== el) document.head.appendChild(el);
}

export function AdminFix() {
  useEffect(() => {
    ensureLast();
    const t1 = window.setTimeout(ensureLast, 60);
    const t2 = window.setTimeout(ensureLast, 320);
    const mo = new MutationObserver(() => ensureLast());
    mo.observe(document.head, { childList: true });
    return () => { mo.disconnect(); clearTimeout(t1); clearTimeout(t2); };
  }, []);
  return null;
}
