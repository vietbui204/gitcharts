import { NextResponse } from "next/server";
import { getTrackedRepositories } from "@/lib/dashboard-data";

export async function GET() {
  const repositories = await getTrackedRepositories();

  return NextResponse.json({ repositories });
}
