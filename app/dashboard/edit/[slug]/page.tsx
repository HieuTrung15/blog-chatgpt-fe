"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import type { Category, Post, PostStatus } from "../../../lib/api";
import { getCategories, getPost, updatePost } from "../../../lib/api";
import { fetchMe, hasRole } from "../../../lib/auth";

export default function EditPostPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug ?? "";

  const [me, setMe] = useState<Awaited<ReturnType<typeof fetchMe>>>(null);
  const [post, setPost] = useState<Post | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<PostStatus>("draft");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canWrite = useMemo(() => hasRole(me, ["AUTHOR", "ADMIN"]), [me]);

  useEffect(() => {
    fetchMe().then(setMe);
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    async function load() {
      if (!slug) return;
      try {
        const p = await getPost(slug);
        setPost(p);
        setTitle(p.title);
        setContent(p.content);
        setStatus(p.status);
        const map: Record<string, boolean> = {};
        for (const c of p.categories) map[c.id] = true;
        setSelected(map);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load post");
      }
    }
    load();
  }, [slug]);

  async function onSubmit() {
    if (!post) return;
    setSaving(true);
    setError(null);
    try {
      const category_ids = Object.entries(selected)
        .filter(([, v]) => v)
        .map(([k]) => k);
      const updated = await updatePost(post.id, { title, content, status, category_ids });
      setPost(updated);
      if (updated.status === "published") router.replace(`/posts/${encodeURIComponent(updated.slug)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update post");
    } finally {
      setSaving(false);
    }
  }

  if (!canWrite) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Edit Post</h1>
        <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
          You need AUTHOR access to edit posts.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Edit Post</h1>
          {post ? (
            <p className="text-sm text-[--muted]">
              Slug: <span className="text-white/80">{post.slug}</span>
            </p>
          ) : null}
        </div>
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center justify-center rounded-full border border-[--card-border] bg-[--card-bg] px-4 text-sm font-semibold text-white hover:border-white/20"
        >
          Back
        </Link>
      </div>

      <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-white">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 h-11 w-full rounded-2xl border border-[--card-border] bg-black/20 px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/20"
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-white">Content (Markdown)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="mt-2 w-full resize-y rounded-2xl border border-[--card-border] bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/20"
              disabled={saving}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-white">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PostStatus)}
                className="mt-2 h-11 w-full rounded-2xl border border-[--card-border] bg-black/20 px-4 text-sm text-white outline-none focus:border-white/20"
                disabled={saving}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-white">Categories</label>
              <div className="mt-2 max-h-40 space-y-2 overflow-auto rounded-2xl border border-[--card-border] bg-black/20 p-3">
                {categories.map((c) => (
                  <label key={c.id} className="flex items-center gap-2 text-sm text-[--muted]">
                    <input
                      type="checkbox"
                      checked={!!selected[c.id]}
                      onChange={(e) => setSelected((prev) => ({ ...prev, [c.id]: e.target.checked }))}
                      disabled={saving}
                    />
                    <span className="text-white/90">{c.name}</span>
                  </label>
                ))}
                {categories.length === 0 ? <p className="text-sm text-[--muted]">No categories yet.</p> : null}
              </div>
            </div>
          </div>

          {error ? <p className="text-sm text-red-200">{error}</p> : null}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onSubmit}
              disabled={saving || !title.trim() || !content.trim()}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[--accent] px-6 text-sm font-semibold text-black disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

