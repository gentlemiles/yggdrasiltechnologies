"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { ArrowDown, Pause, Play, X } from "lucide-react";
import { COMPANY_INFO } from "@/lib/site-config";
import { cn } from "@/lib/cn";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface MaskRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Staggered clip-path mask reveal inspired by Dennis Snellenberg / Locomotive motion pacing.
 * Immediately renders content without movement under `prefers-reduced-motion`.
 */
export function MaskReveal({ children, delay = 0, className }: MaskRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div
        initial={{ y: "100%", opacity: 0.01 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Tactile subtle magnetic pull (<= 8px) active strictly on pointer-fine desktop devices.
 */
export function MagneticButton({ children, className, strength = 6 }: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24 });
  const springY = useSpring(y, { stiffness: 320, damping: 24 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReduced || !ref.current) return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(Math.max(-strength, Math.min(strength, relX * strength)));
    y.set(Math.max(-strength, Math.min(strength, relY * strength)));
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

interface SpringDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
}

/**
 * Emil Kowalski / Rauno Freiberg spring-physics slide-over drawer.
 * Shared across Shopping Cart, Automobile Pre-Order Concierge, and Case-Study modals.
 */
export function SpringDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-lg",
}: SpringDrawerProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.aside
            initial={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : { type: "spring", stiffness: 360, damping: 34, mass: 0.85 }
            }
            className={cn(
              "relative z-10 flex h-full w-full flex-col border-l border-hairline-strong bg-surface-soft shadow-2xl",
              widthClass
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
                {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface-card text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

            {footer && (
              <div className="border-t border-hairline bg-canvas/80 px-5 py-4 sm:px-6">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ArchitecturalFrameProps {
  children: ReactNode;
  showSocialRail?: boolean;
  showScrollCue?: boolean;
  scrollTargetId?: string;
  className?: string;
}

/**
 * Framed Dark Canvas honoring Yggdrasil's structural reference DNA:
 * Rounded obsidian viewport container with subtle luminous top hairline,
 * optional left vertical social rail, and vertical scroll indicator.
 */
export function ArchitecturalFrame({
  children,
  showSocialRail = false,
  showScrollCue = false,
  scrollTargetId,
  className,
}: ArchitecturalFrameProps) {
  return (
    <div className={cn("architectural-frame relative overflow-hidden", className)}>
      {showSocialRail && (
        <aside
          aria-label="Founder Social Coordinates"
          className="absolute inset-y-0 left-0 z-20 hidden w-12 flex-col items-center justify-center gap-6 border-r border-hairline/70 bg-canvas/50 lg:flex"
        >
          {COMPANY_INFO.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] tracking-[0.2em] text-ink-subtle uppercase transition-colors hover:text-accent [writing-mode:vertical-rl] rotate-180"
            >
              {s.label}
            </a>
          ))}
        </aside>
      )}

      <div className={cn(showSocialRail && "lg:pl-12")}>{children}</div>

      {showScrollCue && (
        <div className="pointer-events-auto absolute right-5 bottom-5 z-20 hidden items-center gap-2 lg:flex">
          <a
            href={scrollTargetId ? `#${scrollTargetId}` : "#"}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-ink-muted uppercase backdrop-blur-sm transition-colors hover:border-accent/40 hover:text-accent"
          >
            <span>Scroll</span>
            <ArrowDown className="h-3 w-3 text-accent" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}

export interface KineticBeat {
  text: string;
  durationMs: number;
  tone: "pop" | "slide" | "lock";
  caption: string;
}

export const PORTFOLIO_KINETIC_BEATS: readonly KineticBeat[] = [
  {
    text: "Hire Me!!!!!!",
    durationMs: 2100,
    tone: "pop",
    caption: "01 / SIGNAL",
  },
  {
    text: "Make I Chop abeg",
    durationMs: 2700,
    tone: "slide",
    caption: "02 / REALITY",
  },
  {
    text: "I'm Him",
    durationMs: 3100,
    tone: "lock",
    caption: "03 / VERDICT",
  },
] as const;

interface KineticHeadlineProps {
  beats?: readonly KineticBeat[];
  className?: string;
}

/**
 * Precision-choreographed sequential kinetic hero typography with fixed min-height (zero CLS),
 * hover-pause, click-to-advance, explicit pause button, and prefers-reduced-motion fallback.
 */
export function KineticHeadline({
  beats = PORTFOLIO_KINETIC_BEATS,
  className,
}: KineticHeadlineProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  const isRunning = !prefersReduced && !paused && !hovered;
  const activeBeat = beats[index] ?? beats[0];

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % beats.length);
    }, activeBeat.durationMs);
    return () => window.clearTimeout(timer);
  }, [index, isRunning, activeBeat.durationMs, beats.length]);

  function advance() {
    setIndex((prev) => (prev + 1) % beats.length);
  }

  return (
    <div
      className={cn("select-none", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-tint px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {activeBeat.caption}
        </span>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? "Resume kinetic headline sequence" : "Pause kinetic headline sequence"}
          className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-hairline bg-surface-card px-2.5 font-mono text-[11px] text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink"
        >
          {paused ? (
            <Play className="h-3 w-3 text-accent" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3 text-ink-muted" aria-hidden="true" />
          )}
          <span>{paused ? "Resume" : "Pause"}</span>
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Headline sequence">
          {beats.map((b, i) => (
            <button
              key={b.text}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show beat ${i + 1}: ${b.text}`}
              onClick={() => setIndex(i)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === index ? "w-6 bg-accent" : "w-2 bg-hairline-strong hover:bg-ink-subtle"
              )}
            />
          ))}
        </div>
      </div>

      {/* Fixed min-height semantic h1 container prevents Cumulative Layout Shift across all 3 beats */}
      <h1 className="m-0">
        <button
          type="button"
          onClick={advance}
          title="Click to advance sequence"
          className="group relative block min-h-[5.5rem] w-full cursor-pointer text-left sm:min-h-[6.75rem] lg:min-h-[8rem]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeBeat.text}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : activeBeat.tone === "pop"
                    ? { y: "65%", opacity: 0, scale: 0.94 }
                    : activeBeat.tone === "slide"
                      ? { x: -28, opacity: 0 }
                      : { y: "100%", opacity: 0, letterSpacing: "0.04em" }
              }
              animate={
                prefersReduced
                  ? { opacity: 1 }
                  : activeBeat.tone === "pop"
                    ? { y: "0%", opacity: 1, scale: 1 }
                    : activeBeat.tone === "slide"
                      ? { x: 0, opacity: 1 }
                      : { y: "0%", opacity: 1, letterSpacing: "-0.035em" }
              }
              exit={prefersReduced ? { opacity: 1 } : { y: "-55%", opacity: 0 }}
              transition={
                prefersReduced
                  ? { duration: 0.01 }
                  : activeBeat.tone === "pop"
                    ? { type: "spring", stiffness: 460, damping: 22 }
                    : activeBeat.tone === "slide"
                      ? { duration: 0.42, ease: EDITORIAL_EASE }
                      : { duration: 0.48, ease: [0.16, 1, 0.3, 1] }
              }
              className="block font-display text-4xl leading-[1.02] font-bold tracking-[-0.035em] text-ink sm:text-6xl lg:text-7xl"
            >
              <span className="relative inline-block">
                {activeBeat.text}
                {activeBeat.tone === "lock" && (
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.45, delay: 0.14, ease: EDITORIAL_EASE }}
                    className="mt-2 block h-1.5 w-full origin-left rounded-full bg-accent shadow-[0_0_24px_rgba(250,204,21,0.55)]"
                  />
                )}
              </span>
            </motion.span>
          </AnimatePresence>
        </button>
      </h1>
    </div>
  );
}
