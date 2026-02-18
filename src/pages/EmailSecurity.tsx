import { useState, useEffect } from "react";
import { Mail, Shield, CheckCircle2, AlertTriangle, XCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { apiService } from "@/lib/apiService";
import { formatDistanceToNow } from "date-fns";

interface EmailScan {
  id: string;
  from: string;
  subject: string;
  status: string;
  reason: string | null;
  timestamp: string;
  score: number;
}

const statusConfig = {
  blocked: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10" },
  quarantined: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
  delivered: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10" },
};

export default function EmailSecurity() {
  const [emails, setEmails] = useState<EmailScan[]>([]);
  const [stats, setStats] = useState({ scannedToday: 0, blocked: 0, quarantined: 0, delivered: 0 });
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadEmails = async () => {
    try {
      const response = await apiService.getRecentEmails(50);
      if (response.success) {
        setEmails(response.emails);
        setStats(response.stats);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Failed to load emails:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmails();
    const interval = setInterval(loadEmails, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Email Security</h1>
          <p className="text-sm text-muted-foreground">
            Monitor and protect email communications • Auto-refreshing every 10s
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadEmails} disabled={loading}>
          <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-2xl font-semibold">{stats.scannedToday.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Scanned Today</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-2xl font-semibold">{stats.blocked}</p>
          <p className="text-xs text-muted-foreground">Blocked</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-2xl font-semibold">{stats.quarantined}</p>
          <p className="text-xs text-muted-foreground">Quarantined</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-2xl font-semibold">{stats.delivered}</p>
          <p className="text-xs text-muted-foreground">Delivered</p>
        </div>
      </div>

      {/* Recent Emails */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-medium text-foreground">Recent Email Activity</h3>
          <p className="text-xs text-muted-foreground">Latest scanned emails</p>
        </div>
        <div className="divide-y divide-border">
          {loading && emails.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              Loading email scans...
            </div>
          ) : emails.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              No email scans yet
            </div>
          ) : (
            emails.map((email) => {
              const config = statusConfig[email.status as keyof typeof statusConfig];
              const Icon = config.icon;
              return (
                <div key={email.id} className="flex items-center gap-4 px-5 py-4">
                  <div className={cn("rounded-md p-2", config.bg)}>
                    <Icon className={cn("h-4 w-4", config.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {email.subject}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      From: {email.from}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="secondary"
                      className={cn("text-xs capitalize", config.bg, config.color)}
                    >
                      {email.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(email.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
