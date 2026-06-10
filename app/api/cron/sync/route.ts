import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const expectedSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!expectedSecret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured" }, { status: 500 });
  }

  if (authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    accepted: true,
    enqueued: [],
    note: "Cron sync skeleton is ready. Wire this route to the sync_jobs table after database connection is configured."
  });
}

