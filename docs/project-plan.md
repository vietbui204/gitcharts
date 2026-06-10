# Git Charts Dashboard - MVP Project Plan

## 1. Goal

Build a web dashboard that connects to GitHub, tracks selected repositories, stores historical metrics, and visualizes repository health and activity through charts.

The MVP should answer these questions:

- How active is a repository over time?
- Are stars, forks, issues, pull requests, and commits growing?
- Which repositories are most active?
- Which contributors are driving the most activity?
- When was the data last synced, and is the sync healthy?

## 2. MVP Scope

### Included

- GitHub login or GitHub App installation flow.
- Add repositories from a connected GitHub account or organization.
- Sync repository metadata, commits, issues, pull requests, contributors, languages, and workflow runs.
- Store time-series snapshots for repository metrics.
- Receive GitHub webhooks for fast updates.
- Run scheduled sync jobs to reconcile missed webhook events.
- Dashboard overview cards and charts.
- Repository detail page.
- Sync status and error visibility.

### Excluded From MVP

- Public dashboard sharing.
- Billing and subscriptions.
- Multi-team role-based access control.
- AI summaries.
- Advanced anomaly detection.
- Full historical backfill for very large repositories.
- Enterprise GitHub Server support.

## 3. Recommended Technology

### Frontend

- Next.js App Router with TypeScript.
- Tailwind CSS for styling.
- shadcn/ui for interface primitives.
- Recharts or Apache ECharts for charts.
- TanStack Query for client-side refresh, filtering, and optimistic states.

### Backend

- Next.js Route Handlers for MVP APIs.
- Octokit for GitHub REST and GraphQL calls.
- GitHub App installation tokens for scalable repository access.
- Server-Sent Events or Supabase Realtime for live dashboard updates.

### Data

- PostgreSQL through Supabase.
- Prisma as ORM.
- Optional TimescaleDB later if snapshot volume becomes large.

### Jobs

- Vercel Cron for scheduled reconciliation.
- Database-backed job table for MVP.
- BullMQ + Redis later if queue throughput grows.

### Deployment

- Vercel for Next.js.
- Supabase for Postgres and optional realtime.
- Sentry for errors.
- PostHog or Vercel Web Analytics for product analytics.

## 4. Core Architecture

The dashboard should never call GitHub directly from the browser for core analytics data. GitHub data is ingested by backend workers, normalized into the database, and served to the UI through internal APIs.

```mermaid
flowchart LR
  User[User] --> Web[Next.js Dashboard]
  Web --> API[Next.js API Routes]
  API --> DB[(Supabase Postgres)]
  API --> Realtime[SSE or Supabase Realtime]

  GitHub[GitHub API] --> Worker[Sync Worker]
  Worker --> DB

  GitHubEvents[GitHub Webhooks] --> Webhook[Webhook Endpoint]
  Webhook --> Jobs[(sync_jobs table)]
  Jobs --> Worker

  Cron[Vercel Cron] --> Jobs
```

## 5. Data Freshness Strategy

The system uses three layers of freshness:

1. Webhooks for fast updates.
2. Scheduled sync for correctness.
3. Manual refresh for user-triggered updates.

### Webhook Events

Use GitHub webhooks for:

- `push`
- `pull_request`
- `issues`
- `star`
- `fork`
- `release`
- `workflow_run`
- `repository`

Webhook handling should be lightweight:

1. Verify GitHub signature.
2. Store raw event metadata.
3. Enqueue a repository sync job.
4. Return `200 OK` quickly.

### Scheduled Sync

Recommended schedule:

- Active repositories: every 5 minutes.
- Normal repositories: every 15-30 minutes.
- Inactive repositories: every 1-6 hours.

The scheduler should adapt based on:

- Recent webhook activity.
- Last successful sync.
- Remaining GitHub rate limit.
- Repository priority.

### Rate Limit Controls

- Use GitHub App installation tokens.
- Store `x-ratelimit-remaining` and `x-ratelimit-reset`.
- Use ETag and `If-None-Match` for REST endpoints.
- Deduplicate jobs by repository and job type.
- Debounce noisy webhooks, especially push events.
- Back off on secondary rate limit responses.

