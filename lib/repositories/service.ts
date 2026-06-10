import { prisma } from "@/lib/db";
import { enqueueSyncJob } from "@/lib/sync/jobs";

export type TrackRepositoryInput = {
  githubInstallationId: string;
  githubRepoId: number;
  owner: string;
  name: string;
  fullName?: string;
  private?: boolean;
  defaultBranch?: string;
  description?: string;
  htmlUrl?: string;
  primaryLanguage?: string;
};

export async function trackRepository(input: TrackRepositoryInput) {
  const fullName = input.fullName ?? `${input.owner}/${input.name}`;

  const repository = await prisma.repository.upsert({
    where: {
      githubRepoId: input.githubRepoId
    },
    create: {
      githubInstallationId: input.githubInstallationId,
      githubRepoId: input.githubRepoId,
      owner: input.owner,
      name: input.name,
      fullName,
      private: input.private ?? false,
      defaultBranch: input.defaultBranch,
      description: input.description,
      htmlUrl: input.htmlUrl,
      primaryLanguage: input.primaryLanguage,
      tracked: true
    },
    update: {
      githubInstallationId: input.githubInstallationId,
      owner: input.owner,
      name: input.name,
      fullName,
      private: input.private ?? false,
      defaultBranch: input.defaultBranch,
      description: input.description,
      htmlUrl: input.htmlUrl,
      primaryLanguage: input.primaryLanguage,
      tracked: true
    }
  });

  const job = await enqueueSyncJob({
    repositoryId: repository.id,
    jobType: "initial_sync",
    priority: 10,
    dedupeKey: `initial_sync:${repository.id}`,
    metadata: {
      source: "repository_track"
    }
  });

  return { repository, job };
}

export async function enqueueRepositoryRefresh(repositoryId: string) {
  return enqueueSyncJob({
    repositoryId,
    jobType: "webhook_reconcile",
    priority: 20,
    dedupeKey: `manual_refresh:${repositoryId}`,
    metadata: {
      source: "manual_refresh"
    }
  });
}

