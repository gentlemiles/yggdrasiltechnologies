import { NextResponse } from "next/server";
import { getDb, storeSettings } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { storeSettingsUpdateSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const rawBody = await request.json();
    const parsed = storeSettingsUpdateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid FX or store settings.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = getDb();

    const [updated] = await db
      .insert(storeSettings)
      .values({
        id: 1,
        usdToNgnRate: data.usdToNgnRate.toFixed(2),
        fxMarkupPct: data.fxMarkupPct.toFixed(2),
        defaultPreorderDepositPct: data.defaultPreorderDepositPct,
        whatsappPrimary: data.whatsappPrimary,
        whatsappSecondary: data.whatsappSecondary,
        updatedBy: authCheck.user.id,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: storeSettings.id,
        set: {
          usdToNgnRate: data.usdToNgnRate.toFixed(2),
          fxMarkupPct: data.fxMarkupPct.toFixed(2),
          defaultPreorderDepositPct: data.defaultPreorderDepositPct,
          whatsappPrimary: data.whatsappPrimary,
          whatsappSecondary: data.whatsappSecondary,
          updatedBy: authCheck.user.id,
          updatedAt: new Date(),
        },
      })
      .returning();

    return NextResponse.json({
      settings: {
        usdToNgnRate: Number(updated.usdToNgnRate),
        fxMarkupPct: Number(updated.fxMarkupPct),
        defaultPreorderDepositPct: updated.defaultPreorderDepositPct,
        whatsappPrimary: updated.whatsappPrimary,
        whatsappSecondary: updated.whatsappSecondary,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/settings failed:", error);
    return NextResponse.json({ error: "Failed to save FX & store settings." }, { status: 500 });
  }
}
