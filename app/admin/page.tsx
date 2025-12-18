"use client";

import { useEffect, useMemo, useState } from "react";

import type { Category } from "../lib/api";
import { createCategory, getCategories } from "../lib/api";
import { fetchMe, hasRole } from "../lib/auth";

export default function AdminPage() {
  const [me, setMe] = useState<Awaited<ReturnType<typeof fetchMe>>>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = useMemo(() => hasRole(me, ["ADMIN"]), [me]);

  useEffect(() => {
    fetchMe().then(setMe);
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  async function onCreate() {
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const c = await createCategory(name.trim());
      setCategories((prev) => [c, ...prev]);
      setName("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create category");
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Admin</h1>
        <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
          Admin access required.
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Admin</h1>
        <p className="text-sm text-[--muted]">Manage categories (admin-only endpoint).</p>
      </div>

      <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
        <label className="block text-sm font-semibold text-white">New category</label>
        <div className="mt-2 flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-11 flex-1 rounded-2xl border border-[--card-border] bg-black/20 px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/20"
            placeholder="e.g. Backend, DevOps, Security"
            disabled={saving}
          />
          <button
            type="button"
            onClick={onCreate}
            disabled={saving || !name.trim()}
            className="inline-flex h-11 items-center justify-center rounded-2xl bg-[--accent] px-4 text-sm font-semibold text-black disabled:opacity-60"
          >
            Create
          </button>
        </div>
        {error ? <p className="mt-3 text-sm text-red-200">{error}</p> : null}
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-white">All categories</h2>
        <div className="space-y-2">
          {categories.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-[--card-border] bg-[--card-bg] p-4 text-sm text-[--muted]"
            >
              <p className="font-semibold text-white">{c.name}</p>
              <p className="mt-1 text-xs text-[--muted]">/{c.slug}</p>
            </div>
          ))}
          {categories.length === 0 ? (
            <div className="rounded-2xl border border-[--card-border] bg-[--card-bg] p-4 text-sm text-[--muted]">
              No categories yet.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

