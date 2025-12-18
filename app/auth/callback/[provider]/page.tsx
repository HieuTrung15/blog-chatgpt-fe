"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { loginOAuth } from "../../../lib/api";

export default function OAuthCallbackPage() {
  const params = useParams<{ provider: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const provider = (params?.provider ?? "") as "google" | "github" | "facebook";
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function run() {
      if (!code) {
        setError("Missing code");
        return;
      }
      const expected = sessionStorage.getItem(`oauth_state:${provider}`);
      if (!state || !expected || state !== expected) {
        setError("Invalid state");
        return;
      }
      sessionStorage.removeItem(`oauth_state:${provider}`);

      try {
        await loginOAuth({
          provider,
          code,
          redirect_uri: window.location.origin + `/auth/callback/${provider}`,
        });
        router.replace("/dashboard");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Login failed");
      }
    }
    run();
  }, [code, provider, router, state]);

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-white">Signing you in…</h1>
      <p className="text-sm text-[--muted]">Completing OAuth login and setting your session.</p>
      {error ? (
        <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
          <p className="text-sm font-semibold text-red-200">Error: {error}</p>
          <p className="mt-3 text-sm text-[--muted]">
            <Link href="/login" className="font-semibold text-white underline">
              Try again
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="h-10 w-56 animate-pulse rounded-full border border-[--card-border] bg-[--card-bg]" />
      )}
    </div>
  );
}

