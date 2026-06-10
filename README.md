# Git Charts Dashboard

Git Charts Dashboard is an MVP plan for a GitHub analytics product that visualizes repository and organization activity with fast updates, historical snapshots, and rate-limit-aware synchronization.

The system follows a practical MVP architecture:

- Next.js full-stack application
- GitHub App authentication and webhooks
- PostgreSQL/Supabase for normalized analytics data
- Prisma for schema and data access
- Background sync through cron and queued workers
- Dashboard charts backed by database snapshots, not direct GitHub API calls

## Documentation

- [Product and implementation plan](docs/project-plan.md)
- [System architecture](docs/architecture.md)
- [Data model](docs/data-model.md)
- [API design](docs/api-design.md)
- [Delivery roadmap](docs/roadmap.md)

