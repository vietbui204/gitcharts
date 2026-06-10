import { NextRequest, NextResponse } from "next/server";
import { processPendingSyncJobs } from "@/lib/sync/processor";

export async function GET(request: NextRequest) {
  const expectedSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!expectedSecret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 500 });
  }

  if (authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const processedJobs = await processPendingSyncJobs(5);

  return NextResponse.json({
    accepted: true,
    processed: processedJobs
  });
}
