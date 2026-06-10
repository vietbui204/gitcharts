import { prisma } from "@/lib/db";
import { createGithubInstallationClient, getRepositoryMetadata } from "@/lib/github/app";
import { claimPendingSyncJobs, completeSyncJob, failSyncJob } from "@/lib/sync/jobs";

const SYNCABLE_JOB_TYPES = new Set([
  "initial_sync",
  "repo_metadata_sync",
  "activity_sync",
  "commit_sync",
  "pull_request_sync",
  "workflow_sync",
  "snapshot_sync",
  "webhook_reconcile"
]);

export async function processPendingSyncJobs(limit = 5) {
  const jobs = await claimPendingSyncJobs(limit);
  const results = [];

  for (const job of jobs) {
    try {
      if (!job.repositoryId) {
        throw new Error("Sync job is missing repositoryId");
      }

      if (!SYNCABLE_JOB_TYPES.has(job.jobType)) {
        throw new Error(`Unsupported sync job type: ${job.jobType}`);
      }

      const result = await syncRepositorySnapshot(job.repositoryId);
      await completeSyncJob(job.id);
      results.push({ jobId: job.id, status: "succeeded", repositoryId: job.repositoryId, result });
    } catch (error) {
      await failSyncJob(job.id, error);
      results.push({
        jobId: job.id,
        status: "failed",
        error: error instanceof Error ? error.message : "Unknown sync job failure"
      });
    }
  }

  return results;
}

export async function syncRepositorySnapshot(repositoryId: string) {
  const repository = await prisma.repository.findUnique({
    where: { id: repositoryId },
    include: {
      installation: true,
      snapshots: {
        orderBy: { capturedAt: "desc" },
        take: 1
      }
    }
  });

  if (!repository) {
    throw new Error(`Repository not found: ${repositoryId}`);
  }

  const installationId = repository.installation.installationId.toString();
  const metadata = await getRepositoryMetadata({
    installationId,
    owner: repository.owner,
    repo: repository.name
  });
  const octokit = await createGithubInstallationClient(installationId);
  const [openPullRequests, commitsThisWeek, contributorsTotal, workflowSuccessRate] = await Promise.all([
    countOpenPullRequests(octokit, repository.owner, repository.name),
    countCommitsThisWeek(octokit, repository.owner, repository.name, repository.defaultBranch ?? metadata.default_branch),
    countContributors(octokit, repository.owner, repository.name),
    calculateWorkflowSuccessRate(octokit, repository.owner, repository.name)
  ]);

  const openIssues = Math.max((metadata.open_issues_count ?? 0) - openPullRequests, 0);
  const lastSnapshot = repository.snapshots[0];
  const shouldCreateSnapshot =
    !lastSnapshot ||
    lastSnapshot.stars !== metadata.stargazers_count ||
    lastSnapshot.forks !== metadata.forks_count ||
    lastSnapshot.openIssues !== openIssues ||
    lastSnapshot.openPullRequests !== openPullRequests ||
    Date.now() - lastSnapshot.capturedAt.getTime() > 60 * 60 * 1000;

  const updatedRepository = await prisma.repository.update({
    where: { id: repository.id },
    data: {
      fullName: metadata.full_name,
      private: metadata.private,
      defaultBranch: metadata.default_branch,
      description: metadata.description,
      homepageUrl: metadata.homepage,
      htmlUrl: metadata.html_url,
      primaryLanguage: metadata.language,
      lastSyncedAt: new Date()
    }
  });

  const snapshot = shouldCreateSnapshot
    ? await prisma.repositorySnapshot.create({
        data: {
          repositoryId: repository.id,
          capturedAt: new Date(),
          stars: metadata.stargazers_count,
          forks: metadata.forks_count,
          watchers: metadata.watchers_count,
          openIssues,
          openPullRequests,
          commitsTotal: commitsThisWeek,
          contributorsTotal,
          workflowSuccessRate
        }
      })
    : null;

  return {
    repository: updatedRepository.fullName,
    snapshotCreated: Boolean(snapshot),
    stars: metadata.stargazers_count,
    forks: metadata.forks_count,
    openIssues,
    openPullRequests,
    commitsThisWeek
  };
}

async function countOpenPullRequests(
  octokit: Awaited<ReturnType<typeof createGithubInstallationClient>>,
  owner: string,
  repo: string
) {
  const response = await octokit.rest.pulls.list({
    owner,
    repo,
    state: "open",
    per_page: 100
  });

  return response.data.length;
}

async function countCommitsThisWeek(
  octokit: Awaited<ReturnType<typeof createGithubInstallationClient>>,
  owner: string,
  repo: string,
  sha?: string | null
) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const response = await octokit.rest.repos.listCommits({
    owner,
    repo,
    sha: sha ?? undefined,
    since,
    per_page: 100
  });

  return response.data.length;
}

async function countContributors(
  octokit: Awaited<ReturnType<typeof createGithubInstallationClient>>,
  owner: string,
  repo: string
) {
  const response = await octokit.rest.repos.listContributors({
    owner,
    repo,
    per_page: 100
  });

  return response.data.length;
}

async function calculateWorkflowSuccessRate(
  octokit: Awaited<ReturnType<typeof createGithubInstallationClient>>,
  owner: string,
  repo: string
) {
  try {
    const response = await octokit.rest.actions.listWorkflowRunsForRepo({
      owner,
      repo,
      per_page: 20
    });
    const completedRuns = response.data.workflow_runs.filter((run) => run.status === "completed");

    if (completedRuns.length === 0) {
      return null;
    }

    const successfulRuns = completedRuns.filter((run) => run.conclusion === "success");
    return successfulRuns.length / completedRuns.length;
  } catch (error) {
    if (error instanceof Error && error.message.includes("Not Found")) {
      return null;
    }

    throw error;
  }
}
