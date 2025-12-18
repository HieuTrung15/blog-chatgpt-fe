import Link from "next/link";

export function Footer() {
  const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000").replace(/\/+$/, "");
  return (
    <footer className="border-t border-[--card-border] bg-black/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-[--muted] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} Blog Community</p>
        <div className="flex items-center gap-4">
          <Link href="/categories" className="hover:text-white">
            Categories
          </Link>
          <Link href="/dashboard" className="hover:text-white">
            Dashboard
          </Link>
          <a
            href={`${apiBase}/docs`}
            className="hover:text-white"
            target="_blank"
            rel="noreferrer"
          >
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
}
