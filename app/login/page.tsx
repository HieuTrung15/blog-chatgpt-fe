import Link from "next/link";

import { LoginButtons } from "../components/LoginButtons";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Login</h1>
        <p className="text-sm text-[--muted]">
          Use OAuth to sign in. Your account is created automatically on first login.
        </p>
      </div>

      <div className="rounded-3xl border border-[--card-border] bg-[--card-bg] p-6">
        <LoginButtons />
      </div>

      <p className="text-sm text-[--muted]">
        Prefer browsing?{" "}
        <Link href="/" className="font-semibold text-white underline">
          Go back home
        </Link>
        .
      </p>
    </div>
  );
}

