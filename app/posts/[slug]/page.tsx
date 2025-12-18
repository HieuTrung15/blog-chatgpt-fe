import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CommentSection } from "../../components/CommentSection";
import { Markdown } from "../../components/Markdown";
import { getComments, getPost } from "../../lib/api";

export const dynamic = "force-dynamic";

function excerpt(markdown: string, max = 160): string {
  const text = markdown
    .replace(/```[\\s\\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[#*_>\\-]+/g, " ")
    .replace(/\\[(.*?)\\]\\((.*?)\\)/g, "$1")
    .replace(/\\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const post = await getPost(params.slug);
    const description = excerpt(post.content);
    return {
      title: post.title,
      description,
      openGraph: {
        title: post.title,
        description,
        type: "article",
        url: `/posts/${post.slug}`,
      },
    };
  } catch {
    return { title: "Post" };
  }
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  let post;
  try {
    post = await getPost(params.slug);
  } catch {
    notFound();
  }

  const comments = await getComments(post.id, { page: 1, pageSize: 20 });

  return (
    <article className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center gap-2 text-xs text-[--muted]">
        <Link href="/" className="hover:text-white">
          Home
        </Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-white">
          Categories
        </Link>
        <span>/</span>
        <span className="text-white">{post.title}</span>
      </div>

      <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {post.title}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[--muted]">
        <p>
          By <span className="font-semibold text-white/90">{post.author.name}</span>
        </p>
        <span className="text-white/10">•</span>
        <p>{new Date(post.published_at ?? post.created_at).toLocaleDateString()}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {post.categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${encodeURIComponent(c.slug)}`}
            className="rounded-full border border-[--card-border] bg-[--card-bg] px-3 py-1 text-xs font-semibold text-[--muted] transition-colors hover:border-white/20 hover:text-white"
          >
            {c.name}
          </Link>
        ))}
      </div>

      <Markdown content={post.content} />

      <CommentSection postId={post.id} initial={comments} />
    </article>
  );
}
