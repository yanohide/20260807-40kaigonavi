import type { MetadataRoute } from "next";

import { getAllPosts } from "@/lib/posts";
import { getAllHubSlugs } from "@/lib/siteStructure";
import { getSiteUrl } from "@/lib/siteUrl";

function absoluteUrl(path: string): string {
  return new URL(path, getSiteUrl()).toString();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();

  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/posts"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const hubPages: MetadataRoute.Sitemap = getAllHubSlugs().map((slug) => ({
    url: absoluteUrl(`/pages/${slug}`),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/posts/${post.slug.current}`),
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticPages, ...hubPages, ...postPages];
}
