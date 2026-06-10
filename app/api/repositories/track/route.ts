import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { trackRepository } from "@/lib/repositories/service";

type TrackRepositoryRequest = {
  githubInstallationId?: string;
  repositories?: Array<{
    githubRepoId?: number;
    owner?: string;
    name?: string;
    fullName?: string;
    private?: boolean;
    defaultBranch?: string;
    description?: string;
    htmlUrl?: string;
    primaryLanguage?: string;
  }>;
};

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: {
          code: "DATABASE_NOT_CONFIGURED",
          message: "Set DATABASE_URL and run Prisma migrations before tracking repositories."
        }
      },
      { status: 503 }
    );
  }

  const body = (await request.json()) as TrackRepositoryRequest;

  if (!body.githubInstallationId || !body.repositories?.length) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_REQUEST",
          message: "githubInstallationId and repositories are required."
        }
      },
      { status: 400 }
    );
  }

  const invalidRepository = body.repositories.find((repo) => !repo.githubRepoId || !repo.owner || !repo.name);

  if (invalidRepository) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_REPOSITORY",
          message: "Each repository requires githubRepoId, owner, and name."
        }
      },
      { status: 400 }
    );
  }

  const results = await Promise.all(
    body.repositories.map((repo) =>
      trackRepository({
        githubInstallationId: body.githubInstallationId!,
        githubRepoId: repo.githubRepoId!,
        owner: repo.owner!,
        name: repo.name!,
        fullName: repo.fullName,
        private: repo.private,
        defaultBranch: repo.defaultBranch,
        description: repo.description,
        htmlUrl: repo.htmlUrl,
        primaryLanguage: repo.primaryLanguage
      })
    )
  );

  return NextResponse.json({
    repositories: results.map((result) => result.repository),
    jobs: results.map((result) => result.job)
  });
}

