import Link from "next/link";

import { CategoryPill } from "../components/CategoryPill";
import { getCategories } from "../lib/api";

export const dynamic = "force-dynamic";

export default async function CategoriesIndexPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Categories</h1>
        <p className="text-sm text-[--muted]">
          Browse posts by topic, or{" "}
          <Link href="/dashboard" className="font-semibold text-white underline">
            write a new post
          </Link>
          .
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <CategoryPill key={c.id} category={c} />
        ))}
        {categories.length === 0 ? (
          <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6 text-sm text-[--muted]">
            No categories yet.
          </div>
        ) : null}
      </div>
    </div>
  );
}
