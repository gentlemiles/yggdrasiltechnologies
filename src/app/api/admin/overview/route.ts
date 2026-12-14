import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import {
  getDb,
  ordersAndPreorders,
  portfolioProjects,
  products,
  serviceInquiries,
  storeSettings,
} from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { getDefaultStoreSettings } from "@/lib/catalog-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const db = getDb();
    const [[settingsRow], allProducts, allOrders, allInquiries, allProjects] = await Promise.all([
      db.select().from(storeSettings).where(eq(storeSettings.id, 1)).limit(1),
      db.select().from(products).orderBy(asc(products.sku)),
      db.select().from(ordersAndPreorders).orderBy(desc(ordersAndPreorders.createdAt)).limit(150),
      db.select().from(serviceInquiries).orderBy(desc(serviceInquiries.createdAt)).limit(200),
      db.select().from(portfolioProjects).orderBy(asc(portfolioProjects.sortOrder)),
    ]);

    const defaults = getDefaultStoreSettings();
    const settings = settingsRow
      ? {
          usdToNgnRate: Number(settingsRow.usdToNgnRate),
          fxMarkupPct: Number(settingsRow.fxMarkupPct),
          defaultPreorderDepositPct: settingsRow.defaultPreorderDepositPct,
          whatsappPrimary: settingsRow.whatsappPrimary,
          whatsappSecondary: settingsRow.whatsappSecondary,
          updatedAt: settingsRow.updatedAt.toISOString(),
        }
      : defaults;

    return NextResponse.json({
      admin: {
        id: authCheck.user.id,
        name: authCheck.user.name,
        email: authCheck.user.email,
        role: authCheck.user.role,
      },
      settings,
      products: allProducts,
      orders: allOrders,
      inquiries: allInquiries,
      portfolioProjects: allProjects,
    });
  } catch (error) {
    console.error("GET /api/admin/overview failed:", error);
    return NextResponse.json(
      { error: "Failed to load admin operations snapshot." },
      { status: 500 }
    );
  }
}
