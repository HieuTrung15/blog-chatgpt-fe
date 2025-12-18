"use client";

import { MessageCircle, Reply, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import type { Comment, PaginatedComments, UserRole } from "../lib/api";
import { createComment, getComments, replyToComment } from "../lib/api";
import { fetchMe } from "../lib/auth";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CommentSection({
  postId,
  initial,
}: {
  postId: string;
  initial: PaginatedComments;
}) {
  const [me, setMe] = useState<{ role: UserRole; name: string } | null>(null);
  const [items, setItems] = useState<Comment[]>(initial.items);
  const [page, setPage] = useState(initial.page);
  const [total, setTotal] = useState(initial.total);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  useEffect(() => {
    fetchMe().then((u) => setMe(u ? { role: u.role, name: u.name } : null));
  }, []);

  const canComment = useMemo(() => !!me, [me]);

  async function loadPage(nextPage: number, mode: "replace" | "append") {
    setLoading(true);
    setError(null);
    try {
      const res = await getComments(postId, { page: nextPage, pageSize: 20 });
      setItems((prev) => (mode === "append" ? [...prev, ...res.items] : res.items));
      setPage(res.page);
      setTotal(res.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load comments");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitRoot() {
    if (!content.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await createComment(postId, content.trim());
      setContent("");
      await loadPage(1, "replace");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to post comment");
    } finally {
      setLoading(false);
    }
  }

  async function onSubmitReply() {
    if (!replyingTo || !replyContent.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await replyToComment(replyingTo, replyContent.trim());
      setReplyingTo(null);
      setReplyContent("");
      await loadPage(1, "replace");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to post reply");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-10 rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-white">
          <MessageCircle className="h-4 w-4 text-[--accent]" />
          Discussion
        </h2>
        <p className="text-sm text-[--muted]">{total} comments</p>
      </div>

      <div className="mt-5 space-y-3">
        {!canComment ? (
          <div className="rounded-2xl border border-[--card-border] bg-black/20 p-4 text-sm text-[--muted]">
            <Link href="/login" className="font-semibold text-white underline">
              Login
            </Link>{" "}
            to join the discussion.
          </div>
        ) : (
          <div className="rounded-2xl border border-[--card-border] bg-black/20 p-4">
            <label className="block text-sm font-semibold text-white">Add a comment</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              className="mt-2 w-full resize-none rounded-xl border border-[--card-border] bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/30"
              placeholder="Share something helpful…"
              disabled={loading}
            />
            <div className="mt-3 flex justify-end">
              <button
                onClick={onSubmitRoot}
                disabled={loading || !content.trim()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[--accent] px-4 text-sm font-semibold text-black disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                Post
              </button>
            </div>
          </div>
        )}

        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        {loading ? <p className="text-sm text-[--muted]">Loading…</p> : null}

        <div className="space-y-3">
          {items.map((c) => (
            <div key={c.id} className="rounded-2xl border border-[--card-border] bg-black/20 p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                    {c.user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <p className="text-sm font-semibold text-white">{c.user.name}</p>
                  <p className="text-xs text-[--muted]">{formatDate(c.created_at)}</p>
                </div>
                {canComment ? (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo((prev) => (prev === c.id ? null : c.id));
                      setReplyContent("");
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[--card-border] bg-[--card-bg] px-3 py-1.5 text-xs font-semibold text-white/90 hover:border-white/20"
                  >
                    <Reply className="h-3.5 w-3.5" />
                    Reply
                  </button>
                ) : null}
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm text-[--muted]">{c.content}</p>

              {c.replies.length ? (
                <div className="mt-4 space-y-3 border-l border-white/10 pl-4">
                  {c.replies.map((r) => (
                    <div key={r.id} className="rounded-xl border border-[--card-border] bg-black/25 p-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white">
                          {r.user.name.slice(0, 1).toUpperCase()}
                        </span>
                        <p className="text-xs font-semibold text-white">{r.user.name}</p>
                        <p className="text-xs text-[--muted]">{formatDate(r.created_at)}</p>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-[--muted]">{r.content}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {replyingTo === c.id ? (
                <div className="mt-4 rounded-xl border border-[--card-border] bg-black/25 p-3">
                  <label className="block text-xs font-semibold text-white">Reply</label>
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    rows={2}
                    className="mt-2 w-full resize-none rounded-xl border border-[--card-border] bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-white/30"
                    placeholder="Write a reply…"
                    disabled={loading}
                  />
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyContent("");
                      }}
                      className="inline-flex h-9 items-center justify-center rounded-full border border-[--card-border] bg-[--card-bg] px-3 text-xs font-semibold text-white hover:border-white/20"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={onSubmitReply}
                      disabled={loading || !replyContent.trim()}
                      className="inline-flex h-9 items-center gap-2 rounded-full bg-[--accent] px-3 text-xs font-semibold text-black disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Reply
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {total > items.length ? (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => loadPage(page + 1, "append")}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[--card-border] bg-[--card-bg] px-4 text-sm font-semibold text-white hover:border-white/20"
              disabled={loading}
            >
              Load more
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
