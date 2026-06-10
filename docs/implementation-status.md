# Implementation Status

## Completed

- Next.js project scaffold.
- TypeScript, Tailwind, PostCSS, and ESLint configuration.
- Dashboard overview UI with repository metrics, charts, rankings, contributors, and sync health.
- Mock dashboard data shaped like the planned API responses.
- Internal read APIs:
  - `GET /api/dashboard/overview`
  - `GET /api/repositories`
- GitHub webhook skeleton:
  - `POST /api/github/webhook`
  - HMAC SHA-256 signature verification
  - event-to-job mapping
- Cron skeleton:
  - `GET /api/cron/sync`
  - bearer secret validation
- Prisma schema based on the MVP data model.
- Prisma client singleton.
- Database-backed sync job helpers:
  - enqueue with dedupe key
  - claim pending jobs
  - mark success/failure
- Repository tracking API:
  - `POST /api/repositories/track`
  - creates tracked repositories
  - enqueues `initial_sync`
- Manual refresh API:
  - `POST /api/repositories/:id/refresh`
  - enqueues `webhook_reconcile`
- GitHub App Octokit client helper for installation tokens.
- Environment variable template.

## Next Steps

1. Connect Supabase/Postgres through `DATABASE_URL`.
2. Run `npm run prisma:generate`.
3. Run `npx prisma migrate dev --name init`.
4. Persist GitHub App installation callback data.
5. Replace mock dashboard reads with Prisma aggregate queries.
6. Persist webhook events and enqueue DB jobs from webhook payloads.
7. Implement sync worker processors for repository metadata and snapshots.
8. Add GitHub repository selection flow.

## Manual Configuration Needed

Create a Supabase/Postgres database and set:

```txt
DATABASE_URL
```

Create a GitHub App and set:

```txt
GITHUB_APP_ID
GITHUB_APP_PRIVATE_KEY
GITHUB_WEBHOOK_SECRET
GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET
```

Set a long random secret for cron protection:

```txt
CRON_SECRET
```
