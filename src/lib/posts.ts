import type { PortableTextBlock } from "@portabletext/types";

// articles/*.md から scripts/build-content.mjs が生成する（dev / build 時に自動実行）
import postsJson from "@/generated/posts.json";
import type { LocalImage } from "@/lib/image";

export type Post = {
  _id: string;
  title: string;
  slug: { current: string };
  publishedAt: string;
  updatedAt: string;
  excerpt: string;
  categories: string[];
  heroImage: LocalImage | null;
  body: PortableTextBlock[];
};

/** 公開日の新しい順 */
const posts = postsJson as unknown as Post[];

export function getAllPosts(): Post[] {
  return posts;
}

export function getPostBySlug(slug: string): Post | undefined {
  return posts.find((post) => post.slug.current === slug);
}

export function getPostsByCategory(category: string): Post[] {
  return posts.filter((post) => post.categories.includes(category));
}

/** タイトル・抜粋の部分一致。空白区切りはすべて含むもの */
export function searchPosts(keyword: string): Post[] {
  const terms = keyword.normalize("NFKC").toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return posts.filter((post) => {
    const text = `${post.title}\n${post.excerpt}`.normalize("NFKC").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}
