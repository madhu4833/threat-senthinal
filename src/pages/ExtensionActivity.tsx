import { useState, useEffect } from 'react';
import { Activity, Mail, Link2, Shield, Download, Filter, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiService } from '@/lib/apiService';
import { cn } from '@/lib/utils';

interface ExtensionActivity {
  id: string;
  type: string;
  data: any;
  timestamp: string;
}

const activityTypeConfig = {
  email_scan: {
    icon: Mail,
    label: 'Email Scan',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  url_check: {
    icon: Link2,
    label: 'URL Check',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50'
  },
  threat_blocked: {
    icon: Shield,
    label: 'Threat Blocked',
    color: 'text-red-600',
    bgColor: 'bg-red-50'
  },
  extension_installed: {
    icon: Download,
    label: 'Extension Installed',
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  }
};

export default function ExtensionActivity() {
  const [activities, setActivities] = useState<ExtensionActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    loadActivities();
    
    // Auto-refresh every 10 seconds for real-time updates
    const interval = setInterval(() => {
      loadActivities();
    }, 10000);
    
    return () => clearInterval(interval);
  }, [filterType]);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getExtensionHistory(
        100,
        filterType === 'all' ? undefined : filterType
      );
      
      if (response.success) {
        setActivities(response.activities || []);
        setLastUpdate(new Date());
      } else {
        // If no activities from server, try getting from getAllActivities
        const allActivities = await apiService.getAllActivities(100);
        if (allActivities.success) {
          setActivities(allActivities.activities || []);
          setLastUpdate(new Date());
        }
      }
    } catch (error) {
      console.error('Failed to load activities:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getThreatLevel = (score: number): string => {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  };

  const getThreatBadgeColor = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const renderActivityDetails = (activity: ExtensionActivity) => {
    const config = activityTypeConfig[activity.type as keyof typeof activityTypeConfig] || {
      icon: Activity,
      label: activity.type,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50'
    };

    const Icon = config.icon;

    return (
      <Card key={activity.id} className="overflow-hidden">
        <CardContent className="p-0">
          <div className="flex items-start gap-4 p-4">
            {/* Icon */}
            <div className={cn("p-3 rounded-lg shrink-0", config.bgColor)}>
              <Icon className={cn("h-5 w-5", config.color)} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h4 className="font-semibold text-sm">{config.label}</h4>
                  <p className="text-xs text-muted-foreground">
                    {formatTimestamp(activity.timestamp)}
                  </p>
                </div>
                
                {activity.type === 'email_scan' && activity.data.score && (
                  <Badge 
                    variant="secondary"
                    className={cn(
                      "text-xs",
                      getThreatBadgeColor(getThreatLevel(activity.data.score))
                    )}
                  >
                    Score: {activity.data.score}/100
                  </Badge>
                )}
                
                {activity.type === 'url_check' && activity.data.isThreat && (
                  <Badge variant="destructive" className="text-xs">
                    Threat Detected
                  </Badge>
                )}
              </div>

              {/* Activity-specific details */}
              {activity.type === 'email_scan' && (
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">From:</span>
                    <span className="font-mono text-xs">{activity.data.from}</span>
                  </div>
                  {activity.data.subject && (
                    <div className="flex items-start gap-2">
                      <span className="text-muted-foreground shrink-0">Subject:</span>
                      <span className="text-xs truncate">{activity.data.subject}</span>
                    </div>
                  )}
                  {activity.data.isPhishing && (
                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                      ⚠️ Phishing attempt detected - {activity.data.threatLevel} threat
                    </div>
                  )}
                </div>
              )}

              {activity.type === 'url_check' && (
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">URL:</span>
                    <span className="font-mono text-xs truncate">{activity.data.url}</span>
                  </div>
                  {activity.data.score && (
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Threat Score:</span>
                      <span className="font-semibold">{activity.data.score}/100</span>
                    </div>
                  )}
                </div>
              )}

              {activity.type === 'threat_blocked' && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                  ✅ Threat successfully blocked: {activity.data.reason}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-page-title text-foreground">Extension Activity</h1>
          <p className="text-metadata mt-1">
            Real-time protection logs from your browser extension
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Last updated: {lastUpdate.toLocaleTimeString()} • Auto-refreshing every 10s
          </p>
        </div>
        <Button onClick={loadActivities} variant="outline" size="sm" disabled={isLoading}>
          <RefreshCw className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Activity Log</CardTitle>
              <CardDescription>
                {activities.length} activities recorded
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Activities</SelectItem>
                  <SelectItem value="email_scan">Email Scans</SelectItem>
                  <SelectItem value="url_check">URL Checks</SelectItem>
                  <SelectItem value="threat_blocked">Threats Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Activities List */}
      <div className="space-y-4">
        {isLoading ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              Loading activities...
            </CardContent>
          </Card>
        ) : activities.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="rounded-full bg-muted p-4">
                  <Activity className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">No Activities Yet</h3>
                  <p className="text-muted-foreground text-sm max-w-md">
                    Extension activities will appear here once you start browsing with the Threat Sentinel extension enabled.
                    Install the extension and visit Gmail or browse websites to see real-time protection logs.
                  </p>
                </div>
                <Button variant="outline" onClick={loadActivities} className="mt-2">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Check Again
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          activities.map(renderActivityDetails)
        )}
      </div>

      {/* Summary Stats */}
      {activities.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Scans
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activities.filter(a => a.type === 'email_scan' || a.type === 'url_check').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Threats Blocked
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {activities.filter(a => a.type === 'threat_blocked').length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Email Scans
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {activities.filter(a => a.type === 'email_scan').length}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
