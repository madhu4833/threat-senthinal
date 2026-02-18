import { useState, useEffect } from "react";
import { Link2, Search, CheckCircle2, AlertTriangle, XCircle, Globe, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { apiService } from "@/lib/apiService";
import { formatDistanceToNow } from "date-fns";

interface URLCheck {
  id: string;
  url: string;
  status: string;
  category: string;
  score: number;
  timestamp: string;
}

const statusConfig = {
  malicious: { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", label: "Malicious" },
  suspicious: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10", label: "Suspicious" },
  safe: { icon: CheckCircle2, color: "text-success", bg: "bg-success/10", label: "Safe" },
};

export default function URLReputation() {
  const [urlInput, setUrlInput] = useState("");
  const [urls, setUrls] = useState<URLCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadURLs = async () => {
    try {
      const response = await apiService.getRecentURLs(50);
      if (response.success) {
        setUrls(response.urls);
      }
    } catch (error) {
      console.error('Failed to load URLs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckURL = async () => {
    if (!urlInput.trim()) return;
    setChecking(true);
    try {
      await apiService.scanURL(urlInput);
      setUrlInput("");
      await loadURLs(); // Refresh the list
    } catch (error) {
      console.error('Failed to check URL:', error);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    loadURLs();
    const interval = setInterval(loadURLs, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">URL Reputation</h1>
          <p className="text-sm text-muted-foreground">
            Check URL safety and reputation scores • Auto-refreshing every 10s
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadURLs} disabled={loading}>
          <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* URL Check Input */}
      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="text-sm font-medium text-foreground mb-3">Check URL</h3>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter URL to check..."
              className="pl-10"
            />
          </div>
          <Button onClick={handleCheckURL} disabled={checking || !urlInput.trim()}>
            <Search className="mr-2 h-4 w-4" />
            {checking ? "Checking..." : "Check"}
          </Button>
        </div>
      </div>

      {/* Recent Checks */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-sm font-medium text-foreground">Recent URL Checks</h3>
          <p className="text-xs text-muted-foreground">Latest analyzed URLs</p>
        </div>
        <div className="divide-y divide-border">
          {loading && urls.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              Loading URL checks...
            </div>
          ) : urls.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              No URL checks yet - check a URL above to get started
            </div>
          ) : (
            urls.map((item) => {
              const config = statusConfig[item.status as keyof typeof statusConfig];
              const Icon = config.icon;
              return (
                <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                  <div className={cn("rounded-md p-2", config.bg)}>
                    <Icon className={cn("h-4 w-4", config.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-mono text-foreground truncate">
                      {item.url}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.category} • Score: {item.score}/100
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="secondary"
                      className={cn("text-xs", config.bg, config.color)}
                    >
                      {config.label}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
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
