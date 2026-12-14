import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-accent/35 bg-accent-tint text-accent">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-5 font-mono text-xs tracking-[0.16em] text-accent uppercase">
        HTTP 404 // ROUTE UNMAPPED
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
        Signal Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        The requested route does not exist or is scheduled for deployment in an upcoming build
        milestone. Use the navigation bar or press <kbd className="rounded border border-hairline bg-surface-card px-1.5 py-0.5 font-mono text-xs text-accent">⌘K</kbd> to jump cleanly.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-bright"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Return to Yggdrasil Hub</span>
      </Link>
    </div>
  );
}
