"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type { PaginatedPosts, PostListItem, PostStatus } from "../lib/api";
import { getPosts } from "../lib/api";
import { fetchMe, hasRole } from "../lib/auth";

function StatusBadge({ status }: { status: PostStatus }) {
  const isPublished = status === "published";
  return (
    <span
      className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${
        isPublished
          ? "border-[rgba(20,184,166,0.35)] bg-[rgba(20,184,166,0.14)] text-[rgba(210,255,248,0.92)]"
          : "border-white/15 bg-black/20 text-[--muted]"
      }`}
    >
      {status}
    </span>
  );
}

export default function DashboardPage() {
  const [me, setMe] = useState<Awaited<ReturnType<typeof fetchMe>>>(null);
  const [posts, setPosts] = useState<PaginatedPosts | null>(null);
  const [filter, setFilter] = useState<PostStatus | "all">("all");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const canWrite = useMemo(() => hasRole(me, ["AUTHOR", "ADMIN"]), [me]);

  useEffect(() => {
    async function run() {
      setLoading(true);
      setError(null);
      const user = await fetchMe();
      setMe(user);
      if (!hasRole(user, ["AUTHOR", "ADMIN"])) {
        setLoading(false);
        return;
      }
      try {
        const page = await getPosts({
          mine: true,
          page: 1,
          pageSize: 25,
          status: filter === "all" ? undefined : filter,
        });
        setPosts(page);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load posts");
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [filter]);

  if (loading) {
    return <div className="h-10 w-56 animate-pulse rounded-full border border-[--card-border] bg-[--card-bg]" />;
  }

  if (!me) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
        <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
          <Link href="/login" className="font-semibold text-white underline">
            Login
          </Link>{" "}
          to access your dashboard.
        </div>
      </div>
    );
  }

  if (!canWrite) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
        <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
          Your role is <span className="font-semibold text-white">{me.role}</span>. Ask an admin to grant
          AUTHOR access to create and manage posts.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Your Posts</h1>
          <p className="text-sm text-[--muted]">Create, edit, and publish your articles.</p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex h-11 items-center justify-center rounded-full bg-[--accent] px-5 text-sm font-semibold text-black hover:bg-[#22c7b6]"
        >
          New Post
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(["all", "draft", "published"] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === s
                ? "border-white/25 bg-white/10 text-white"
                : "border-[--card-border] bg-[--card-bg] text-[--muted] hover:border-white/20 hover:text-white"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-200">{error}</p> : null}

      <div className="space-y-3">
        {(posts?.items ?? []).map((p: PostListItem) => (
          <div
            key={p.id}
            className="flex flex-col gap-3 rounded-3xl border border-[--card-border] bg-[--card-bg] p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-white">{p.title}</h3>
                <StatusBadge status={p.status} />
              </div>
              <p className="text-xs text-[--muted]">Slug: {p.slug}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/dashboard/edit/${encodeURIComponent(p.slug)}`}
                className="inline-flex h-9 items-center justify-center rounded-full border border-[--card-border] bg-[--card-bg] px-4 text-xs font-semibold text-white hover:border-white/20"
              >
                Edit
              </Link>
              {p.status === "published" ? (
                <Link
                  href={`/posts/${encodeURIComponent(p.slug)}`}
                  className="inline-flex h-9 items-center justify-center rounded-full border border-[--card-border] bg-[--card-bg] px-4 text-xs font-semibold text-white hover:border-white/20"
                >
                  View
                </Link>
              ) : null}
            </div>
          </div>
        ))}

        {posts?.items.length === 0 ? (
          <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
            No posts yet. Create your first one.
          </div>
        ) : null}
      </div>
    </div>
  );
}

