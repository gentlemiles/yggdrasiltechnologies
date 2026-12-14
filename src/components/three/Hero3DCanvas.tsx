"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { FEATURE_FLAGS } from "@/lib/site-config";
import { cn } from "@/lib/cn";
import { Hero3DFallback, type Hero3DVariant } from "./Hero3DFallback";

const LazyHero3DSceneInner = dynamic(() => import("./Hero3DSceneInner"), {
  ssr: false,
  loading: () => <Hero3DFallback statusLabel="LOADING 3D ENGINE" />,
});

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

interface Hero3DCanvasProps {
  variant?: Hero3DVariant;
  className?: string;
  label?: string;
}

/**
 * Modular, viewport-aware, zero-FCP-blocking 3D engine wrapper governed by [3D_ENGINE_MODE].
 * - Code-split via `next/dynamic(..., { ssr: false })`
 * - Pauses rendering off-screen via IntersectionObserver
 * - Automatically degrades to crisp SVG artwork under `prefers-reduced-motion` or unsupported WebGL
 */
export function Hero3DCanvas({
  variant = "monolith",
  className,
  label = "Interactive 3D architectural hardware canvas",
}: Hero3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasMounted, setHasMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasEnteredOnce, setHasEnteredOnce] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setHasMounted(true);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(media.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    media.addEventListener("change", onMotionChange);

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    setIsMobile(mobileQuery.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mobileQuery.addEventListener("change", onMobileChange);

    setWebglReady(detectWebGLSupport());

    return () => {
      media.removeEventListener("change", onMotionChange);
      mobileQuery.removeEventListener("change", onMobileChange);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setIsVisible(visible);
        if (visible) setHasEnteredOnce(true);
      },
      { rootMargin: "120px 0px", threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canRender3D =
    hasMounted &&
    hasEnteredOnce &&
    webglReady &&
    !prefersReduced &&
    FEATURE_FLAGS.threeEngineMode === "R3F_LIGHTWEIGHT";

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      className={cn(
        "relative h-[320px] w-full overflow-hidden rounded-xl border border-hairline bg-canvas bg-circuit-grid sm:h-[380px] lg:h-[430px]",
        className
      )}
    >
      {/* Subtle architectural rim-light spotlight behind the 3D canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(250,204,21,0.14),rgba(17,17,19,0.2)_48%,transparent_75%)]"
      />
      {canRender3D ? (
        <>
          <LazyHero3DSceneInner
            variant={variant}
            isVisible={isVisible}
            paused={paused}
            mobile={isMobile}
          />
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <span className="rounded-md border border-hairline bg-canvas/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase backdrop-blur-sm">
              {variant === "datacenter" ? "R3F // CIRCUIT-ROOT TOPOLOGY" : "R3F // MONOLITH ENGINE"}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Resume 3D motion" : "Pause 3D motion"}
              className="pointer-events-auto inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-hairline bg-canvas/90 px-2.5 font-mono text-[10px] tracking-[0.1em] text-ink-body uppercase backdrop-blur-sm transition-colors hover:border-accent/40 hover:text-accent"
            >
              {paused ? (
                <Play className="h-3 w-3 text-accent" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3 text-ink-muted" aria-hidden="true" />
              )}
              <span>{paused ? "Play" : "Pause"}</span>
            </button>
          </div>
        </>
      ) : (
        <Hero3DFallback
          variant={variant}
          statusLabel={
            prefersReduced
              ? "REDUCED MOTION — STATIC MODE"
              : !hasMounted || !hasEnteredOnce
                ? "INITIALIZING VIEWPORT"
                : "STATIC VECTOR FALLBACK"
          }
        />
      )}
    </div>
  );
}
