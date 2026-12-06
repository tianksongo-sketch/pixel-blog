import { cookies } from "next/headers";
import { getFeed } from "@/lib/db";
import { getViews } from "@/lib/views";
import { TopAppBar } from "@/components/TopAppBar";
import { FeedView } from "@/components/FeedView";
import { Ticker } from "@/components/Ticker";
import { ResumePill } from "@/components/ResumePill";
import { Icon } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ label?: string }> }) {
  const sp = await searchParams;
  const vid = (await cookies()).get("px_vid")?.value;
  const posts = await getFeed(vid);
  const views = await Promise.all(posts.map(p => getViews(p.id).catch(() => 0)));
  const totalViews = views.reduce((a, b) => a + b, 0);
  const totalLikes = posts.reduce((a, p) => a + p.likes, 0);
  const totalComments = posts.reduce((a, p) => a + p.comments, 0);
  const initialLabel = typeof sp.label === "string" ? sp.label.slice(0, 24) : undefined;

  return (
    <>
      <TopAppBar title="F4KUYY" />
      <main className="container page">
        <section className="hero">
          <span className="hero-kicker"><Icon name="bolt" size={13} />Catatan segar</span>
          <h1 className="hero-title">Baca yang<br /><em>bikin penasaran.</em></h1>
          <p className="hero-sub">
            Tugas, wawancara, dan hal kecil yang ternyata punya cerita. Ditulis santai, dibaca cepat,
            dan seluruh layarnya bisa kamu ganti dengan sembilan puluh enam kombinasi warna tradisional Jepang.
          </p>
          <div className="hero-stats">
            <span className="stat-pill"><Icon name="article" size={14} /><b>{posts.length}</b> tulisan</span>
            <span className="stat-pill"><Icon name="visibility" size={14} /><b>{totalViews}</b> pembaca</span>
            <span className="stat-pill"><Icon name="favorite" size={14} /><b>{totalLikes}</b> suka</span>
            <span className="stat-pill"><Icon name="chat_bubble" size={14} /><b>{totalComments}</b> komentar</span>
          </div>
        </section>
        <ResumePill />
        <Ticker posts={posts.slice(0, 6)} />
        <FeedView posts={posts} initialLabel={initialLabel} />
      </main>
    </>
  );
}
