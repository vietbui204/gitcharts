import { prisma } from "@/lib/db";

export type RepositoryTrendPoint = {
  date: string;
  stars: number;
  forks: number;
  commits: number;
  issues: number;
  pullRequests: number;
};

export type RepositorySummary = {
  id: string;
  fullName: string;
  description: string;
  language: string;
  stars: number;
  forks: number;
  openIssues: number;
  openPullRequests: number;
  commitsThisWeek: number;
  workflowSuccessRate: number;
  lastSyncedAt: string;
  trend: RepositoryTrendPoint[];
};

export type Contributor = {
  login: string;
  contributions: number;
  pullRequests: number;
  issuesClosed: number;
};

export type SyncEvent = {
  id: string;
  repo: string;
  type: "webhook" | "cron" | "manual";
  status: "succeeded" | "running" | "failed";
  message: string;
  occurredAt: string;
};

export const repositories: RepositorySummary[] = [
  {
    id: "repo_railway",
    fullName: "acme/railway-api",
    description: "Public API service for deploy analytics and usage events.",
    language: "TypeScript",
    stars: 4820,
    forks: 384,
    openIssues: 24,
    openPullRequests: 7,
    commitsThisWeek: 86,
    workflowSuccessRate: 0.94,
    lastSyncedAt: "2026-06-10T07:49:00.000Z",
    trend: [
      { date: "Jun 04", stars: 4630, forks: 360, commits: 42, issues: 30, pullRequests: 8 },
      { date: "Jun 05", stars: 4664, forks: 365, commits: 51, issues: 29, pullRequests: 9 },
      { date: "Jun 06", stars: 4708, forks: 371, commits: 38, issues: 27, pullRequests: 8 },
      { date: "Jun 07", stars: 4740, forks: 375, commits: 46, issues: 26, pullRequests: 8 },
      { date: "Jun 08", stars: 4775, forks: 378, commits: 61, issues: 25, pullRequests: 7 },
      { date: "Jun 09", stars: 4802, forks: 381, commits: 73, issues: 24, pullRequests: 7 },
      { date: "Jun 10", stars: 4820, forks: 384, commits: 86, issues: 24, pullRequests: 7 }
    ]
  },
  {
    id: "repo_client",
    fullName: "acme/client-dashboard",
    description: "Customer-facing analytics dashboard and account workspace.",
    language: "React",
    stars: 1910,
    forks: 142,
    openIssues: 13,
    openPullRequests: 5,
    commitsThisWeek: 47,
    workflowSuccessRate: 0.88,
    lastSyncedAt: "2026-06-10T07:45:00.000Z",
    trend: [
      { date: "Jun 04", stars: 1844, forks: 133, commits: 28, issues: 16, pullRequests: 4 },
      { date: "Jun 05", stars: 1858, forks: 135, commits: 32, issues: 15, pullRequests: 6 },
      { date: "Jun 06", stars: 1875, forks: 137, commits: 26, issues: 15, pullRequests: 6 },
      { date: "Jun 07", stars: 1884, forks: 138, commits: 31, issues: 14, pullRequests: 5 },
      { date: "Jun 08", stars: 1892, forks: 140, commits: 36, issues: 14, pullRequests: 5 },
      { date: "Jun 09", stars: 1904, forks: 141, commits: 41, issues: 13, pullRequests: 5 },
      { date: "Jun 10", stars: 1910, forks: 142, commits: 47, issues: 13, pullRequests: 5 }
    ]
  },
  {
    id: "repo_worker",
    fullName: "acme/sync-worker",
    description: "GitHub webhook ingestion, reconciliation, and snapshot writer.",
    language: "Node.js",
    stars: 1268,
    forks: 96,
    openIssues: 8,
    openPullRequests: 2,
    commitsThisWeek: 64,
    workflowSuccessRate: 0.97,
    lastSyncedAt: "2026-06-10T07:51:00.000Z",
    trend: [
      { date: "Jun 04", stars: 1202, forks: 88, commits: 33, issues: 10, pullRequests: 3 },
      { date: "Jun 05", stars: 1218, forks: 90, commits: 37, issues: 10, pullRequests: 2 },
      { date: "Jun 06", stars: 1228, forks: 91, commits: 40, issues: 9, pullRequests: 2 },
      { date: "Jun 07", stars: 1239, forks: 92, commits: 43, issues: 9, pullRequests: 3 },
      { date: "Jun 08", stars: 1252, forks: 94, commits: 51, issues: 8, pullRequests: 3 },
      { date: "Jun 09", stars: 1260, forks: 95, commits: 58, issues: 8, pullRequests: 2 },
      { date: "Jun 10", stars: 1268, forks: 96, commits: 64, issues: 8, pullRequests: 2 }
    ]
  }
];

export const contributors: Contributor[] = [
  { login: "mai-dev", contributions: 142, pullRequests: 18, issuesClosed: 12 },
  { login: "namnguyen", contributions: 118, pullRequests: 15, issuesClosed: 9 },
  { login: "linhops", contributions: 93, pullRequests: 11, issuesClosed: 16 },
  { login: "quang-api", contributions: 71, pullRequests: 8, issuesClosed: 7 }
];