## 6. Main User Flows

### Connect GitHub

1. User opens the app.
2. User signs in with GitHub.
3. User installs or authorizes the GitHub App.
4. App stores account and installation metadata.
5. App lists accessible repositories.

### Add Repository

1. User selects repositories to track.
2. App creates repository records.
3. App enqueues initial sync jobs.
4. Worker fetches repository metadata and recent activity.
5. Dashboard becomes available after first successful sync.

### View Dashboard

1. Dashboard API reads from Postgres.
2. UI renders overview cards, charts, rankings, and sync state.
3. UI subscribes to realtime updates.
4. When sync completes, cards and charts refresh.

### Webhook Update

1. GitHub sends webhook.
2. App verifies signature.
3. App enqueues targeted sync.
4. Worker updates normalized tables and snapshots.
5. UI receives update event.

## 7. Dashboard Pages

### Overview

- Total tracked repositories.
- Total stars, forks, open issues, open PRs.
- Commit activity for the selected time range.
- Repository ranking by activity.
- Recent events.
- Sync health panel.

### Repository Detail

- Stars and forks over time.
- Commits by day/week.
- Issue open/close trend.
- PR created/merged trend.
- Contributor leaderboard.
- Language breakdown.
- Workflow run success rate.
- Last sync state.

### Settings

- Connected GitHub accounts.
- Installed GitHub App installations.
- Tracked repositories.
- Sync frequency preferences.
- Webhook status.

## 8. Non-Functional Requirements

### Performance

- Dashboard API response target: under 500 ms for common queries.
- Overview page should load useful cached data immediately.
- Chart APIs should aggregate server-side.

### Reliability

- Webhook endpoint must be idempotent.
- Sync jobs must be retryable.
- Failed jobs must preserve error details.
- Scheduled sync must repair missed webhook events.

### Security

- Verify webhook signatures using `X-Hub-Signature-256`.
- Encrypt sensitive tokens or avoid storing long-lived tokens.
- Prefer GitHub App installation tokens with short lifetimes.
- Restrict repository access by user account ownership.
- Store raw webhook payloads only if needed, and avoid exposing them to clients.

### Observability

- Log every sync job start, success, failure, duration, and rate-limit state.
- Track webhook receive count and failure count.
- Add error monitoring through Sentry.
- Add an admin-only sync diagnostics view later.

## 9. MVP Milestones

### Milestone 1 - Foundation

- Scaffold Next.js app.
- Add Tailwind and shadcn/ui.
- Configure Prisma and Supabase Postgres.
- Create authentication skeleton.
- Create base dashboard layout.

### Milestone 2 - GitHub Connection

- Create GitHub App.
- Implement OAuth or installation callback.
- Store GitHub account, installation, and repository metadata.
- List accessible repositories.

### Milestone 3 - Sync Pipeline

- Implement sync job table.
- Implement repository metadata sync.
- Implement commit, issue, PR, contributor, language, and workflow sync.
- Add scheduled sync route.
- Add retry and deduplication rules.

### Milestone 4 - Webhooks

- Add webhook endpoint.
- Verify signatures.
- Store event metadata.
- Enqueue targeted jobs.
- Test push, PR, issue, star, and workflow events.

### Milestone 5 - Dashboard

- Build overview page.
- Build repository detail page.
- Add charts.
- Add sync status panel.
- Add manual refresh.

### Milestone 6 - Hardening

- Add tests for webhook signature verification and job deduplication.
- Add rate-limit handling.
- Add error monitoring.
- Add empty/loading/error states.
- Add deployment documentation.

## 10. Success Criteria

The MVP is successful when:

- A user can connect GitHub.
- A user can choose repositories to track.
- The app stores historical repository snapshots.
- The dashboard shows useful charts without calling GitHub from the browser.
- Webhook activity updates the dashboard within seconds to minutes.
- Scheduled sync corrects missed events.
- Sync failures are visible and retryable.

