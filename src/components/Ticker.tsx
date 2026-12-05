"use client";
import Link from "next/link";
import type { PostWithStats } from "@/lib/db";

export function Ticker({ posts }: { posts: PostWithStats[] }) {
  if (posts.length === 0) return null;
  const run = [...posts, ...posts];
  return (
    <div className="ticker" aria-label="Tulisan terbaru berjalan">
      <div className="ticker-track">
        {run.map((p, i) => (
          <Link key={`${p.id}-${i}`} href={`/post/${p.id}`} prefetch className="ticker-item" aria-hidden={i >= posts.length}>
            <i />{p.title}
          </Link>
        ))}
      </div>
    </div>
  );
}