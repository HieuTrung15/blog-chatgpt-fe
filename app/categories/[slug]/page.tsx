import Link from "next/link";
import { notFound } from "next/navigation";

import { PostCard } from "../../components/PostCard";
import { getCategories, getPosts } from "../../lib/api";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const [postsPage, categories] = await Promise.all([
    getPosts({ page: 1, pageSize: 12, categorySlug: params.slug }),
    getCategories(),
  ]);

  const category = categories.find((c) => c.slug === params.slug);
  if (!category) notFound();

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-6xl space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[--muted]">
          <Link href="/" className="hover:text-white">
            Home
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-white">
            Categories
          </Link>
          <span>/</span>
          <span className="text-white">{category.name}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">{category.name}</h1>
        <p className="text-sm text-[--muted]">{postsPage.total} published posts</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {postsPage.items.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {postsPage.items.length === 0 ? (
          <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
            No posts in this category yet.
          </div>
        ) : null}
      </div>
    </div>
  );
}
