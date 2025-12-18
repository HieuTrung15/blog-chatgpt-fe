import Link from "next/link";

import { UserMenu } from "./UserMenu";

function NavPill({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-full px-3 py-2 text-sm font-medium text-[--muted] transition-colors hover:text-white"
    >
      {children}
    </Link>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[--card-border] bg-black/20 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[--accent] text-black">
            b
          </span>
          Blog Community
        </Link>

        <nav className="hidden items-center rounded-full border border-[--card-border] bg-[--card-bg] px-1 md:flex">
          <NavPill href="/">Home</NavPill>
          <NavPill href="/categories">Categories</NavPill>
          <NavPill href="/dashboard">Dashboard</NavPill>
          <NavPill href="/admin">Admin</NavPill>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

