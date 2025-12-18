"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Me } from "../lib/auth";
import { fetchMe } from "../lib/auth";

export function UserMenu() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    fetchMe().then((u) => {
      if (!cancelled) setMe(u);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (me === undefined) {
    return (
      <div className="h-10 w-24 animate-pulse rounded-full border border-[--card-border] bg-[--card-bg]" />
    );
  }

  if (!me) {
    return (
      <Link
        href="/login"
        className="inline-flex h-10 items-center justify-center rounded-full border border-[--card-border] bg-[--card-bg] px-4 text-sm font-semibold text-white transition-colors hover:border-white/20"
      >
        Login
      </Link>
    );
  }

  return (
    <Link
      href="/dashboard"
      className="inline-flex h-10 items-center gap-2 rounded-full border border-[--card-border] bg-[--card-bg] px-3 text-sm font-semibold text-white transition-colors hover:border-white/20"
      title={me.email}
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
        {me.name.slice(0, 1).toUpperCase()}
      </span>
      <span className="hidden max-w-[12ch] truncate sm:block">{me.name}</span>
      <span className="hidden rounded-full border border-[--card-border] bg-black/20 px-2 py-1 text-[10px] font-semibold text-[--muted] sm:block">
        {me.role}
      </span>
    </Link>
  );
}

