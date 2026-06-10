# API Design

The MVP can use Next.js Route Handlers under `app/api`.

## Authentication APIs

### GET /api/auth/github

Starts GitHub login or GitHub App installation flow.

### GET /api/auth/github/callback

Handles OAuth callback.

Responsibilities:

- Validate state.
- Create or update `app_users`.
- Create or update `github_accounts`.
- Redirect to onboarding.

### GET /api/github/installations/callback

Handles GitHub App installation callback.

Responsibilities:

- Store `installation_id`.
- Store installation owner metadata.
- Redirect to repository selection.

## Repository APIs

### GET /api/repositories

Returns tracked repositories and their latest summary.

Response:

```json
{
  "repositories": [
    {
      "id": "repo_123",
      "fullName": "owner/name",
      "stars": 120,
      "forks": 15,
      "openIssues": 8,
      "openPullRequests": 3,
      "lastSyncedAt": "2026-06-10T07:00:00.000Z"
    }
  ]
}
```

### POST /api/repositories/track

Tracks selected repositories.

Request:

```json
{
  "repositories": [
    {
      "githubRepoId": 123456,
      "owner": "owner",
      "name": "name"
    }
  ]
}
```

Behavior:

- Upsert repository records.
- Mark repositories as tracked.
- Enqueue `initial_sync` jobs.

### GET /api/repositories/:id

Returns repository details and latest metrics.

### POST /api/repositories/:id/refresh

Enqueues a manual refresh job.

Response:

```json
{
  "jobId": "job_123",
  "status": "pending"
}
```

## Dashboard APIs

### GET /api/dashboard/overview

Query parameters:

```txt
range=7d | 30d | 90d | 1y
```

Returns:

- Summary cards.
- Time-series metric aggregates.
- Repository ranking.
- Recent events.
- Sync health.

### GET /api/dashboard/repositories/:id/timeseries

Query parameters:

```txt
metric=stars|forks|issues|pull_requests|commits
range=7d|30d|90d|1y
interval=day|week|month
```

Returns chart-ready data:

```json
{
  "metric": "stars",
  "points": [
    { "date": "2026-06-01", "value": 100 },
    { "date": "2026-06-02", "value": 104 }
  ]
}
```

### GET /api/dashboard/repositories/:id/contributors

Returns contributor leaderboard.

### GET /api/dashboard/repositories/:id/workflows

Returns workflow run summary and recent failures.

## Webhook API

### POST /api/github/webhook

Receives GitHub webhooks.

Required validation:

- Read raw request body.
- Verify `X-Hub-Signature-256`.
- Use `X-GitHub-Delivery` as idempotency key.
- Use `X-GitHub-Event` as event type.

Behavior:

- Store webhook event metadata.
- Resolve repository when present.
- Enqueue targeted sync job.
- Return `200 OK` quickly.

Event mapping:

```txt
push -> commit_sync + snapshot_sync
pull_request -> pull_request_sync + snapshot_sync
issues -> issue_sync + snapshot_sync
star -> repo_metadata_sync + snapshot_sync
fork -> repo_metadata_sync + snapshot_sync
workflow_run -> workflow_sync + snapshot_sync
release -> repo_metadata_sync
```

## Cron APIs

### GET /api/cron/sync

Protected route called by Vercel Cron.

Responsibilities:

- Enqueue reconciliation jobs based on repository activity.
- Claim and process a limited number of pending jobs if using in-route worker mode.
- Return summary.

Security:

- Require `CRON_SECRET`.
- Reject requests without the expected authorization header.

### POST /api/internal/jobs/process

Optional internal endpoint for processing jobs manually or from a worker.

## Error Format

Use a consistent error shape:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "GitHub rate limit reached. Try again later.",
    "requestId": "req_123"
  }
}
```

## API Implementation Notes

- Dashboard APIs should read only from Postgres.
- GitHub API calls should be restricted to sync services and setup flows.
- Never expose GitHub tokens to the browser.
- Keep chart responses already aggregated and chart-ready.
- Add caching headers for dashboard queries when data is not user-sensitive.