export const syncEvents: SyncEvent[] = [
  {
    id: "evt_1",
    repo: "acme/sync-worker",
    type: "webhook",
    status: "succeeded",
    message: "workflow_run event reconciled",
    occurredAt: "2 min ago"
  },
  {
    id: "evt_2",
    repo: "acme/railway-api",
    type: "webhook",
    status: "running",
    message: "push event queued commit sync",
    occurredAt: "4 min ago"
  },
  {
    id: "evt_3",
    repo: "acme/client-dashboard",
    type: "cron",
    status: "succeeded",
    message: "scheduled snapshot completed",
    occurredAt: "8 min ago"
  },
  {
    id: "evt_4",
    repo: "acme/legacy-importer",
    type: "cron",
    status: "failed",
    message: "rate limit backoff scheduled",
    occurredAt: "14 min ago"
  }
];

export async function getTrackedRepositories() {
  const trackedRepositories = await prisma.repository.findMany({
    where: { tracked: true },
    include: {
      snapshots: {
        orderBy: { capturedAt: "desc" },
        take: 7
      }
    },
    orderBy: [{ lastSyncedAt: "desc" }, { updatedAt: "desc" }]
  });

  if (trackedRepositories.length === 0) {
    return repositories;
  }

  return trackedRepositories.map((repo): RepositorySummary => {
    const snapshots = [...repo.snapshots].reverse();
    const latest = snapshots.at(-1);

    return {
      id: repo.id,
      fullName: repo.fullName,
      description: repo.description ?? "Tracked GitHub repository.",
      language: repo.primaryLanguage ?? "Unknown",
      stars: latest?.stars ?? 0,
      forks: latest?.forks ?? 0,
      openIssues: latest?.openIssues ?? 0,
      openPullRequests: latest?.openPullRequests ?? 0,
      commitsThisWeek: latest?.commitsTotal ?? 0,
      workflowSuccessRate: latest?.workflowSuccessRate ?? 0,
      lastSyncedAt: repo.lastSyncedAt?.toISOString() ?? repo.updatedAt.toISOString(),
      trend: snapshots.length
        ? snapshots.map((snapshot) => ({
            date: snapshot.capturedAt.toLocaleDateString("en-US", { month: "short", day: "2-digit" }),
            stars: snapshot.stars,
            forks: snapshot.forks,
            commits: snapshot.commitsTotal,
            issues: snapshot.openIssues,
            pullRequests: snapshot.openPullRequests
          }))
        : [
            {
              date: "Now",
              stars: 0,
              forks: 0,
              commits: 0,
              issues: 0,
              pullRequests: 0
            }
          ]
    };
  });
}

export async function getSyncEvents() {
  const jobs = await prisma.syncJob.findMany({
    include: {
      repository: true
    },
    orderBy: { updatedAt: "desc" },
    take: 6
  });

  if (jobs.length === 0) {
    return syncEvents;
  }

  return jobs.map((job): SyncEvent => {
    const status = job.status === "succeeded" || job.status === "running" || job.status === "failed" ? job.status : "running";
    const type = job.metadataJson && typeof job.metadataJson === "object" && "source" in job.metadataJson
      ? String(job.metadataJson.source).includes("webhook")
        ? "webhook"
        : String(job.metadataJson.source).includes("manual")
          ? "manual"
          : "cron"
      : "cron";

    return {
      id: job.id,
      repo: job.repository?.fullName ?? "unknown repository",
      type,
      status,
      message: job.errorMessage ?? `${job.jobType} ${job.status}`,
      occurredAt: formatRelativeTime(job.updatedAt)
    };
  });
}

export async function getContributors() {
  const trackedContributors = await prisma.contributor.findMany({
    orderBy: { contributions: "desc" },
    take: 8
  });

  if (trackedContributors.length === 0) {
    return contributors;
  }

  return trackedContributors.map((contributor): Contributor => ({
    login: contributor.login,
    contributions: contributor.contributions,
    pullRequests: 0,
    issuesClosed: 0
  }));
}

export async function getOverviewData() {
  const [trackedRepositories, trackedContributors, trackedSyncEvents] = await Promise.all([
    getTrackedRepositories(),
    getContributors(),
    getSyncEvents()
  ]);

  const totals = trackedRepositories.reduce(
    (acc, repo) => ({
      stars: acc.stars + repo.stars,
      forks: acc.forks + repo.forks,
      openIssues: acc.openIssues + repo.openIssues,
      openPullRequests: acc.openPullRequests + repo.openPullRequests,
      commitsThisWeek: acc.commitsThisWeek + repo.commitsThisWeek
    }),
    {
      stars: 0,
      forks: 0,
      openIssues: 0,
      openPullRequests: 0,
      commitsThisWeek: 0
    }
  );

  return {
    totals,
    repositories: trackedRepositories,
    contributors: trackedContributors,
    syncEvents: trackedSyncEvents
  };
}

function formatRelativeTime(date: Date) {
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));

  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hr ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
