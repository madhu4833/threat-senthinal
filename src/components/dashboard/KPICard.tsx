import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  iconColor?: "default" | "destructive" | "warning" | "success";
}

export function KPICard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  iconColor = "default",
}: KPICardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-section-header text-muted-foreground">{title}</p>
          <p className="mt-2 text-kpi text-foreground">{value}</p>
          {change && (
            <p
              className={cn(
                "mt-1 text-xs",
                changeType === "positive" && "text-success",
                changeType === "negative" && "text-destructive",
                changeType === "neutral" && "text-muted-foreground"
              )}
            >
              {change}
            </p>
          )}
        </div>
        <div
          className={cn(
            "rounded-md p-2",
            iconColor === "default" && "bg-muted text-foreground",
            iconColor === "destructive" && "bg-destructive/10 text-destructive",
            iconColor === "warning" && "bg-warning/10 text-warning",
            iconColor === "success" && "bg-success/10 text-success"
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
