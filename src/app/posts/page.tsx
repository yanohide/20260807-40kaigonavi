import Link from "next/link";

import { formatDateJa } from "@/lib/formatDate";
import { getAllPosts } from "@/lib/posts";

export default function PostsPage() {
  const posts = getAllPosts();

  return (
    <div className="page-shell">
      <h1 className="article-title">記事一覧</h1>
      <ul className="post-list mt-8">
        {posts.map((post, index) => (
          <li key={post._id} className="post-list-item">
            <span className="post-list-number">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <Link href={`/posts/${post.slug.current}`}>{post.title}</Link>
              <p className="post-meta">{formatDateJa(post.publishedAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
