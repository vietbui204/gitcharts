import {
  ArrowsClockwise,
  ChartLineUp,
  GitBranch,
  GitPullRequest,
  Pulse,
  Star,
  WarningCircle
} from "@phosphor-icons/react/dist/ssr";
import { ActivityChart, GrowthChart } from "@/components/dashboard/charts";
import type { Contributor, RepositorySummary, SyncEvent } from "@/lib/dashboard-data";
import { cn, formatCompact, formatPercent } from "@/lib/utils";

type DashboardShellProps = {
  totals: {
    stars: number;
    forks: number;
    openIssues: number;
    openPullRequests: number;
    commitsThisWeek: number;
  };
  repositories: RepositorySummary[];
  contributors: Contributor[];
  syncEvents: SyncEvent[];
};

export function DashboardShell({ totals, repositories, contributors, syncEvents }: DashboardShellProps) {
  return (
    <main className="min-h-[100dvh] px-4 py-4 text-ink sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1440px] gap-6">
        <aside className="hidden w-64 shrink-0 border-r border-line pr-5 lg:block">
          <div className="sticky top-4">
            <div className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-3 shadow-panel">
              <div className="grid size-10 place-items-center rounded-md bg-ink text-white">
                <ChartLineUp size={22} weight="bold" />
              </div>
              <div>
                <p className="text-sm font-semibold">Git Charts</p>
                <p className="text-xs text-muted">GitHub analytics MVP</p>
              </div>
            </div>

            <nav className="mt-5 space-y-1 text-sm">
              {["Overview", "Repositories", "Sync Jobs", "Settings"].map((item, index) => (
                <a
                  className={cn(
                    "flex items-center rounded-md px-3 py-2 font-medium text-muted transition hover:bg-white hover:text-ink",
                    index === 0 && "bg-white text-ink shadow-sm ring-1 ring-line"
                  )}
                  href="#"
                  key={item}
                >
                  {item}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">Repository intelligence</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">GitHub activity dashboard</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                Webhooks keep active repositories fresh, scheduled sync repairs missed events, and charts read from
                database snapshots.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-line bg-panel px-3 py-2 text-sm shadow-sm">
              <Pulse size={18} className="text-success" weight="fill" />
              <span className="font-medium">Live sync enabled</span>
            </div>
          </header>

          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <MetricCard icon={<Star size={20} weight="fill" />} label="Stars" value={formatCompact(totals.stars)} trend="+6.8%" />
            <MetricCard icon={<GitBranch size={20} />} label="Forks" value={formatCompact(totals.forks)} trend="+4.2%" />
            <MetricCard icon={<WarningCircle size={20} />} label="Open issues" value={totals.openIssues.toString()} trend="-9.1%" />
            <MetricCard
              icon={<GitPullRequest size={20} />}
              label="Open PRs"
              value={totals.openPullRequests.toString()}
              trend="+2.4%"
            />
            <MetricCard
              icon={<ArrowsClockwise size={20} />}
              label="Commits/week"
              value={totals.commitsThisWeek.toString()}
              trend="+18.5%"
            />
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.9fr]">
            <Panel title="Star growth" subtitle="Primary tracked repository over the last 7 days">
              <GrowthChart repositories={repositories} />
            </Panel>
            <Panel title="Commit and PR activity" subtitle="Webhook-driven activity signal">
              <ActivityChart repositories={repositories} />
            </Panel>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.8fr_0.8fr]">
            <Panel title="Tracked repositories" subtitle="Ranked by current activity">
              <div className="space-y-3">
                {repositories.map((repo) => (
                  <RepositoryRow key={repo.id} repo={repo} />
                ))}
              </div>
            </Panel>

            <Panel title="Contributors" subtitle="Contribution activity this week">
              <div className="space-y-4">
                {contributors.map((contributor) => (
                  <div className="flex items-center justify-between gap-3" key={contributor.login}>
                    <div>
                      <p className="font-medium">{contributor.login}</p>
                      <p className="text-xs text-muted">
                        {contributor.pullRequests} PRs · {contributor.issuesClosed} issues closed
                      </p>
                    </div>
                    <span className="rounded-md bg-canvas px-2 py-1 font-mono text-xs font-semibold">
                      {contributor.contributions}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Sync health" subtitle="Latest ingestion events">
              <div className="space-y-3">
                {syncEvents.map((event) => (
                  <div className="rounded-md border border-line bg-canvas p-3" key={event.id}>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium">{event.repo}</p>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          event.status === "succeeded" && "bg-green-50 text-success",
                          event.status === "running" && "bg-blue-50 text-accent",
                          event.status === "failed" && "bg-red-50 text-danger"
                        )}
                      >
                        {event.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">{event.message}</p>
                    <p className="mt-2 font-mono text-[11px] uppercase text-muted">{event.type} · {event.occurredAt}</p>
                  </div>
                ))}
              </div>
            </Panel>
          </section>
        </section>
      </div>
    </main>
  );
}

type MetricCardProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
};

function MetricCard({ icon, label, value, trend }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-line bg-panel p-4 shadow-panel">
      <div className="flex items-center justify-between text-muted">
        <span className="grid size-9 place-items-center rounded-md bg-canvas">{icon}</span>
        <span className="text-xs font-semibold text-success">{trend}</span>
      </div>
      <p className="mt-4 text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

type PanelProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

function Panel({ title, subtitle, children }: PanelProps) {
  return (
    <div className="rounded-lg border border-line bg-panel p-4 shadow-panel">
      <div className="mb-4">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function RepositoryRow({ repo }: { repo: RepositorySummary }) {
  return (
    <div className="rounded-md border border-line bg-white p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">{repo.fullName}</p>
          <p className="mt-1 max-w-xl text-sm text-muted">{repo.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-full bg-canvas px-2 py-1">{repo.language}</span>
            <span>{formatCompact(repo.stars)} stars</span>
            <span>{formatCompact(repo.forks)} forks</span>
            <span>{repo.openIssues} issues</span>
          </div>
        </div>
        <div className="shrink-0 rounded-md bg-canvas px-3 py-2 text-right">
          <p className="text-xs text-muted">Workflow health</p>
          <p className="text-sm font-semibold">{formatPercent(repo.workflowSuccessRate)}</p>
        </div>
      </div>
    </div>
  );
}
