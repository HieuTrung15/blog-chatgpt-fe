import Link from "next/link";

import type { Category } from "../lib/api";

export function CategoryPill({ category }: { category: Category }) {
  return (
    <Link
      href={`/categories/${encodeURIComponent(category.slug)}`}
      className="inline-flex items-center gap-2 rounded-full border border-[--card-border] bg-[--card-bg] px-3 py-1.5 text-sm text-[--muted] transition-colors hover:border-white/20 hover:text-white"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[--accent]" />
      {category.name}
    </Link>
  );
}

