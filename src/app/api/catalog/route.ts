import { NextResponse } from "next/server";
import { getLiveCatalogSnapshot } from "@/lib/catalog-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getLiveCatalogSnapshot();
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("GET /api/catalog failed:", error);
    return NextResponse.json(
      { error: "Unable to load catalog snapshot right now." },
      { status: 500 }
    );
  }
}
