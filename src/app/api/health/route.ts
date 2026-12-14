import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "yggdrasil-technologies",
    rc: "9111368",
    timestamp: new Date().toISOString(),
  });
}
