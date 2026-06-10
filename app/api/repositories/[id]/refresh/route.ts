import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { enqueueRepositoryRefresh } from "@/lib/repositories/service";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message: "Set DATABASE_URL and run Prisma migrations before refreshing repositories."
        }
      },
      { status: 503 }
    );
  }

  const { id } = await params;
  const job = await enqueueRepositoryRefresh(id);

  return NextResponse.json({
    jobId: job.id,
    status: job.status
  });
}

