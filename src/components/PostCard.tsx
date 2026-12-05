"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { PostWithStats } from "@/lib/db";
import { formatDate, hostOf } from "@/lib/utils";
import { warm } from "@/lib/nav";
import { attachRipple, Icon, RollingNumber } from "./ui";
import { LikeButton } from "./LikeButton";
import { ShareButton } from "./ShareButton";

export function PostCard({ post, index, onLabel }: { post: PostWithStats; index: number; onLabel?: (l: string) => void }) {
  const router = useRouter();
  const ref = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const href = `/post/${post.id}`;
  const showPhoto = post.hasCover && !failed;

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(pointer:coarse)").matches) return;
    let raf = 0;
    const on = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0; const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      });
    };
    el.addEventListener("pointermove", on, { passive: true });
    return () => { el.removeEventListener("pointermove", on); if (raf) cancelAnimationFrame(raf); };
  }, []);

  return (
    <article className="card" ref={ref} onPointerEnter={() => warm(router, href)}>
      <Link href={href} prefetch className={`card-media${ready || !showPhoto ? " ready" : ""}`} aria-label={post.title}
        onPointerDown={() => warm(router, href)}>
        {showPhoto ? (<>
          {post.thumb && <span className={`lqip${ready ? " gone" : ""}`} style={{ backgroundImage: `url("${post.thumb}")` }} aria-hidden="true" />}
          <img src={`/api/img/${post.id}?v=${post.ver}`} alt={post.title} loading={index < 3 ? "eager" : "lazy"} decoding="async"
            onLoad={() => setReady(true)} onError={() => { setFailed(true); setReady(true); }} />
        </>) : (
          <span className="cover-fallback">
            <span className="cover-mesh" aria-hidden="true" />
            <Icon name={failed ? "broken_image" : "article"} size={30} />
            <span className="cover-word">{post.labels[0] ?? post.title.split(" ")[0]}</span>
          </span>
        )}
      </Link>
      <div className="card-body">
        {post.labels.length > 0 && (
          <div className="card-labels">
            {post.labels.slice(0, 3).map(l => (
              <button key={l} className="label-chip small" onPointerDown={attachRipple} onClick={() => onLabel?.(l)}>{l}</button>
            ))}
          </div>
        )}
        <h2 className="card-title"><Link href={href} prefetch onPointerDown={() => warm(router, href)}>{post.title}</Link></h2>
        {post.excerpt && <p className="card-excerpt">{post.excerpt}</p>}
        <div className="card-meta">
          <span suppressHydrationWarning>{formatDate(post.createdAt)}</span>
          <span className="dot" /><span>{post.readMin} mnt</span>
          {post.link && (<><span className="dot" />
            <a className="link card-link" href={post.link} target="_blank" rel="noopener noreferrer nofollow" onClick={e => e.stopPropagation()}>
              <Icon name="link" size={13} />{hostOf(post.link)}
            </a></>)}
        </div>
        <div className="card-actions">
          <LikeButton postId={post.id} count={post.likes} liked={post.liked} />
          <Link href={`${href}#comments`} prefetch className="btn b-text act" onPointerDown={attachRipple} aria-label={`${post.comments} komentar`}>
            <Icon name="chat_bubble" size={20} /><RollingNumber value={post.comments} />
          </Link>
          <span className="act-spacer" />
          <ShareButton post={post} />
        </div>
      </div>
    </article>
  );
}