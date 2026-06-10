import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type SyncJobType =
  | "initial_sync"
  | "repo_metadata_sync"
  | "activity_sync"
  | "issue_sync"
  | "pull_request_sync"
  | "commit_sync"
  | "workflow_sync"
  | "snapshot_sync"
  | "webhook_reconcile";

export type EnqueueSyncJobInput = {
  repositoryId?: string;
  jobType: SyncJobType;
  priority?: number;
  dedupeKey?: string;
  metadata?: Prisma.InputJsonObject;
  scheduledFor?: Date;
};

export async function enqueueSyncJob({
  repositoryId,
  jobType,
  priority = 50,
  dedupeKey,
  metadata,
  scheduledFor = new Date()
}: EnqueueSyncJobInput) {
  if (dedupeKey) {
    return prisma.syncJob.upsert({
      where: { dedupeKey },
      create: {
        repositoryId,
        jobType,
        priority,
        dedupeKey,
        metadataJson: metadata,
        scheduledFor
      },
      update: {
        priority,
        metadataJson: metadata,
        scheduledFor,
        status: "pending",
        errorMessage: null
      }
    });
  }

  return prisma.syncJob.create({
    data: {
      repositoryId,
      jobType,
      priority,
      metadataJson: metadata,
      scheduledFor
    }
  });
}

export async function claimPendingSyncJobs(limit = 10) {
  const jobs = await prisma.syncJob.findMany({
    where: {
      status: "pending",
      scheduledFor: {
        lte: new Date()
      }
    },
    orderBy: [{ priority: "asc" }, { scheduledFor: "asc" }, { createdAt: "asc" }],
    take: limit
  });

  if (jobs.length === 0) {
    return [];
  }

  const jobIds = jobs.map((job) => job.id);

  await prisma.syncJob.updateMany({
    where: {
      id: {
        in: jobIds
      },
      status: "pending"
    },
    data: {
      status: "running",
      startedAt: new Date(),
      attemptCount: {
        increment: 1
      }
    }
  });

  return prisma.syncJob.findMany({
    where: {
      id: {
        in: jobIds
      }
    }
  });
}

export async function completeSyncJob(jobId: string) {
  return prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: "succeeded",
      finishedAt: new Date(),
      errorMessage: null
    }
  });
}

export async function failSyncJob(jobId: string, error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown sync job failure";

  const job = await prisma.syncJob.findUnique({
    where: { id: jobId },
    select: { attemptCount: true, maxAttempts: true }
  });

  const shouldRetry = job ? job.attemptCount < job.maxAttempts : false;

  return prisma.syncJob.update({
    where: { id: jobId },
    data: {
      status: shouldRetry ? "pending" : "failed",
      finishedAt: shouldRetry ? null : new Date(),
      scheduledFor: shouldRetry ? new Date(Date.now() + 60_000 * Math.max(1, job?.attemptCount ?? 1)) : undefined,
      errorMessage: message
    }
  });
}
