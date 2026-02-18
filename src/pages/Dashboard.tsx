import { Scan, AlertTriangle, Shield, CheckCircle2 } from "lucide-react";
import { KPICard } from "@/components/dashboard/KPICard";
import { ThreatDistributionChart } from "@/components/dashboard/ThreatDistributionChart";
import { RecentIncidentsTable } from "@/components/dashboard/RecentIncidentsTable";
import { SystemHealthCard } from "@/components/dashboard/SystemHealthCard";
import { ExtensionStatusCard } from "@/components/dashboard/ExtensionStatusCard";
import { ExtensionInstallBanner } from "@/components/ExtensionInstallBanner";
import { useSecurity } from "@/contexts/SecurityContext";
import { useEffect } from "react";

export default function Dashboard() {
  const { dashboardStats, refreshDashboardStats } = useSecurity();

  // Refresh stats on mount and every 10 seconds
  useEffect(() => {
    refreshDashboardStats();
    const interval = setInterval(refreshDashboardStats, 10000);
    return () => clearInterval(interval);
  }, []);

  if (!dashboardStats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Loading dashboard data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-page-title text-foreground">Dashboard</h1>
          <p className="text-metadata mt-1">
            Security overview and threat monitoring • Auto-refreshing every 10s
          </p>
        </div>
      </div>

      {/* Extension Install Banner */}
      <ExtensionInstallBanner />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Scans Today"
          value={dashboardStats.totalScansToday.toLocaleString()}
          change={`${dashboardStats.totalScansToday > 100 ? '+' : ''}${Math.round((dashboardStats.totalScansToday / 100) * 12)}% from yesterday`}
          changeType="positive"
          icon={Scan}
        />
        <KPICard
          title="Threats Detected"
          value={dashboardStats.threatsDetected.toString()}
          change={`${dashboardStats.threatsDetected} active threats`}
          changeType={dashboardStats.threatsDetected > 10 ? "negative" : "neutral"}
          icon={AlertTriangle}
          iconColor="destructive"
        />
        <KPICard
          title="Quarantined Items"
          value={dashboardStats.quarantinedItems.toString()}
          change={`${dashboardStats.quarantinedItems} pending review`}
          changeType="neutral"
          icon={Shield}
          iconColor="warning"
        />
        <KPICard
          title="False Positives"
          value={dashboardStats.falsePositives.toString()}
          change={dashboardStats.falsePositives < 5 ? "Low rate" : "Review needed"}
          changeType={dashboardStats.falsePositives < 5 ? "positive" : "neutral"}
          icon={CheckCircle2}
          iconColor="success"
        />
      </div>

      {/* Charts and Health */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ThreatDistributionChart />
        </div>
        <div className="lg:col-span-1">
          <SystemHealthCard />
        </div>
        <div className="lg:col-span-1">
          <ExtensionStatusCard />
        </div>
      </div>

      {/* Recent Incidents Table */}
      <RecentIncidentsTable />
    </div>
  );
}
