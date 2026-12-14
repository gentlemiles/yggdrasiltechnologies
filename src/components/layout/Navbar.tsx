"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Command, Menu, MessageSquare, X } from "lucide-react";
import { PUBLIC_NAV_ITEMS, COMPANY_INFO, buildWhatsAppUrl } from "@/lib/site-config";
import { CircuitRootMark } from "@/components/brand/CircuitRootMark";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { cn } from "@/lib/cn";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Admin portal uses its own isolated operations chrome
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-hairline bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Lockup */}
          <Link
            href="/"
            className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-lg pr-2 transition-opacity hover:opacity-95"
            aria-label="Yggdrasil Technologies Ltd — Home"
          >
            <CircuitRootMark
              size={36}
              className="transition-transform duration-200 group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm font-bold tracking-[0.06em] text-ink uppercase">
                YGGDRASIL
              </span>
              <span className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
                {COMPANY_INFO.rcNumber}
              </span>
            </div>
          </Link>

          {/* Desktop Public Navigation — Strict Immutable Order: Shop -> IT Solutions -> Drones -> Portfolio -> Datacenter */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive ? "text-ink" : "text-ink-muted hover:text-ink"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="ygg-nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-accent/35 bg-surface-card"
                    />
                  )}
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isActive ? "bg-accent" : "bg-accent/60"
                      )}
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command navigation (Ctrl+K or Cmd+K)"
              className="hidden min-h-[40px] items-center gap-2.5 rounded-lg border border-hairline bg-surface-card px-3 text-xs font-medium text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink sm:inline-flex"
            >
              <Command className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Quick Jump</span>
              <kbd className="rounded-sm border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
                ⌘K
              </kbd>
            </button>

            <a
              href={buildWhatsAppUrl(
                "Hello Yggdrasil Technologies Ltd, I'm reaching out from yggdrasiltechnologies.com."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-[40px] items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-all hover:-translate-y-px hover:bg-accent-bright active:scale-[0.98] md:inline-flex"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Concierge</span>
            </a>

            {/* Mobile Command Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search site"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline bg-surface-card text-ink-muted transition-colors hover:text-ink sm:hidden"
            >
              <Command className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline bg-surface-card text-ink transition-colors hover:border-hairline-strong lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile Navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-hairline bg-surface-soft lg:hidden"
            >
              <div className="mx-auto max-w-7xl space-y-1.5 px-4 py-4 sm:px-6">
                {PUBLIC_NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex min-h-[48px] items-center justify-between rounded-xl border px-4 py-3 transition-colors",
                        isActive
                          ? "border-accent/40 bg-surface-card text-ink"
                          : "border-transparent bg-transparent text-ink-body hover:border-hairline hover:bg-surface-card"
                      )}
                    >
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="rounded-full bg-accent-tint px-2 py-0.5 font-mono text-[10px] font-medium text-accent uppercase">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-ink-muted">{item.shortDesc}</p>
                      </div>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                      )}
                    </Link>
                  );
                })}

                <div className="pt-3">
                  <a
                    href={buildWhatsAppUrl(
                      "Hello Yggdrasil Technologies Ltd, I'd like to speak with your Abuja desk."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-bright"
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    <span>WhatsApp Concierge Desk</span>
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
