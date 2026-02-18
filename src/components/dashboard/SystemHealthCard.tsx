import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { useSecurity } from "@/contexts/SecurityContext";
import type { ServiceStatus } from "@/types";

type HealthStatus = "operational" | "degraded" | "down";

interface HealthItem {
  name: string;
  status: HealthStatus;
  latency?: string;
}

function getHealthStatus(service: ServiceStatus): HealthStatus {
  if (service.status === 'running' && service.uptime > 99.5) return 'operational';
  if (service.status === 'running' && service.uptime > 95) return 'degraded';
  return 'down';
}

const statusConfig = {
  operational: {
    icon: CheckCircle2,
    color: "text-success",
    bg: "bg-success/10",
    label: "Operational",
  },
  degraded: {
    icon: AlertCircle,
    color: "text-warning",
    bg: "bg-warning/10",
    label: "Degraded",
  },
  down: {
    icon: XCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
    label: "Down",
  },
};

export function SystemHealthCard() {
  const { dashboardStats } = useSecurity();
  
  if (!dashboardStats) {
    return <div className="rounded-lg border border-border bg-card p-5">Loading...</div>;
  }
  
  const healthItems: HealthItem[] = dashboardStats.systemHealth.services.map(service => ({
    name: service.name,
    status: getHealthStatus(service),
    latency: `${Math.round(service.uptime * 10)}ms`
  }));
  
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="text-section-header text-foreground">System Health</h3>
      <p className="text-metadata">Service status overview</p>
      <div className="mt-4 space-y-3">
        {healthItems.map((item) => {
          const config = statusConfig[item.status];
          const Icon = config.icon;
          return (
            <div
              key={item.name}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Icon className={cn("h-4 w-4", config.color)} />
                <span className="text-sm text-foreground">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {item.latency && (
                  <span className="text-technical text-muted-foreground">
                    {item.latency}
                  </span>
                )}
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    config.bg,
                    config.color
                  )}
                >
                  {config.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
