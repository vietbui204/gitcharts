import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured`);
  }

  return value;
}

export async function createGithubInstallationClient(installationId: number | string) {
  const auth = createAppAuth({
    appId: requiredEnv("GITHUB_APP_ID"),
    privateKey: requiredEnv("GITHUB_APP_PRIVATE_KEY").replace(/\\n/g, "\n"),
    installationId: Number(installationId)
  });

  const installationAuthentication = await auth({ type: "installation" });

  return new Octokit({
    auth: installationAuthentication.token
  });
}

export async function getRepositoryMetadata({
  installationId,
  owner,
  repo
}: {
  installationId: number | string;
  owner: string;
  repo: string;
}) {
  const octokit = await createGithubInstallationClient(installationId);
  const response = await octokit.rest.repos.get({ owner, repo });

  return response.data;
}

