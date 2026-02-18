import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useSecurity } from "@/contexts/SecurityContext";
import { format } from "date-fns";

const severityStyles = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-warning/10 text-warning border-warning/20",
  medium: "bg-info/10 text-info border-info/20",
  low: "bg-muted text-muted-foreground border-border",
  safe: "bg-success/10 text-success border-success/20"
};

const statusStyles = {
  open: "bg-warning/10 text-warning",
  investigating: "bg-info/10 text-info",
  contained: "bg-warning/10 text-warning",
  resolved: "bg-success/10 text-success",
  "false-positive": "bg-muted text-muted-foreground"
};

export function RecentIncidentsTable() {
  const { incidents } = useSecurity();
  
  const recentIncidents = incidents.slice(0, 5);
  
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h3 className="text-section-header text-foreground">Recent Incidents</h3>
        <p className="text-metadata">Latest security events</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                Incident ID
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                Type
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                Timestamp
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                Severity
              </th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {recentIncidents.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-sm text-muted-foreground">
                  No recent incidents
                </td>
              </tr>
            ) : (
              recentIncidents.map((incident) => (
                <tr
                  key={incident.id}
                  className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors cursor-pointer"
                >
                  <td className="px-5 py-3 text-sm font-medium text-foreground font-heading">
                    {incident.id}
                  </td>
                  <td className="px-5 py-3 text-sm text-muted-foreground capitalize">
                    {incident.category}
                  </td>
                  <td className="px-5 py-3 text-technical text-muted-foreground">
                    {format(new Date(incident.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs capitalize",
                        severityStyles[incident.severity]
                      )}
                    >
                      {incident.severity}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-xs capitalize",
                        statusStyles[incident.status]
                      )}
                    >
                      {incident.status.replace('-', ' ')}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
