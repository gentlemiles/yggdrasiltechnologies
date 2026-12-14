import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, serviceInquiries } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { inquiryAdminPatchSchema } from "@/lib/validators";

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
    const parsed = inquiryAdminPatchSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid inquiry update.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(serviceInquiries)
      .set({
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(serviceInquiries.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ inquiry: updated });
  } catch (error) {
    console.error("PATCH /api/admin/inquiries/[id] failed:", error);
    return NextResponse.json({ error: "Failed to update inquiry." }, { status: 500 });
  }
}
