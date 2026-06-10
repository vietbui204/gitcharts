import crypto from "node:crypto";
import type { SyncJobType } from "@/lib/sync/jobs";

export function verifyGithubWebhookSignature({
  body,
  signature,
  secret
}: {
  body: string;
  signature: string | null;
  secret: string;
}) {
  if (!signature || !signature.startsWith("sha256=")) {
    return false;
  }

  const expected = `sha256=${crypto.createHmac("sha256", secret).update(body).digest("hex")}`;
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (actualBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

export function mapWebhookToJobType(eventType: string): SyncJobType {
  const mapping: Record<string, SyncJobType> = {
    push: "commit_sync",
    pull_request: "pull_request_sync",
    issues: "issue_sync",
    star: "repo_metadata_sync",
    fork: "repo_metadata_sync",
    workflow_run: "workflow_sync",
    release: "repo_metadata_sync",
    repository: "repo_metadata_sync"
  };

  return mapping[eventType] ?? "webhook_reconcile";
}
