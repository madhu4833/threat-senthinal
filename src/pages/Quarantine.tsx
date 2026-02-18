import { useState, useEffect } from "react";
import { Shield, FileText, Mail, AlertTriangle, Eye, RotateCcw, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { apiService } from "@/lib/apiService";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface QuarantineItem {
  id: string;
  name: string;
  type: string;
  reason: string;
  quarantinedAt: string;
  size: number;
}

export default function Quarantine() {
  const [items, setItems] = useState<QuarantineItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQuarantine = async () => {
    try {
      const response = await apiService.getQuarantineItems();
      if (response.success) {
        setItems(response.items);
      }
    } catch (error) {
      console.error('Failed to load quarantine items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuarantine();
    const interval = setInterval(loadQuarantine, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-page-title text-foreground">Quarantine</h1>
          <p className="text-metadata mt-1">
            Isolated files and emails pending review • Auto-refreshing every 10s
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadQuarantine} disabled={loading}>
          <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* Warning Banner */}
      <div className="flex items-start gap-3 rounded-lg border border-warning/30 bg-warning/5 p-4">
        <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-foreground">
            Quarantined items are isolated for safety
          </p>
          <p className="text-metadata mt-1">
            Files in quarantine cannot execute or cause harm. Review each item carefully before restoring.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-kpi">{items.length}</p>
          <p className="text-metadata">Total Items</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-kpi">
            {items.filter((i) => i.type === "file").length}
          </p>
          <p className="text-metadata">Files</p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3">
          <p className="text-kpi">
            {items.filter((i) => i.type === "email").length}
          </p>
          <p className="text-metadata">Emails</p>
        </div>
      </div>

      {/* Quarantine List */}
      <div className="space-y-3">
        {loading && items.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
            Loading quarantine items...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground">No Quarantined Items</p>
            <p className="text-xs text-muted-foreground mt-1">
              Threats will appear here when detected
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="rounded-md bg-muted p-2">
                    {item.type === "file" ? (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Mail className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-metadata">
                      <span>{item.type === 'file' ? 'File' : 'Email'}</span>
                      <span>•</span>
                      <span>{(item.size / 1024).toFixed(1)} KB</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant="outline" className="text-xs bg-destructive/10 text-destructive border-destructive/20">
                        {item.reason}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="mr-1 h-3 w-3" />
                    Review
                  </Button>
                  <Button variant="outline" size="sm">
                    <RotateCcw className="mr-1 h-3 w-3" />
                    Restore
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete permanently?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete "{item.name}" from quarantine.
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(item.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
              <p className="mt-2 text-metadata">
                Quarantined {formatDistanceToNow(new Date(item.quarantinedAt), { addSuffix: true })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
