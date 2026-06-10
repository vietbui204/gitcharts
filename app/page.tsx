import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getOverviewData } from "@/lib/dashboard-data";

export default async function Home() {
  const overview = await getOverviewData();

  return <DashboardShell {...overview} />;
}
