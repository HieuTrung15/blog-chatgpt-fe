import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight text-white">Page not found</h1>
      <p className="text-sm text-[--muted]">The page you’re looking for doesn’t exist.</p>
      <Link
        href="/"
        className="inline-flex h-11 items-center justify-center rounded-full bg-[--accent] px-6 text-sm font-semibold text-black"
      >
        Go home
      </Link>
    </div>
  );
}

