# System Architecture

## Architecture Decision

Use a monolithic Next.js MVP with clear internal boundaries:

- UI pages and components.
- API route handlers.
- GitHub integration service.
- Sync worker service.
- Database access layer.

This keeps the first version simple while leaving a clean path to split workers or APIs later.

## Runtime Components

### Next.js Web App

Responsibilities:

- Render dashboard pages.
- Serve API endpoints for dashboard data.
- Handle GitHub callbacks.
- Receive GitHub webhooks.
- Expose cron-triggered sync endpoints.

### GitHub Integration

Responsibilities:

- Create GitHub App installation tokens.
- Call GitHub REST and GraphQL APIs through Octokit.
- Normalize API responses.
- Track rate-limit headers.
- Apply ETag-based conditional requests where useful.

### Sync Worker

Responsibilities:

- Pick pending jobs.
- Fetch GitHub data.
- Upsert normalized records.
- Create metric snapshots.
- Retry transient failures.
- Mark permanent failures clearly.

For MVP, the worker can run inside a cron-triggered route. Later, move it to a separate Node process with BullMQ.

### Database

Responsibilities:

- Store connected accounts and installations.
- Store tracked repositories.
- Store normalized GitHub resources.
- Store time-series snapshots.
- Store sync jobs and webhook events.

### Realtime Layer

Options:

- Supabase Realtime if using Supabase.
- Server-Sent Events if keeping realtime inside Next.js.
- WebSocket later if bidirectional interaction becomes necessary.

For MVP, Supabase Realtime is the lowest-friction choice if the project already uses Supabase.

## Data Flow

### Initial Sync

```mermaid
sequenceDiagram
  participant U as User
  participant W as Web App
  participant DB as Postgres
  participant J as Sync Jobs
  participant G as GitHub API

  U->>W: Select repositories
  W->>DB: Create tracked repository records
  W->>J: Enqueue initial sync jobs
  J->>G: Fetch repository data
  G-->>J: Repository metrics and activity
  J->>DB: Upsert data and snapshots
  W->>DB: Read dashboard data
  W-->>U: Render charts
```

### Webhook Sync

```mermaid
sequenceDiagram
  participant G as GitHub
  participant H as Webhook Endpoint
  participant DB as Postgres
  participant J as Sync Worker
  participant UI as Dashboard

  G->>H: Send webhook event
  H->>H: Verify signature
  H->>DB: Store event metadata
  H->>DB: Enqueue sync job
  H-->>G: 200 OK
  J->>DB: Claim pending job
  J->>G: Fetch changed data
  J->>DB: Update records and snapshots
  DB-->>UI: Realtime update
```

## Deployment Topology

### MVP

```txt
Vercel
  - Next.js app
  - API routes
  - Cron route

Supabase
  - Postgres
  - Realtime

GitHub
  - GitHub App
  - Webhooks
```

### Later Production Split

```txt
Vercel
  - Next.js frontend

Worker host
  - Node worker
  - BullMQ consumer

Redis
  - Queue
  - short-lived cache

Postgres / TimescaleDB
  - analytics data
```

## Key Tradeoffs

### Next.js API Routes vs Separate Backend

Use Next.js API routes for MVP because they reduce operational overhead. Move to NestJS or Fastify when background processing, queue throughput, or API ownership becomes too large for the web app.

### Supabase Realtime vs WebSocket

Use Supabase Realtime for MVP because it works directly from database changes. Use WebSocket later if the app needs custom session-aware event routing.

### Database Job Table vs Redis Queue

Use a database job table first because it is inspectable, simple, and enough for low to moderate volume. Use BullMQ and Redis when concurrency, delayed jobs, and backpressure become central concerns.

