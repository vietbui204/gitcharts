# Delivery Roadmap

## Phase 0 - Project Setup

Estimated time: 0.5-1 day.

Tasks:

- Create Next.js project with TypeScript.
- Add Tailwind CSS.
- Add shadcn/ui.
- Add linting and formatting.
- Add environment variable template.
- Set up Supabase project.
- Add Prisma.

Deliverables:

- Running local app.
- Initial UI shell.
- Database connection verified.

## Phase 1 - Database and Auth

Estimated time: 1-2 days.

Tasks:

- Implement Prisma schema.
- Run first migration.
- Add GitHub OAuth or Auth.js provider.
- Create user/account persistence.
- Add protected dashboard routes.

Deliverables:

- User can sign in.
- User record is stored.
- Dashboard route requires authentication.

## Phase 2 - GitHub App Installation

Estimated time: 1-2 days.

Tasks:

- Create GitHub App.
- Configure callback URL.
- Configure webhook URL.
- Request required permissions.
- Store installation metadata.
- List repositories accessible to installation.

Recommended GitHub App permissions:

```txt
Repository metadata: read
Contents: read
Issues: read
Pull requests: read
Actions: read
Commit statuses: read
```

Recommended events:

```txt
push
pull_request
issues
star
fork
release
workflow_run
repository
```

Deliverables:

- User can connect an installation.
- App can list available repositories.

## Phase 3 - Sync Foundation

Estimated time: 2-4 days.

Tasks:

- Implement `sync_jobs` table and helpers.
- Implement job enqueue and dedupe.
- Implement installation token generation.
- Implement repository metadata sync.
- Implement snapshot creation.
- Implement manual refresh.

Deliverables:

- User can track a repository.
- Initial metrics are stored.
- Repository snapshot exists.

## Phase 4 - Activity Sync

Estimated time: 3-5 days.

Tasks:

- Sync commits.
- Sync issues.
- Sync pull requests.
- Sync contributors.
- Sync languages.
- Sync workflow runs.
- Add incremental sync cursors.

Deliverables:

- Repository detail data is available.
- Activity charts can be built from database data.

## Phase 5 - Dashboard UI

Estimated time: 3-5 days.

Tasks:

- Build dashboard layout.
- Build overview cards.
- Build stars/forks/issues/PR/commit charts.
- Build repository ranking.
- Build repository detail page.
- Build contributor leaderboard.
- Build workflow health panel.
- Add loading, empty, and error states.

Deliverables:

- User can inspect repository analytics visually.
- Dashboard reads only from internal APIs.

## Phase 6 - Webhooks and Realtime

Estimated time: 2-4 days.

Tasks:

- Implement webhook endpoint.
- Verify signatures.
- Store webhook event metadata.
- Enqueue targeted jobs.
- Add realtime UI refresh through Supabase Realtime or SSE.
- Test key webhook events.

Deliverables:

- GitHub events update dashboard data quickly.
- Missed events can still be repaired by scheduled sync.

## Phase 7 - Scheduled Sync and Hardening

Estimated time: 2-4 days.

Tasks:

- Add Vercel Cron route.
- Implement adaptive sync priority.
- Add GitHub rate-limit tracking.
- Add ETag support where useful.
- Add retry and backoff.
- Add Sentry.
- Add basic tests.

Deliverables:

- Sync runs reliably without manual action.
- Failures are visible.
- Rate limits are respected.

## Suggested First Backlog

1. Scaffold `Next.js + TypeScript + Tailwind`.
2. Add `Prisma + Supabase Postgres`.
3. Create the Prisma schema from `docs/data-model.md`.
4. Add auth.
5. Add GitHub App installation flow.
6. Implement repository tracking.
7. Implement initial sync.
8. Build dashboard overview.
9. Add webhook endpoint.
10. Add scheduled sync.

## MVP Acceptance Checklist

- User can sign in.
- User can connect GitHub.
- User can select repositories.
- System creates initial sync jobs.
- System stores repository snapshots.
- Dashboard displays historical charts.
- Webhooks enqueue targeted sync jobs.
- Cron sync runs successfully.
- Manual refresh works.
- Sync errors are visible.
- GitHub tokens are not exposed to the browser.

