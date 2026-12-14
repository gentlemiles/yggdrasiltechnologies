import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, ordersAndPreorders } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { orderAdminPatchSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { id } = await context.params;
    const rawBody = await request.json();
    const parsed = orderAdminPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order update.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(ordersAndPreorders)
      .set({
        ...(parsed.data.paymentStatus ? { paymentStatus: parsed.data.paymentStatus } : {}),
        ...(parsed.data.fulfillmentStatus
          ? { fulfillmentStatus: parsed.data.fulfillmentStatus }
          : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(ordersAndPreorders.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/admin/orders/[id] failed:", error);
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}
