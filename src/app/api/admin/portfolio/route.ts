import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { getDb, portfolioProjects } from "@/db";
import { requireAdminSession } from "@/lib/auth";
import { portfolioProjectUpsertSchema } from "@/lib/validators";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(portfolioProjects)
      .orderBy(asc(portfolioProjects.sortOrder));
    return NextResponse.json({ projects: rows });
  } catch (error) {
    console.error("GET /api/admin/portfolio failed:", error);
    return NextResponse.json({ error: "Failed to load portfolio projects." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authCheck = await requireAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const rawBody = await request.json();
    const parsed = portfolioProjectUpsertSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid portfolio project.", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = getDb();
    const [created] = await db
      .insert(portfolioProjects)
      .values({
        slug: data.slug ? slugify(data.slug) : slugify(data.title),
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
      })
      .returning();

    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/portfolio failed:", error);
    return NextResponse.json({ error: "Failed to create portfolio project." }, { status: 500 });
  }
}
