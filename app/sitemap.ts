import type { MetadataRoute } from "next";

import { getCategories, getPosts } from "./lib/api";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_APP_ORIGIN ?? "http://localhost:3000").replace(/\/+$/, "");

  const [categories, first] = await Promise.all([
    getCategories(),
    getPosts({ page: 1, pageSize: 50, status: "published" }),
  ]);

  const urls: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/categories`, changeFrequency: "weekly", priority: 0.7 },
  ];

  for (const c of categories) {
    urls.push({
      url: `${siteUrl}/categories/${encodeURIComponent(c.slug)}`,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  const allPosts = [...first.items];
  const pageSize = 50;
  const maxPages = 20;
  const totalPages = Math.min(maxPages, Math.ceil(first.total / pageSize));
  for (let page = 2; page <= totalPages; page++) {
    const p = await getPosts({ page, pageSize, status: "published" });
    allPosts.push(...p.items);
  }

  for (const p of allPosts) {
    urls.push({
      url: `${siteUrl}/posts/${encodeURIComponent(p.slug)}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return urls;
}
