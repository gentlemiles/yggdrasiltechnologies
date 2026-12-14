import { NextResponse } from "next/server";
import { getPortfolioProjectsSnapshot } from "@/lib/catalog-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getPortfolioProjectsSnapshot();
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    console.error("GET /api/portfolio failed:", error);
    return NextResponse.json({ error: "Unable to load portfolio projects." }, { status: 500 });
  }
}
