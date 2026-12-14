"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

export function DroneShowreelPlayer() {
  const AERIAL_START_SEC = 2.2;
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  function seekToAerialOpening() {
    const video = videoRef.current;
    if (!video) return;
    if (video.duration && video.duration > AERIAL_START_SEC + 1 && video.currentTime < AERIAL_START_SEC) {
      video.currentTime = AERIAL_START_SEC;
    }
  }

  useEffect(() => {
    const video = videoRef.current;
    const el = containerRef.current;
    if (!video || !el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      video.pause();
      setPlaying(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused) {
          video
            .play()
            .then(() => setPlaying(true))
            .catch(() => setPlaying(false));
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [userPaused]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      setUserPaused(true);
      video.pause();
      setPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-hairline bg-canvas"
    >
      <div className="relative aspect-[16/9] w-full max-h-[600px] bg-surface-soft">
        <video
          ref={videoRef}
          src="/media/drone-showreel.mp4#t=2.2"
          muted={muted}
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={seekToAerialOpening}
          onTimeUpdate={() => {
            const v = videoRef.current;
            if (v && v.currentTime < 1.5 && v.duration > AERIAL_START_SEC + 1) {
              v.currentTime = AERIAL_START_SEC;
            }
          }}
          aria-label="Yggdrasil Technologies commercial DJI aerial showreel clip"
          className="h-full w-full object-cover"
        />

        {/* Subtle bottom gradient scrim strictly for legibility of cinema controls */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-canvas/90 via-canvas/35 to-transparent"
        />

        {/* Cinema HUD Bar */}
        <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-hairline bg-canvas/85 px-3 py-1.5 font-mono text-[11px] text-ink-body backdrop-blur-sm">
            <span
              className={`h-2 w-2 rounded-full ${playing ? "bg-accent" : "bg-ink-subtle"}`}
              aria-hidden="true"
            />
            <span>DJI AERIAL REEL // 4K COMMERCIAL FLIGHT UNIT</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause aerial showreel" : "Play aerial showreel"}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-hairline bg-canvas/90 px-3.5 font-mono text-xs font-medium text-ink backdrop-blur-sm transition-colors hover:border-accent/50 hover:text-accent"
            >
              {playing ? (
                <>
                  <Pause className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Play Reel</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute showreel" : "Mute showreel"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline bg-canvas/90 text-ink-body backdrop-blur-sm transition-colors hover:border-accent/50 hover:text-accent"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-accent" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
