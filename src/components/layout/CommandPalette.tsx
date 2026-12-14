"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Car,
  Code2,
  Cpu,
  MessageSquare,
  Search,
  Server,
  ShoppingBag,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { PUBLIC_NAV_ITEMS, buildWhatsAppUrl } from "@/lib/site-config";
import { cn } from "@/lib/cn";

interface CommandAction {
  id: string;
  group: "Navigate" | "Actions";
  title: string;
  subtitle: string;
  keywords: string;
  href?: string;
  externalUrl?: string;
  icon: typeof ShoppingBag;
}

const ROUTE_ICONS: Record<string, typeof ShoppingBag> = {
  "/": ShoppingBag,
  "/solutions": Code2,
  "/drones": Video,
  "/portfolio": Sparkles,
  "/datacenter": Server,
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const actions = useMemo<CommandAction[]>(() => {
    const navActions: CommandAction[] = PUBLIC_NAV_ITEMS.map((item) => ({
      id: `route-${item.href}`,
      group: "Navigate",
      title: item.label,
      subtitle: item.shortDesc,
      keywords: `${item.label} ${item.shortDesc} ${item.href}`,
      href: item.href,
      icon: ROUTE_ICONS[item.href] || Cpu,
    }));

    const quickActions: CommandAction[] = [
      {
        id: "action-auto-concierge",
        group: "Actions",
        title: "Automobile Pre-Order Concierge",
        subtitle: "Source foreign-used or brand-new vehicles with VIN verification",
        keywords: "cars automobile suv sedan toyota lexus mercedes pre-order sourcing",
        href: "/#automobiles",
        icon: Car,
      },
      {
        id: "action-it-quote",
        group: "Actions",
        title: "Launch IT Project Scope Builder",
        subtitle: "Configure web, mobile, or enterprise systems brief",
        keywords: "it solutions web mobile app consultancy quote builder architecture",
        href: "/solutions#scope-builder",
        icon: Code2,
      },
      {
        id: "action-drone-book",
        group: "Actions",
        title: "Book Commercial Drone Flight",
        subtitle: "Aerial cinematography, construction survey & event coverage",
        keywords: "drone aerial videography survey dji abuja booking",
        href: "/drones#flight-booking",
        icon: Video,
      },
      {
        id: "action-dc-waitlist",
        group: "Actions",
        title: "Join Africa-First Datacenter Waitlist",
        subtitle: "Colocation reservations, sovereign cloud & investor inquiries",
        keywords: "datacenter colocation cloud investor africa nigeria abuja",
        href: "/datacenter#waitlist",
        icon: Server,
      },
      {
        id: "action-whatsapp",
        group: "Actions",
        title: "Message Yggdrasil Concierge on WhatsApp",
        subtitle: "Direct Abuja sales & engineering desk (+234 707 170 2277)",
        keywords: "whatsapp chat support sales phone abuja concierge",
        externalUrl: buildWhatsAppUrl(
          "Hello Yggdrasil Technologies, I would like assistance from your Abuja concierge desk."
        ),
        icon: MessageSquare,
      },
    ];

    return [...navActions, ...quickActions];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  function executeAction(action: CommandAction) {
    onClose();
    if (action.externalUrl) {
      window.open(action.externalUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (action.href) {
      router.push(action.href);
    }
  }

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        executeAction(filtered[selectedIndex]);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command Navigation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-hairline-strong bg-surface-soft shadow-2xl"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to Shop, Automobiles, IT Solutions, Drones, Portfolio, Datacenter..."
                aria-label="Search routes and actions"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-surface-card text-ink-muted transition-colors hover:border-hairline-strong hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[58vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-ink">No matching route or action</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Try searching for &ldquo;Phones&rdquo;, &ldquo;Cars&rdquo;, &ldquo;Drones&rdquo;,
                    &ldquo;Portfolio&rdquo;, or &ldquo;Datacenter&rdquo;.
                  </p>
                </div>
              ) : (
                <ul role="listbox" className="space-y-1">
                  {filtered.map((action, index) => {
                    const Icon = action.icon;
                    const isSelected = index === selectedIndex;
                    return (
                      <li key={action.id} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onMouseEnter={() => setSelectedIndex(index)}
                          onClick={() => executeAction(action)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors",
                            isSelected
                              ? "bg-surface-elevated text-ink ring-1 ring-accent/40"
                              : "text-ink-body hover:bg-surface-card"
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={cn(
                                "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                                isSelected
                                  ? "border-accent/40 bg-accent-tint text-accent"
                                  : "border-hairline bg-surface-card text-ink-muted"
                              )}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-semibold text-ink">
                                  {action.title}
                                </span>
                                <span className="rounded-sm border border-hairline px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                                  {action.group}
                                </span>
                              </div>
                              <p className="truncate text-xs text-ink-muted">{action.subtitle}</p>
                            </div>
                          </div>
                          <ArrowRight
                            className={cn(
                              "h-4 w-4 shrink-0 transition-transform",
                              isSelected ? "translate-x-0.5 text-accent" : "text-ink-subtle"
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Keyboard Footer */}
            <div className="flex items-center justify-between border-t border-hairline bg-canvas/70 px-4 py-2.5 font-mono text-[11px] text-ink-subtle">
              <div className="flex items-center gap-3">
                <span>
                  <kbd className="rounded border border-hairline bg-surface-card px-1.5 py-0.5 text-ink-muted">
                    ↑↓
                  </kbd>{" "}
                  navigate
                </span>
                <span>
                  <kbd className="rounded border border-hairline bg-surface-card px-1.5 py-0.5 text-ink-muted">
                    ↵
                  </kbd>{" "}
                  open
                </span>
              </div>
              <span>
                <kbd className="rounded border border-hairline bg-surface-card px-1.5 py-0.5 text-ink-muted">
                  ESC
                </kbd>{" "}
                close
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
