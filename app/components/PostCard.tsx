import Link from "next/link";

import type { PostListItem } from "../lib/api";

function formatDate(iso: string | null): string {
  const value = iso ?? "";
  const d = new Date(value || Date.now());
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
}

export function PostCard({ post }: { post: PostListItem }) {
  const when = formatDate(post.published_at ?? post.created_at);
  return (
    <article className="group rounded-3xl border border-[--card-border] bg-[--card-bg] p-5 transition-colors hover:border-white/20">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-[--muted]">{when}</p>
        <div className="flex flex-wrap gap-1.5">
          {post.categories.slice(0, 2).map((c) => (
            <Link
              key={c.id}
              href={`/categories/${encodeURIComponent(c.slug)}`}
              className="rounded-full border border-[--card-border] bg-black/20 px-2 py-1 text-[10px] font-semibold text-[--muted] transition-colors hover:border-white/20 hover:text-white"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <h3 className="mt-3 text-pretty text-base font-semibold tracking-tight text-white">
        <Link href={`/posts/${encodeURIComponent(post.slug)}`} className="outline-none">
          <span className="bg-gradient-to-r from-white to-white/70 bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 group-hover:bg-[length:100%_2px]">
            {post.title}
          </span>
        </Link>
      </h3>

      <p className="mt-3 text-sm text-[--muted]">
        By <span className="font-semibold text-white/90">{post.author.name}</span>
      </p>
    </article>
  );
}

