import Image from "next/image";
import { cn } from "@/lib/cn";

interface CircuitRootMarkProps {
  size?: number;
  className?: string;
}

export function CircuitRootMark({ size = 34, className }: CircuitRootMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full border border-accent/35 bg-surface-soft p-1",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src="/brand/logo-mark.svg"
        alt="Yggdrasil Technologies Circuit Root emblem"
        width={size - 6}
        height={size - 6}
        className="h-full w-full object-contain"
        priority
      />
    </span>
  );
}

/**
 * Pure vector Circuit Root PCB trace ornament for architectural framing and section dividers.
 * Zero external image payload; strictly decorative (`aria-hidden`).
 */
export function CircuitRootTrace({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M0 120H148L188 80H310L348 118H466L504 80H640"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.28"
      />
      <path
        d="M40 200H180L224 156H356L396 196H554"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.18"
      />
      <path
        d="M96 42H244L282 80M310 80L348 42H512"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.18"
      />
      <circle cx="148" cy="120" r="4" fill="currentColor" fillOpacity="0.55" />
      <circle cx="310" cy="80" r="4" fill="currentColor" fillOpacity="0.7" />
      <circle cx="466" cy="118" r="4" fill="currentColor" fillOpacity="0.55" />
      <circle cx="224" cy="156" r="3.5" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.25" />
      <circle cx="396" cy="196" r="3.5" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.25" />
      <circle cx="512" cy="42" r="3.5" fill="currentColor" fillOpacity="0.4" />
    </svg>
  );
}
