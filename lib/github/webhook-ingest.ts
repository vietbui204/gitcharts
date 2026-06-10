import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { mapWebhookToJobType } from "@/lib/github/webhook";
import { enqueueSyncJob } from "@/lib/sync/jobs";

type GithubWebhookRepository = {
  id: number;
  name: string;
  full_name: string;
  private?: boolean;
  default_branch?: string;
  description?: string | null;
  html_url?: string;
  language?: string | null;
  owner: {
    id: number;
    login: string;
    avatar_url?: string;
    html_url?: string;
    type?: string;
  };
};

export type GithubWebhookPayload = {
  action?: string;
  installation?: {
    id: number;
  };
  repository?: GithubWebhookRepository;
};

export async function ingestGithubWebhook({
  deliveryId,
  eventType,
  payload
}: {
  deliveryId: string;
  eventType: string;
  payload: GithubWebhookPayload;
}) {
  const repository = payload.repository;
  const installationId = payload.installation?.id;
  const jobType = mapWebhookToJobType(eventType);

  const trackedRepository =
    repository && installationId ? await ensureWebhookRepository({ repository, installationId }) : null;

  const webhookEvent = await prisma.webhookEvent.upsert({
    where: { githubDeliveryId: deliveryId },
    create: {
      githubDeliveryId: deliveryId,
      repositoryId: trackedRepository?.id,
      eventType,
      action: payload.action,
      status: trackedRepository ? "queued" : "received",
      payloadSummaryJson: buildPayloadSummary(payload) as Prisma.InputJsonObject
    },
    update: {
      repositoryId: trackedRepository?.id,
      eventType,
      action: payload.action,
      status: trackedRepository ? "queued" : "received",
      payloadSummaryJson: buildPayloadSummary(payload) as Prisma.InputJsonObject,
      errorMessage: null
    }
  });

  const job = trackedRepository
    ? await enqueueSyncJob({
        repositoryId: trackedRepository.id,
        jobType,
        priority: 10,
        dedupeKey: `webhook:${trackedRepository.id}:${eventType}:${payload.action ?? "event"}`,
        metadata: {
          source: "github_webhook",
          deliveryId,
          eventType,
          action: payload.action ?? null
        }
      })
    : null;

  return {
    webhookEvent,
    job,
    repository: trackedRepository
  };
}

async function ensureWebhookRepository({
  repository,
  installationId
}: {
  repository: GithubWebhookRepository;
  installationId: number;
}) {
  const account = await prisma.githubAccount.upsert({
    where: { githubUserId: repository.owner.id },
    create: {
      githubUserId: repository.owner.id,
      login: repository.owner.login,
      avatarUrl: repository.owner.avatar_url,
      profileUrl: repository.owner.html_url,
      accountType: repository.owner.type ?? "User",
      user: {
        create: {
          name: repository.owner.login,
          avatarUrl: repository.owner.avatar_url
        }
      }
    },
    update: {
      login: repository.owner.login,
      avatarUrl: repository.owner.avatar_url,
      profileUrl: repository.owner.html_url,
      accountType: repository.owner.type ?? "User"
    }
  });

  const installation = await prisma.githubInstallation.upsert({
    where: { installationId },
    create: {
      githubAccountId: account.id,
      installationId,
      targetType: repository.owner.type ?? "User",
      targetLogin: repository.owner.login
    },
    update: {
      githubAccountId: account.id,
      targetType: repository.owner.type ?? "User",
      targetLogin: repository.owner.login
    }
  });

  const [owner, name] = repository.full_name.split("/");

  return prisma.repository.upsert({
    where: { githubRepoId: repository.id },
    create: {
      githubInstallationId: installation.id,
      githubRepoId: repository.id,
      owner: owner ?? repository.owner.login,
      name: name ?? repository.name,
      fullName: repository.full_name,
      private: repository.private ?? false,
      defaultBranch: repository.default_branch,
      description: repository.description ?? undefined,
      htmlUrl: repository.html_url,
      primaryLanguage: repository.language ?? undefined,
      tracked: true,
      lastWebhookAt: new Date()
    },
    update: {
      githubInstallationId: installation.id,
      owner: owner ?? repository.owner.login,
      name: name ?? repository.name,
      fullName: repository.full_name,
      private: repository.private ?? false,
      defaultBranch: repository.default_branch,
      description: repository.description ?? undefined,
      htmlUrl: repository.html_url,
      primaryLanguage: repository.language ?? undefined,
      tracked: true,
      lastWebhookAt: new Date()
    }
  });
}

function buildPayloadSummary(payload: GithubWebhookPayload) {
  return {
    action: payload.action ?? null,
    installationId: payload.installation?.id ?? null,
    repositoryId: payload.repository?.id ?? null,
    repository: payload.repository?.full_name ?? null
  };
}
