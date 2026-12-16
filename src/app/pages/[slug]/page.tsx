import type { Metadata } from "next";
import Link from "next/link";

import { PostCard } from "@/components/PostCard";
import { VideoCard } from "@/components/VideoCard";
import { getPostsByCategory } from "@/lib/posts";
import { getAllVideos } from "@/lib/videos";
import {
  getAllHubSlugs,
  getHubBySlug,
} from "@/lib/siteStructure";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  // site-structure.md の全 HUB slug（crypto / nft / metaverse / defi）
  return getAllHubSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hub = getHubBySlug(slug);
  if (!hub) return { title: "ページが見つかりません" };
  return {
    title: hub.title,
    description: hub.intro,
  };
}

export default async function HubPage({ params }: Props) {
  const { slug } = await params;
  const hub = getHubBySlug(slug);

  if (!hub) {
    return (
      <div className="page-shell">
        <h1 className="article-title">ハブが見つかりません</h1>
        <p className="tracking-[0.06em] text-[var(--color-muted)]">
          site-structure に無い slug です。
        </p>
        <Link href="/" className="profile-link">
          ← トップへ
        </Link>
      </div>
    );
  }

  const posts = getPostsByCategory(hub.category);
  const videos = hub.slug === "videos" ? getAllVideos() : [];

  return (
    <div className="page-shell page-shell--wide">
      <Link
        href="/"
        className="text-sm tracking-[0.06em] text-[var(--color-muted)] hover:text-[var(--color-taupe-deep)]"
      >
        ← トップ
      </Link>

      <header className="hub-header">
        <p className="hub-eyebrow">カテゴリ · {hub.category}</p>
        <h1 className="article-title mt-2">{hub.title}</h1>
        <p className="hub-intro tracking-[0.06em] leading-[1.7] text-[var(--color-muted)]">
          {hub.intro}
        </p>
      </header>

      {videos.length > 0 ? (
        <section className="mt-10">
          <h2 className="section-heading">動画一覧</h2>
          <div className="post-card-grid">
            {videos.map((video) => (
              <VideoCard key={video.youtubeId} video={video} />
            ))}
          </div>
        </section>
      ) : null}

      {posts.length > 0 || videos.length === 0 ? (
        <section className="mt-10">
          <h2 className="section-heading">このコーナーの記事</h2>
          {posts.length === 0 ? (
            <p className="tracking-[0.06em] text-[var(--color-muted)]">
              「{hub.title}」の記事は準備中です。
            </p>
          ) : (
            <div className="post-card-grid">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
