import { useState, useEffect } from "react";
import { Filter, Download, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { apiService } from "@/lib/apiService";
import { format } from "date-fns";

interface Incident {
  id: string;
  category: string;
  source: string;
  severity: string;
  status: string;
  timestamp: string;
  details: string;
}

const severityStyles = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-warning/10 text-warning border-warning/20",
  medium: "bg-info/10 text-info border-info/20",
  low: "bg-muted text-muted-foreground border-border",
};

const statusStyles = {
  investigating: "bg-warning/10 text-warning",
  contained: "bg-info/10 text-info",
  resolved: "bg-success/10 text-success",
};

export default function Incidents() {
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadIncidents = async () => {
    try {
      const response = await apiService.getIncidents();
      if (response.success) {
        setIncidents(response.incidents);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Failed to load incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();
    const interval = setInterval(loadIncidents, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    if (severityFilter !== "all" && incident.severity !== severityFilter) return false;
    if (statusFilter !== "all" && incident.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-page-title text-foreground">Incidents</h1>
          <p className="text-metadata mt-1">
            Security incidents and threat events • Last updated: {format(lastUpdate, 'HH:mm:ss')} • Auto-refreshing every 10s
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={loadIncidents} disabled={loading}>
            <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="investigating">Investigating</SelectItem>
            <SelectItem value="contained">Contained</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-metadata">
          {filteredIncidents.length} incidents
        </span>
      </div>

      {/* Incidents Table */}
      <div className="rounded-lg border border-border bg-card">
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
                  Source
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                  Severity
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                  Detection
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                  Status
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">
                  Timestamp
                </th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {loading && incidents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted-foreground">
                    Loading incidents...
                  </td>
                </tr>
              ) : filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted-foreground">
                    No incidents found
                  </td>
                </tr>
              ) : (
                filteredIncidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors cursor-pointer"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-foreground font-heading">
                      {incident.id}
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground capitalize">
                      {incident.category}
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">
                      {incident.source}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs capitalize",
                          severityStyles[incident.severity as keyof typeof severityStyles]
                        )}
                      >
                        {incident.severity}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-sm text-muted-foreground">
                      Auto Detection
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-xs capitalize",
                          statusStyles[incident.status as keyof typeof statusStyles]
                        )}
                      >
                        {incident.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-technical text-muted-foreground">
                      {format(new Date(incident.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                    </td>
                    <td className="px-5 py-4">
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
