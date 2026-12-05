"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { Comment, PostCard, PostFull } from "@/lib/db";
import { formatDate, hostOf, softenHtml } from "@/lib/utils";
import { warm } from "@/lib/nav";
import { onFrame } from "@/lib/perf";
import { writeResume } from "@/lib/local";
import { attachRipple, Avatar, Icon, LabelChip, RollingNumber, useParallax } from "./ui";
import { LikeButton } from "./LikeButton";
import { BookmarkButton } from "./BookmarkButton";
import { ShareRow } from "./ShareButton";
import { Comments } from "./Comments";
import { Toc } from "./Toc";

type Props = { post: PostFull; stats: { likes: number; comments: number; liked: boolean }; comments: Comment[]; newer: PostCard | null; older: PostCard | null; views: number };

const ANCHOR = `#comments{scroll-margin-top:calc(80px + var(--safe-t))}
.article-body h2,.article-body h3,.article-body h4{scroll-margin-top:calc(80px + var(--safe-t))}`;

function clean(html: string): string {
  return String(html || "")
    .replace(/<p[^>]*>\s*(?:-{2,}|—{2,}|_{2,})\s*<\/p>/gi, "")
    .replace(/\[\[\d+(?:[^\]]*)?\]\]/g, "")
    .replace(/<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "");
}

export function PostDetail({ post, stats, comments, newer, older, views }: Props) {
  const router = useRouter();
  const parallax = useParallax<HTMLImageElement>(9);
  const counted = useRef(false);
  const [showTop, setShowTop] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reads, setReads] = useState(views);
  const emptyBody = !post.body || !post.body.replace(/<[^>]*>/g, "").trim();
  const showPhoto = post.hasCover && !failed;
  const bodyHtml = useMemo(() => softenHtml(clean(post.body || "")), [post.body]);

  const attachImg = useCallback((el: HTMLImageElement | null) => {
    parallax.current = el;
    if (el && el.complete && el.naturalWidth > 0) setReady(true);
  }, [parallax]);

  useEffect(() => {
    if (counted.current) return; counted.current = true;
    const t = setTimeout(() => {
      void fetch("/api/view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: post.id }) })
        .then(r => r.ok ? r.json() : null).then(j => { if (j && typeof j.views === "number") setReads(j.views); }).catch(() => {});
    }, 1200);
    return () => clearTimeout(t);
  }, [post.id]);

  /* simpan posisi baca untuk "Lanjutkan membaca" */
  useEffect(() => {
    let lastPct = -1, lastSave = 0;
    return onFrame(y => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      setShowTop(y > 700);
      if (Math.abs(pct - lastPct) < 0.02) return;
      lastPct = pct;
      const now = Date.now();
      if (now - lastSave < 900) return;
      lastSave = now;
      writeResume({ id: post.id, title: post.title, pct, ts: now });
    });
  }, [post.id, post.title]);

  useEffect(() => { warm(router, newer ? `/post/${newer.id}` : "/"); if (older) warm(router, `/post/${older.id}`); }, [router, newer, older]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ANCHOR }} />
      <motion.main className="container page article" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, ease: [0.22, 1, 0.36, 1] }}>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/" prefetch>Beranda</Link><Icon name="chevron_right" size={14} /><span>{post.title}</span>
        </nav>
        {post.labels.length > 0 && <div className="article-labels">{post.labels.map(l => <LabelChip key={l} label={l} onClick={() => router.push(`/?label=${encodeURIComponent(l)}`)} />)}</div>}
        <h1 className="article-title">{post.title}</h1>
        <div className="article-meta">
          <Avatar name={post.author} size={34} />
          <span className="article-author">{post.author}</span><span className="dot" />
          <span suppressHydrationWarning>{formatDate(post.createdAt)}</span><span className="dot" />
          <span>{post.readMin} mnt baca</span>
          {reads > 0 && (<><span className="dot" /><span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Icon name="visibility" size={14} /><RollingNumber value={reads} /> pembaca</span></>)}
          {post.status === "draft" && <span className="badge-draft"><Icon name="draft" size={12} />Draf</span>}
        </div>
        {post.hasCover && (
          <figure className={`article-hero${ready ? " ready" : ""}`}>
            {showPhoto ? (<>
              {post.thumb && <span className={`lqip${ready ? " gone" : ""}`} style={{ backgroundImage: `url("${post.thumb}")` }} aria-hidden="true" />}
              <img ref={attachImg} src={`/api/img/${post.id}?v=${post.ver}`} alt={post.title} decoding="async" fetchPriority="high"
                onLoad={() => setReady(true)} onError={() => { setFailed(true); setReady(true); }} />
            </>) : (
              <span className="cover-fallback"><span className="cover-mesh" aria-hidden="true" /><Icon name="broken_image" size={32} /><span className="cover-word">Foto tidak tersedia</span></span>
            )}
          </figure>
        )}
        {post.link && <a className="link article-link" href={post.link} target="_blank" rel="noopener noreferrer nofollow"><Icon name="link" size={17} />{hostOf(post.link)}<Icon name="open_in_new" size={14} /></a>}
        {emptyBody ? (
          <div className="article-empty"><Icon name="article" size={24} /><p>Artikel ini tidak memiliki isi.</p></div>
        ) : (<><Toc postId={post.id} /><div className="article-body" dangerouslySetInnerHTML={{ __html: bodyHtml }} /></>)}
        <ShareRow post={post} />
        <div className="detail-actions">
          <LikeButton postId={post.id} count={stats.likes} liked={stats.liked} />
          <BookmarkButton id={post.id} title={post.title} readMin={post.readMin} />
          <button className="btn b-text act" onPointerDown={attachRipple} aria-label="Lihat komentar"
            onClick={() => document.getElementById("comments")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            <Icon name="chat_bubble" size={20} /><RollingNumber value={stats.comments} />
          </button>
        </div>
        <nav className="post-nav" aria-label="Navigasi tulisan">
          {newer ? (
            <Link href={`/post/${newer.id}`} prefetch className="post-nav-card" onPointerDown={() => warm(router, `/post/${newer.id}`)}>
              <span className="post-nav-dir"><Icon name="arrow_back" size={14} />Lebih baru</span><span className="post-nav-title">{newer.title}</span>
            </Link>
          ) : <span className="post-nav-card ghost" />}
          {older ? (
            <Link href={`/post/${older.id}`} prefetch className="post-nav-card right" onPointerDown={() => warm(router, `/post/${older.id}`)}>
              <span className="post-nav-dir">Lebih lama<Icon name="arrow_forward" size={14} /></span><span className="post-nav-title">{older.title}</span>
            </Link>
          ) : <span className="post-nav-card ghost" />}
        </nav>
        <Comments postId={post.id} initial={comments} />
      </motion.main>
      <AnimatePresence>
        {showTop && (
          <motion.button className="fab fab-top" aria-label="Kembali ke atas" onPointerDown={attachRipple}
            onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
            initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }}
            transition={{ type: "spring", stiffness: 520, damping: 26 }}>
            <Icon name="arrow_upward" size={22} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
