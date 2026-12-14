"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { COMPANY_INFO, PUBLIC_NAV_ITEMS, buildWhatsAppUrl } from "@/lib/site-config";
import { CircuitRootMark, CircuitRootTrace } from "@/components/brand/CircuitRootMark";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-canvas">
      <CircuitRootTrace className="pointer-events-none absolute -top-10 right-0 h-56 w-[520px] text-accent opacity-30" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Mission */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <CircuitRootMark size={40} />
              <div>
                <p className="font-display text-base font-bold tracking-wide text-ink uppercase">
                  {COMPANY_INFO.legalName}
                </p>
                <p className="font-mono text-xs text-accent">{COMPANY_INFO.rcNumber}</p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              Engineering sovereign African digital infrastructure, high-trust hardware and
              automobile sourcing, enterprise software, and commercial aerial production from Abuja
              to the continent.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface-soft px-3 py-2 font-mono text-xs text-ink-body">
              <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>{COMPANY_INFO.hqLocation}</span>
            </div>
          </div>

          {/* Column 2: Public Navigation (Immutable Order) */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">
              Platform
            </h2>
            <ul className="mt-4 space-y-2.5">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[32px] items-center gap-2 text-sm text-ink-body transition-colors hover:text-accent"
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="rounded-full border border-accent/30 bg-accent-tint px-2 py-0.5 font-mono text-[10px] text-accent">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Abuja Sales & Engineering Desk */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">
              Concierge Desk
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-body">
              <li>
                <a
                  href={buildWhatsAppUrl("Hello Yggdrasil Technologies, I need concierge assistance.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span className="font-mono text-xs">+234 707 170 2277</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(
                    "Hello Yggdrasil Technologies, contacting the secondary Abuja desk.",
                    true
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  <span className="font-mono text-xs">+234 802 647 3300</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-accent"
                >
                  <Mail className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  <span className="text-xs">{COMPANY_INFO.email}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Social Coordinates */}
          <div className="lg:col-span-2">
            <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">
              Network
            </h2>
            <ul className="mt-4 space-y-2.5">
              {COMPANY_INFO.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[32px] items-center gap-1.5 text-sm text-ink-body transition-colors hover:text-accent"
                  >
                    <span>{s.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Telemetry & Legal Bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-hairline pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.legalName} ({COMPANY_INFO.rcNumber}). Built in
            Abuja for Africa.
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              Abuja Hub Active
            </span>
            <span aria-hidden="true" className="text-hairline-strong">
              |
            </span>
            <span>Press ⌘K to jump</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
