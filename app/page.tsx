import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getOverviewData } from "@/lib/dashboard-data";

export default function Home() {
  const overview = getOverviewData();

  return <DashboardShell {...overview} />;
}

