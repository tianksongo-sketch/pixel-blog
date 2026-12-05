"use client";
import { useEffect } from "react";

/* AdminApp menyuntikkan gaya lamanya sendiri. Lapisan ini ditempel di akhir
   <head> dan disegarkan bila <head> berubah, hanya untuk rute admin. */
const ID = "px-canvas-fix";
const RULES = `
html,body{background:var(--md-bg)!important;color:var(--md-ink)!important}
.admin-shell,.admin-wrap,.admin-root,.admin-page,.admin-bg,.admin-main,.dashboard,.dash,.studio,.studio-shell{background:transparent!important;color:var(--md-ink)!important}
.card,.admin-item,.alp-row,.stat-box,.alp-meter,.widget,.storage-chip,.cover-row,.editor-card,.rt-meta,.editor-toolbar,.alp-preview,.alp-search,.alp-sel,.search,.search-pill,.sort-toggle,.seg,.cm-input,.cm-bubble,.input,.photo-pick,.post-nav-card,.share-pill,.chip,.label-chip,.pal,.dialog,.sheet{background:var(--md-s3)!important;color:var(--md-ink)!important;border-color:var(--md-ink)!important}
.editor-card,.rt-editor,.input,.alp-preview,.ap-vp{background:var(--md-s2)!important}
.admin-title,.alp-row-title,.stat-box b,.alp-meter b,.card-title,.cm-name,.article-author,.post-nav-title,.pal-title,.alp-preview-title,.dialog-title,.sheet-title,.sec-head h2,.admin-top h2,.alp-head h2,.tb-name,.tb-title,.hero-title,.article-title,.nf h1,.set-copy strong,.publish-copy strong,.cover-row-info strong,.stat-pill b,.alp-toprow span{color:var(--md-ink)!important}
.admin-sub,.alp-row-sub,.stat-box span,.alp-meter span,.card-meta,.card-excerpt,.cm-text,.cm-time,.cm-count,.field-label,.field-count,.article-meta,.crumbs,.pal-sub,.pal-group,.pal-foot,.alp-preview-host,.alp-preview-desc,.alp-toprow b,.storage-chip,.cover-row-info,.publish-copy span,.set-copy span,.hero-sub,.notif-b p,.notif-t,.footer,.post-nav-dir,.share-row-label,.ticker-item,.empty,.nf p{color:var(--md-ink2)!important}
.b-filled,.cm-send,.share-ic,.notif-ic,.thumb-fallback,.alp-toprow em,.badge-pub,.nf-badge,.hero-kicker{background:var(--md-d1)!important;color:var(--md-on-a)!important}
.b-tonal,.banner,.label-chip.active,.label-chip.solid{background:var(--md-d2)!important;color:var(--md-on-a)!important}
.sec-head .count{background:var(--md-d3)!important;color:var(--md-on-a)!important}
.switch.on{background:var(--md-d4)!important}
.seg .on,.sort-toggle .on,.pal-row.on,.navbar .on .nav-ind,.tool-btn.on,.tool-btn.soft-on,.alp-view.on,.tb-btn.on,.tb-btn.tb-exit,.snackbar,.undo-bar,.alp-undo,.alp-bulk{background:var(--md-ink)!important;color:var(--md-bg)!important}
.undo-bar .btn,.alp-undo .btn,.alp-bulk .btn{color:var(--md-bg)!important;border-color:var(--md-bg)!important}
.b-danger,.field-err{background:var(--md-bad)!important;color:var(--md-on-a)!important}
.tb-btn{background:var(--md-s3)!important;border:2px solid var(--md-ink)!important;color:var(--md-ink)!important}
.tb-mark{background:var(--md-ink)!important;color:var(--md-bg)!important}
.stat-strip,.alp-meters{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:11px!important}
@media(min-width:760px){.stat-strip,.alp-meters{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
`;

function ensure() {
  let el = document.getElementById(ID) as HTMLStyleElement | null;
  if (!el) { el = document.createElement("style"); el.id = ID; el.textContent = RULES; }
  if (document.head.lastElementChild !== el) document.head.appendChild(el);
}

export function AdminFix() {
  useEffect(() => {
    ensure();
    const t = setTimeout(ensure, 240);
    const mo = new MutationObserver(ensure);
    mo.observe(document.head, { childList: true });
    return () => { mo.disconnect(); clearTimeout(t); document.getElementById(ID)?.remove(); };
  }, []);
  return null;
}
