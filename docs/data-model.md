# Data Model

This document describes the MVP data model. Field names are illustrative and should be converted into a Prisma schema during implementation.

## Entity Overview

```mermaid
erDiagram
  app_users ||--o{ github_accounts : owns
  github_accounts ||--o{ github_installations : has
  github_installations ||--o{ repositories : grants
  repositories ||--o{ repository_snapshots : records
  repositories ||--o{ commits : has
  repositories ||--o{ pull_requests : has
  repositories ||--o{ issues : has
  repositories ||--o{ contributors : has
  repositories ||--o{ workflow_runs : has
  repositories ||--o{ sync_jobs : syncs
  repositories ||--o{ webhook_events : receives
```

## Tables

### app_users

Stores product users.

```txt
id
email
name
avatar_url
created_at
updated_at
```

### github_accounts

Stores GitHub identity metadata.

```txt
id
user_id
github_user_id
login
avatar_url
profile_url
account_type
created_at
updated_at
```

### github_installations

Stores GitHub App installation metadata.

```txt
id
github_account_id
installation_id
target_type
target_login
permissions_json
events_json
created_at
updated_at
```

Do not store long-lived GitHub installation tokens. Generate short-lived installation tokens when needed.

### repositories

Stores tracked repositories.

```txt
id
github_installation_id
github_repo_id
owner
name
full_name
private
default_branch
description
homepage_url
html_url
primary_language
tracked
last_synced_at
last_webhook_at
created_at
updated_at
```

Recommended unique constraints:

```txt
unique(github_repo_id)
unique(owner, name)
```

### repository_snapshots

Stores time-series metric snapshots.

```txt
id
repository_id
captured_at
stars
forks
watchers
open_issues
open_pull_requests
merged_pull_requests_total
commits_total
contributors_total
workflow_success_rate
created_at
```

Recommended indexes:

```txt
index(repository_id, captured_at)
index(captured_at)
```

### commits

Stores recent commit metadata.

```txt
id
repository_id
sha
author_login
author_name
author_email_hash
message
committed_at
html_url
created_at
```

Recommended constraints:

```txt
unique(repository_id, sha)
index(repository_id, committed_at)
```

### pull_requests

Stores pull request lifecycle data.

```txt
id
repository_id
github_pr_id
number
title
state
author_login
created_at_github
updated_at_github
closed_at_github
merged_at_github
additions
deletions
changed_files
comments_count
review_comments_count
html_url
created_at
updated_at
```

### issues

Stores issue lifecycle data.

```txt
id
repository_id
github_issue_id
number
title
state
author_login
created_at_github
updated_at_github
closed_at_github
comments_count
labels_json
html_url
created_at
updated_at
```

GitHub pull requests also appear as issues in some APIs. The sync layer must avoid double-counting by checking whether the issue payload has a `pull_request` field.

### contributors

Stores contributor summary per repository.

```txt
id
repository_id
github_user_id
login
avatar_url
html_url
contributions
last_contributed_at
created_at
updated_at
```

### languages

Stores language byte breakdown per repository.

```txt
id
repository_id
language
bytes
percentage
captured_at
created_at
```

### workflow_runs

Stores GitHub Actions workflow run metadata.

```txt
id
repository_id
github_run_id
workflow_name
status
conclusion
event
branch
run_started_at
updated_at_github
duration_seconds
html_url
created_at
updated_at
```

### sync_jobs

Stores background work.

```txt
id
repository_id
job_type
status
priority
dedupe_key
attempt_count
max_attempts
scheduled_for
started_at
finished_at
error_message
metadata_json
created_at
updated_at
```

Job statuses:

```txt
pending
running
succeeded
failed
cancelled
```

Job types:

```txt
initial_sync
repo_metadata_sync
activity_sync
issue_sync
pull_request_sync
commit_sync
workflow_sync
snapshot_sync
webhook_reconcile
```

### webhook_events

Stores webhook event metadata for debugging and idempotency.

```txt
id
github_delivery_id
repository_id
event_type
action
received_at
processed_at
status
payload_summary_json
error_message
created_at
```

Recommended constraint:

```txt
unique(github_delivery_id)
```

### github_api_cache

Optional table for ETag and conditional requests.

```txt
id
installation_id
resource_key
etag
last_modified
last_status
last_checked_at
created_at
updated_at
```

## Snapshot Policy

Create snapshots:

- After initial sync.
- After webhook-driven sync for important changes.
- During scheduled sync.
- After manual refresh.

Avoid writing duplicate snapshots if no metric changed and the last snapshot is recent. A practical rule:

```txt
if metrics changed OR last snapshot older than 1 hour:
  create new snapshot
else:
  update repository last_synced_at only
```

