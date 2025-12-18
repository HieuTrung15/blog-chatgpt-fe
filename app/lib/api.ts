export type UserRole = "ADMIN" | "AUTHOR" | "USER";
export type PostStatus = "draft" | "published";

export interface UserPublic {
  id: string;
  name: string;
  avatar_url: string | null;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface PostListItem {
  id: string;
  title: string;
  slug: string;
  status: PostStatus;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  author: UserPublic;
  categories: Category[];
}

export interface Post extends PostListItem {
  content: string;
}

export interface PaginatedPosts {
  items: PostListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface CommentReply {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user: UserPublic;
}

export interface Comment {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user: UserPublic;
  replies: CommentReply[];
}

export interface PaginatedComments {
  items: Comment[];
  total: number;
  page: number;
  page_size: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: "bearer";
  expires_in: number;
  user: {
    id: string;
    email: string;
    name: string;
    avatar_url: string | null;
    role: UserRole;
    created_at: string;
    updated_at: string;
  };
}

type NextFetchInit = RequestInit & {
  next?: { revalidate?: number; tags?: string[] };
};

function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.API_BASE_URL ??
    "http://localhost:8000"
  );
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

async function apiFetch<T>(path: string, init: NextFetchInit = {}): Promise<T> {
  const base = getApiBaseUrl().replace(/\/+$/, "");
  const url = `${base}${path.startsWith("/") ? "" : "/"}${path}`;

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  const method = (init.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    const csrf = getCookie("csrf_token");
    if (csrf) headers.set("X-CSRF-Token", csrf);
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data?.detail) detail = data.detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getPosts(params: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  mine?: boolean;
  status?: PostStatus;
}): Promise<PaginatedPosts> {
  const q = new URLSearchParams();
  q.set("page", String(params.page ?? 1));
  q.set("page_size", String(params.pageSize ?? 10));
  if (params.categorySlug) q.set("category_slug", params.categorySlug);
  if (params.mine) q.set("mine", "true");
  if (params.status) q.set("status", params.status);
  return apiFetch<PaginatedPosts>(`/posts?${q.toString()}`, { next: { revalidate: 60 } });
}

export async function getPost(slug: string): Promise<Post> {
  return apiFetch<Post>(`/posts/${encodeURIComponent(slug)}`, { next: { revalidate: 60 } });
}

export async function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>("/categories", { next: { revalidate: 300 } });
}

export async function getComments(postId: string, params?: { page?: number; pageSize?: number }): Promise<PaginatedComments> {
  const q = new URLSearchParams();
  q.set("page", String(params?.page ?? 1));
  q.set("page_size", String(params?.pageSize ?? 20));
  return apiFetch<PaginatedComments>(`/posts/${postId}/comments?${q.toString()}`, { next: { revalidate: 60 } });
}

export async function loginOAuth(payload: {
  provider: "google" | "github" | "facebook";
  code: string;
  redirect_uri: string;
}): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/login/oauth", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMe(): Promise<TokenResponse["user"]> {
  return apiFetch<TokenResponse["user"]>("/auth/me", { cache: "no-store" });
}

export async function createComment(postId: string, content: string): Promise<Comment> {
  return apiFetch<Comment>(`/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function replyToComment(commentId: string, content: string): Promise<CommentReply> {
  return apiFetch<CommentReply>(`/comments/${commentId}/reply`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function createPost(payload: {
  title: string;
  content: string;
  status: PostStatus;
  category_ids: string[];
}): Promise<Post> {
  return apiFetch<Post>("/posts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updatePost(postId: string, payload: Partial<{
  title: string;
  content: string;
  status: PostStatus;
  category_ids: string[];
}>): Promise<Post> {
  return apiFetch<Post>(`/posts/${postId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function createCategory(name: string): Promise<Category> {
  return apiFetch<Category>("/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}
