import { NextResponse } from "next/server";
import discoveredData from "../../../data/discovered-repos.json";

export const dynamic = "force-static";

export async function GET() {
  return NextResponse.json(discoveredData, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
