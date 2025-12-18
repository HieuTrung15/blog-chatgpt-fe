import Link from "next/link";

import { CategoryPill } from "./components/CategoryPill";
import { PostCard } from "./components/PostCard";
import { getCategories, getPosts } from "./lib/api";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ items: posts }, categories] = await Promise.all([
    getPosts({ page: 1, pageSize: 6 }),
    getCategories(),
  ]);

  return (
    <div className="space-y-14">
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[--card-border] bg-[--card-bg] px-3 py-1 text-xs font-medium text-[--muted]">
            <span className="h-2 w-2 rounded-full bg-[--accent]" />
            For authors, teams, and communities
          </div>
          <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Start Building Your{" "}
            <span className="bg-gradient-to-r from-[--accent] to-[--accent-2] bg-clip-text text-transparent">
              knowledge community
            </span>{" "}
            today.
          </h1>
          <p className="max-w-xl text-pretty text-base leading-7 text-[--muted]">
            Publish production-ready articles, organize by categories, and keep discussions focused with a
            two-level comment system.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="#latest"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[--accent] px-5 text-sm font-semibold text-black transition-colors hover:bg-[#22c7b6]"
            >
              Browse Posts
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-full border border-[--card-border] bg-[--card-bg] px-5 text-sm font-semibold text-[--app-fg] transition-colors hover:border-white/20"
            >
              Login to Comment
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[rgba(20,184,166,0.12)] blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[rgba(99,102,241,0.10)] blur-3xl" />
          <div className="relative space-y-4">
            <p className="text-sm font-semibold text-[--muted]">A calm, dark UI inspired by the spec mock.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[--card-border] bg-black/20 p-4">
                <p className="text-sm font-semibold">SEO-first pages</p>
                <p className="mt-1 text-sm text-[--muted]">SSR post rendering with per-post metadata.</p>
              </div>
              <div className="rounded-2xl border border-[--card-border] bg-black/20 p-4">
                <p className="text-sm font-semibold">Controlled comments</p>
                <p className="mt-1 text-sm text-[--muted]">Two-level threads with rate limiting.</p>
              </div>
              <div className="rounded-2xl border border-[--card-border] bg-black/20 p-4">
                <p className="text-sm font-semibold">Role-based access</p>
                <p className="mt-1 text-sm text-[--muted]">Admin, author, user permissions.</p>
              </div>
              <div className="rounded-2xl border border-[--card-border] bg-black/20 p-4">
                <p className="text-sm font-semibold">Clean architecture</p>
                <p className="mt-1 text-sm text-[--muted]">Typed API client and backend services.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">Categories</h2>
          <Link href="/categories" className="text-sm text-[--muted] hover:text-white">
            View all
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.slice(0, 12).map((c) => (
            <CategoryPill key={c.id} category={c} />
          ))}
          {categories.length === 0 ? (
            <p className="text-sm text-[--muted]">No categories yet.</p>
          ) : null}
        </div>
      </section>

      <section id="latest" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">Latest Posts</h2>
          <Link href="/dashboard" className="text-sm text-[--muted] hover:text-white">
            Author dashboard
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {posts.length === 0 ? (
            <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
              No published posts yet.
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
