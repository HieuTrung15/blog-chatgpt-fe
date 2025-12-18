"use client";

import { Github, Globe, LogIn } from "lucide-react";
import { useMemo } from "react";

type Provider = "google" | "github" | "facebook";

function getAppOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_APP_ORIGIN ??
    (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000")
  );
}

function randomState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function authUrl(provider: Provider, state: string): string | null {
  const origin = getAppOrigin();
  const redirectUri = `${origin}/auth/callback/${provider}`;

  if (provider === "google") {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return null;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  if (provider === "github") {
    const clientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
    if (!clientId) return null;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "read:user user:email",
      state,
    });
    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  if (provider === "facebook") {
    const clientId = process.env.NEXT_PUBLIC_FACEBOOK_CLIENT_ID;
    if (!clientId) return null;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "email,public_profile",
      state,
    });
    return `https://www.facebook.com/v20.0/dialog/oauth?${params.toString()}`;
  }

  return null;
}

function ProviderButton({
  provider,
  label,
  icon,
}: {
  provider: Provider;
  label: string;
  icon: React.ReactNode;
}) {
  const enabled = useMemo(() => authUrl(provider, "x") !== null, [provider]);

  function onClick() {
    const state = randomState();
    sessionStorage.setItem(`oauth_state:${provider}`, state);
    const url = authUrl(provider, state);
    if (!url) return;
    window.location.href = url;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!enabled}
      className="flex h-11 w-full items-center justify-between rounded-2xl border border-[--card-border] bg-black/20 px-4 text-sm font-semibold text-white transition-colors hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="inline-flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10">
          {icon}
        </span>
        {label}
      </span>
      <LogIn className="h-4 w-4 text-[--muted]" />
    </button>
  );
}

export function LoginButtons() {
  return (
    <div className="space-y-3">
      <ProviderButton
        provider="google"
        label="Continue with Google"
        icon={<Globe className="h-4 w-4 text-[--accent]" />}
      />
      <ProviderButton
        provider="github"
        label="Continue with GitHub"
        icon={<Github className="h-4 w-4 text-white" />}
      />
      <ProviderButton
        provider="facebook"
        label="Continue with Facebook"
        icon={<span className="text-sm font-bold text-white">f</span>}
      />
      <p className="pt-2 text-xs text-[--muted]">
        Configure OAuth client IDs in <code className="rounded bg-black/30 px-1.5 py-0.5">frontend/.env</code>.
      </p>
    </div>
  );
}
