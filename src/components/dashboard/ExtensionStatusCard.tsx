import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Puzzle, CheckCircle2, XCircle, Wifi, WifiOff, Download, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { apiService } from '@/lib/apiService';

interface ExtensionStatus {
  installed: boolean;
  connected: boolean;
  version?: string;
  lastSync?: string;
  activities?: number;
  features?: {
    emailScanning: boolean;
    urlProtection: boolean;
    realTimeSync: boolean;
    threatBlocking: boolean;
  };
  stats?: {
    threatsBlocked: number;
    urlsChecked: number;
    emailsScanned: number;
  };
}

export function ExtensionStatusCard() {
  const [status, setStatus] = useState<ExtensionStatus>({
    installed: false,
    connected: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkExtensionStatus();
    loadRecentActivities();
    
    const interval = setInterval(() => {
      checkExtensionStatus();
      loadRecentActivities();
    }, 10000); // Check every 10 seconds for real-time updates
    
    return () => clearInterval(interval);
  }, []);

  const checkExtensionStatus = async () => {
    try {
      setError(null);
      const response = await apiService.getExtensionStatus();
      
      if (response.success) {
        setStatus({
          installed: true,
          connected: true,
          version: response.version,
          lastSync: response.lastSync,
          features: response.features,
          stats: response.stats
        });
      } else {
        setStatus({
          installed: false,
          connected: false
        });
      }
    } catch (error) {
      console.error('Extension status check failed:', error);
      setError('Unable to connect to backend server');
      setStatus({
        installed: false,
        connected: false
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadRecentActivities = async () => {
    try {
      const response = await apiService.getExtensionHistory(5);
      if (response.success) {
        setRecentActivities(response.activities || []);
      }
    } catch (error) {
      console.error('Failed to load activities:', error);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'email_scan': return '📧';
      case 'url_check': return '🔗';
      case 'threat_blocked': return '🛡️';
      case 'extension_installed': return '⚙️';
      default: return '📊';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Puzzle className="h-5 w-5" />
            Browser Extension
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">Loading status...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Puzzle className="h-5 w-5" />
          Browser Extension
        </CardTitle>
        <CardDescription>
          Real-time protection status and activity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Extension Status */}
        <div className="flex items-center justify-between p-3 border rounded-lg">
          <div className="flex items-center gap-3">
            {status.connected ? (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : (
              <XCircle className="h-5 w-5 text-red-500" />
            )}
            <div>
              <div className="font-medium">
                {status.installed ? 'Extension Active' : 'Extension Not Detected'}
              </div>
              {status.version && (
                <div className="text-xs text-muted-foreground">
                  Version {status.version}
                </div>
              )}
            </div>
          </div>
          <Badge variant={status.connected ? 'default' : 'secondary'}>
            {status.connected ? (
              <span className="flex items-center gap-1">
                <Wifi className="h-3 w-3" />
                Connected
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <WifiOff className="h-3 w-3" />
                Offline
              </span>
            )}
          </Badge>
        </div>

        {/* Features Status */}
        {status.features && status.connected && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Active Features</div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(status.features).map(([key, enabled]) => (
                <div
                  key={key}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1.5 rounded text-xs",
                    enabled ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-500"
                  )}
                >
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    enabled ? "bg-green-500" : "bg-gray-300"
                  )} />
                  <span className="capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </div>
              ))}
            </div>
          

        {/* Extension Stats */}
        {status.stats && status.connected && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Protection Stats</div>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center p-2 bg-blue-50 rounded">
                <div className="text-lg font-bold text-blue-600">
                  {status.stats.threatsBlocked}
                </div>
                <div className="text-xs text-blue-700">Blocked</div>
              </div>
              <div className="text-center p-2 bg-purple-50 rounded">
                <div className="text-lg font-bold text-purple-600">
                  {status.stats.urlsChecked}
                </div>
                <div className="text-xs text-purple-700">URLs</div>
              </div>
              <div className="text-center p-2 bg-green-50 rounded">
                <div className="text-lg font-bold text-green-600">
                  {status.stats.emailsScanned}
                </div>
                <div className="text-xs text-green-700">Emails</div>
              </div>
            </div>
          </div>
        )}</div>
        )}

        {/* Recent Activity */}
        {recentActivities.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium">Recent Activity</div>
            <div className="space-y-1">
              {recentActivities.slice(0, 3).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between text-xs p-2 bg-muted/50 rounded"
                >
                  <div className="flex items-center gap-2">
                    <span>{getActivityIcon(activity.type)}</span>
                    <span className="text-muted-foreground">
                      {activity.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <span className="text-muted-foreground">
                    {formatTimeAgo(activity.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2">
          {status.connected && recentActivities.length > 0 && (
            <Button variant="default" className="w-full" asChild>
              <a 
                href="/extension"
                className="flex items-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                View All Activity ({recentActivities.length})
              </a>
            </Button>
          )}
          
          {!status.installed && (
            <Button variant="outline" className="w-full" asChild>
              <a 
                href="https://github.com/yourusername/threat-sentinel/tree/main/browser-extension" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Install Extension
              </a>
            </Button>
          )}
          
          {error && (
            <div className="text-xs text-center text-red-600 pt-1">
              {error}
            </div>
          )}
          
          {status.lastSync && (
            <div className="text-xs text-center text-muted-foreground pt-1">
              Last sync: {formatTimeAgo(status.lastSync)}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
