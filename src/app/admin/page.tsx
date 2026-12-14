import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { ArrowLeft, Database } from "lucide-react";
import {
  getDb,
  ordersAndPreorders,
  portfolioProjects,
  products,
  serviceInquiries,
  storeSettings,
} from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { getDefaultStoreSettings, isDatabaseConfigured } from "@/lib/catalog-data";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-16">
        <div className="rounded-2xl border border-hairline bg-surface-soft p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/35 bg-accent-tint text-accent">
            <Database className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 font-mono text-xs tracking-wider text-accent uppercase">
            Database Bootstrap Required
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink">
            Connect Neon PostgreSQL to Activate /admin
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Better Auth sessions and live CRUD mutations require a live PostgreSQL connection string
            in <code className="font-mono text-accent">.env.local</code>.
          </p>
          <pre className="mt-5 overflow-x-auto rounded-xl border border-hairline bg-canvas p-4 font-mono text-xs text-ink-body">
{`cp .env.example .env.local
# Set DATABASE_URL, BETTER_AUTH_SECRET, ADMIN_SEED_EMAIL & ADMIN_SEED_PASSWORD
pnpm db:push
pnpm db:seed`}
          </pre>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-bright"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Public Storefront</span>
          </Link>
        </div>
      </div>
    );
  }

  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    redirect("/admin/login");
  }

  const db = getDb();
  const [[settingsRow], allProducts, allOrders, allInquiries, allProjects] = await Promise.all([
    db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1),
    db.select().from(products).orderBy(asc(products.sku)),
    db.select().from(ordersAndPreorders).orderBy(desc(ordersAndPreorders.createdAt)).limit(150),
    db.select().from(serviceInquiries).orderBy(desc(serviceInquiries.createdAt)).limit(200),
    db.select().from(portfolioProjects).orderBy(asc(portfolioProjects.sortOrder)),
  ]);

  const defaults = getDefaultStoreSettings();
  const initialSettings = settingsRow
    ? {
        usdToNgnRate: Number(settingsRow.usdToNgnRate),
        fxMarkupPct: Number(settingsRow.fxMarkupPct),
        defaultPreorderDepositPct: settingsRow.defaultPreorderDepositPct,
        whatsappPrimary: settingsRow.whatsappPrimary,
        whatsappSecondary: settingsRow.whatsappSecondary,
        updatedAt: settingsRow.updatedAt.toISOString(),
      }
    : defaults;

  return (
    <AdminDashboardClient
      admin={{
        name: authCheck.user.name,
        email: authCheck.user.email,
        role: String(authCheck.user.role || "OPS_ADMIN"),
      }}
      initialSettings={initialSettings}
      initialProducts={allProducts}
      initialOrders={allOrders}
      initialInquiries={allInquiries}
      initialProjects={allProjects}
    />
  );
}
