"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import type { Category, PostStatus } from "../../lib/api";
import { createPost, getCategories } from "../../lib/api";
import { fetchMe, hasRole } from "../../lib/auth";

export default function NewPostPage() {
  const router = useRouter();
  const [me, setMe] = useState<Awaited<ReturnType<typeof fetchMe>>>(null);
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

  async function onSubmit() {
    setSaving(true);
    setError(null);
    try {
      const category_ids = Object.entries(selected)
        .filter(([, v]) => v)
        .map(([k]) => k);
      const post = await createPost({ title, content, status, category_ids });
      if (post.status === "published") {
        router.replace(`/posts/${encodeURIComponent(post.slug)}`);
      } else {
        router.replace(`/dashboard/edit/${encodeURIComponent(post.slug)}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create post");
    } finally {
      setSaving(false);
    }
  }

  if (!canWrite) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">New Post</h1>
        <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
          You need AUTHOR access to create posts.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-white">New Post</h1>

      <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-white">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-2 h-11 w-full rounded-2xl border border-[--card-border] bg-black/20 px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/20"
              placeholder="A clear, specific title…"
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
              placeholder="Write your post in Markdown…"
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
              {saving ? "Creating…" : "Create"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

