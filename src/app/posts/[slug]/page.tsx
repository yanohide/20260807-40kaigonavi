import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { FollowingToc } from "@/components/FollowingToc";
import { PostBody } from "@/components/PostBody";
import { extractToc } from "@/components/TableOfContents";
import { formatDateJa } from "@/lib/formatDate";
import { imageSrc } from "@/lib/image";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug.current }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) return { title: "記事が見つかりません" };

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  // notFound() は Turbopack 開発時に Performance.measure の負時刻エラーを
  // 誘発しやすいため、同一ページ内で不足表示にする。
  if (!post) {
    return (
      <article className="page-shell article-shell">
        <Link
          href="/posts"
          className="text-sm tracking-[0.06em] text-[var(--color-muted)] hover:text-[var(--color-taupe-deep)]"
        >
          ← 記事一覧
        </Link>
        <h1 className="article-title mt-6">記事が見つかりません</h1>
        <p className="tracking-[0.06em] text-[var(--color-muted)]">
          公開されていないか、URL が間違っている可能性があります。
        </p>
      </article>
    );
  }

  const heroUrl = imageSrc(post.heroImage);
  const chapters = extractToc(post.body)
    .items.filter((item) => item.level === 2)
    .map(({ id, text }) => ({ id, text }));

  return (
    <div className="article-page">
      {chapters.length >= 2 ? <FollowingToc items={chapters} /> : null}
      <article className="page-shell article-shell">
        <Link
          href="/posts"
          className="text-sm tracking-[0.06em] text-[var(--color-muted)] hover:text-[var(--color-taupe-deep)]"
        >
          ← 記事一覧
        </Link>
        <h1 className="article-title mt-6">{post.title}</h1>
        {heroUrl ? (
          <figure className="article-hero">
            <Image
              src={heroUrl}
              alt={post.heroImage?.alt || post.title}
              width={1200}
              height={675}
              className="article-hero-img"
              priority
            />
          </figure>
        ) : null}
        <p className="article-date">{formatDateJa(post.publishedAt)}</p>
        <div className="prose-blog max-w-none">
          {post.body?.length ? <PostBody value={post.body} /> : null}
        </div>
      </article>
    </div>
  );
}
