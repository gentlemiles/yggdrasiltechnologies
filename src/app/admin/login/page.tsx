"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { CircuitRootMark } from "@/components/brand/CircuitRootMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.error) {
        setErrorMsg(res.error.message || "Invalid staff credentials.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach authentication service. Verify DATABASE_URL & Better Auth.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas bg-circuit-grid px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface-soft p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <CircuitRootMark size={38} />
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-accent uppercase">
              Authorized Staff Only
            </p>
            <h1 className="font-display text-xl font-bold text-ink">
              Yggdrasil Operations Login
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
          Sign in with your provisioned Better Auth staff credentials to control live FX pricing,
          catalog inventory, orders, and concierge pipelines.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-xs text-ink-muted">
              Staff Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yggdrasiltechnologies.com"
              className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-xs text-ink-muted">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="min-h-[44px] w-full rounded-lg border border-hairline bg-surface-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-xs text-danger"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-all hover:bg-accent-bright disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            <span>Authenticate Session</span>
          </button>
        </form>

        <div className="mt-6 border-t border-hairline pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Public Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
