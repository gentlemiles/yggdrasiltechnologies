import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, portfolioProjects } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { portfolioProjectUpsertSchema } from "@/lib/validators";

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
    const parsed = portfolioProjectUpsertSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project update.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = getDb();
    const [updated] = await db
      .update(portfolioProjects)
      .set({
        title: data.title,
        category: data.category,
        summary: data.summary,
        stackTags: data.stackTags,
        liveUrl: data.liveUrl || null,
        repoUrl: data.repoUrl || null,
        caseStudyMd: data.caseStudyMd,
        thumbnailUrl: data.thumbnailUrl,
        isFeatured: data.isFeatured,
        sortOrder: data.sortOrder,
        updatedAt: new Date(),
      })
      .where(eq(portfolioProjects.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    return NextResponse.json({ project: updated });
  } catch (error) {
    console.error("PATCH /api/admin/portfolio/[id] failed:", error);
    return NextResponse.json({ error: "Failed to update project." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { id } = await context.params;
    const db = getDb();
    const [deleted] = await db
      .delete(portfolioProjects)
      .where(eq(portfolioProjects.id, id))
      .returning({ id: portfolioProjects.id });

    if (!deleted) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted.id });
  } catch (error) {
    console.error("DELETE /api/admin/portfolio/[id] failed:", error);
    return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
  }
}
