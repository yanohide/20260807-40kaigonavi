import Link from "next/link";

import { imageSrc, type LocalImage } from "@/lib/image";

export type SidebarPostItem = {
  _id: string;
  title: string;
  slug: { current: string };
  heroImage?: LocalImage | null;
};

type SidebarPostPanelProps = {
  title: string;
  posts: SidebarPostItem[];
  variant?: "popular" | "recommended";
};

export function SidebarPostPanel({
  title,
  posts,
  variant,
}: SidebarPostPanelProps) {
  if (posts.length === 0) return null;

  return (
    <div
      className={`sidebar-post-panel${variant ? ` sidebar-post-panel--${variant}` : ""}`}
    >
      <h2 className="section-heading">{title}</h2>
      <ul className="sidebar-post-list">
        {posts.map((post) => {
          const imageUrl = imageSrc(post.heroImage);

          return (
            <li key={post._id}>
              <Link
                href={`/posts/${post.slug.current}`}
                className="sidebar-post-link"
              >
                <div className="sidebar-post-thumb">
                  {imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={post.heroImage?.alt || post.title}
                      width={320}
                      height={180}
                      loading="lazy"
                    />
                  ) : (
                    <div className="sidebar-post-thumb-placeholder" aria-hidden="true" />
                  )}
                </div>
                <p className="sidebar-post-title">{post.title}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
