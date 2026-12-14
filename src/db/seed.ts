import { config } from "dotenv";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import {
  adminAccounts,
  adminUsers,
  getDb,
  portfolioProjects,
  products,
  storeSettings,
} from "./index";
import { INITIAL_FX_RATE, loadSeedProductsFromCsv } from "../lib/catalog-data";
import { PORTFOLIO_SEED_PROJECTS } from "../lib/portfolio-seed-data";

config({ path: ".env.local" });
config({ path: ".env" });

async function seed() {
  const db = getDb();
  console.log("Yggdrasil Technologies Ltd — Starting idempotent database seed...");

  // 1. Seed Store FX Settings Singleton (id = 1)
  await db
    .insert(storeSettings)
    .values({
      id: 1,
      usdToNgnRate: INITIAL_FX_RATE.toFixed(2),
      fxMarkupPct: "0.00",
      defaultPreorderDepositPct: Number(process.env.DEFAULT_PREORDER_DEPOSIT_PCT || 50),
      whatsappPrimary: process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "2347071702277",
      whatsappSecondary: process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY || "2348026473300",
    })
    .onConflictDoNothing({ target: storeSettings.id });
  console.log(`✓ Store settings ensured (Base FX: ₦${INITIAL_FX_RATE} / $1)`);

  // 2. Seed 50 Gadgets + 50 Strictly PRE_ORDER_ONLY Automobiles from CSV
  const parsedProducts = loadSeedProductsFromCsv(INITIAL_FX_RATE);
  let insertedCount = 0;
  for (const item of parsedProducts) {
    const res = await db
      .insert(products)
      .values(item)
      .onConflictDoNothing({ target: products.sku })
      .returning({ id: products.id });
    if (res.length > 0) insertedCount++;
  }
  console.log(
    `✓ Catalog synced: ${parsedProducts.length} CSV SKUs verified (${insertedCount} newly inserted; all 50 cars locked to PRE_ORDER_ONLY)`
  );

  // 3. Seed 9 Curated Portfolio Case Studies
  let projectsInserted = 0;
  for (const proj of PORTFOLIO_SEED_PROJECTS) {
    const res = await db
      .insert(portfolioProjects)
      .values(proj)
      .onConflictDoNothing({ target: portfolioProjects.slug })
      .returning({ id: portfolioProjects.id });
    if (res.length > 0) projectsInserted++;
  }
  console.log(
    `✓ Portfolio projects synced: ${PORTFOLIO_SEED_PROJECTS.length} case studies verified (${projectsInserted} newly inserted)`
  );

  // 4. Provision Initial SUPER_ADMIN Account strictly from Environment Variables
  const adminEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  const adminName = process.env.ADMIN_SEED_NAME || "Jeremiah Ogunkunle";

  if (!adminEmail || !adminPassword || adminPassword.includes("REPLACE_WITH")) {
    console.warn(
      "⚠ ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD not configured in .env.local — skipping initial admin user seed."
    );
  } else {
    const existingAdmin = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, adminEmail))
      .limit(1);

    if (existingAdmin.length === 0) {
      const userId = crypto.randomUUID();
      const accountId = crypto.randomUUID();
      const hashedPassword = await hashPassword(adminPassword);

      await db.insert(adminUsers).values({
        id: userId,
        name: adminName,
        email: adminEmail,
        emailVerified: true,
        role: "SUPER_ADMIN",
        isActive: true,
      });

      await db.insert(adminAccounts).values({
        id: accountId,
        accountId: userId,
        providerId: "credential",
        userId,
        password: hashedPassword,
      });

      console.log(`✓ Provisioned SUPER_ADMIN account for ${adminEmail}`);
    } else {
      console.log(`✓ SUPER_ADMIN account already exists for ${adminEmail}`);
    }
  }

  console.log("Seed completed successfully.");
}

seed().catch((err) => {
  console.error("Database seed failed:", err);
  process.exit(1);
});
