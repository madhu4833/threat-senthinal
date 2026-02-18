import { Download, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const threatData = [
  { date: "Jan 1", threats: 12, scans: 245 },
  { date: "Jan 3", threats: 19, scans: 312 },
  { date: "Jan 5", threats: 8, scans: 198 },
  { date: "Jan 7", threats: 15, scans: 287 },
  { date: "Jan 9", threats: 23, scans: 356 },
  { date: "Jan 11", threats: 11, scans: 223 },
  { date: "Jan 13", threats: 18, scans: 301 },
  { date: "Jan 15", threats: 14, scans: 278 },
];

const logs = [
  { time: "14:32:15", event: "Malware detected", level: "error", details: "Trojan.GenericKD in upload" },
  { time: "14:28:42", event: "Scan completed", level: "info", details: "File scan: invoice.pdf - Clean" },
  { time: "14:21:08", event: "Phishing blocked", level: "warning", details: "Credential harvesting attempt" },
  { time: "14:15:33", event: "URL analyzed", level: "info", details: "https://example.com - Safe" },
  { time: "14:02:19", event: "Email quarantined", level: "warning", details: "Suspicious sender pattern" },
  { time: "13:45:11", event: "System update", level: "info", details: "ML model updated to v2.4.1" },
  { time: "13:32:05", event: "False positive marked", level: "info", details: "INC-2024-0841 reviewed" },
  { time: "13:18:42", event: "Scan completed", level: "info", details: "Batch scan: 45 files - 2 threats" },
];

const levelStyles = {
  error: "text-destructive",
  warning: "text-warning",
  info: "text-muted-foreground",
};

export default function Reports() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-page-title text-foreground">Reports & Logs</h1>
          <p className="text-metadata mt-1">
            Security analytics and activity timeline
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Threats Over Time */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-section-header text-foreground">Threats Over Time</h3>
              <p className="text-metadata">Daily threat detection count</p>
            </div>
            <Button variant="ghost" size="sm">
              <Calendar className="mr-2 h-4 w-4" />
              Last 15 days
            </Button>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={threatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "hsl(220, 9%, 46%)" }}
                  axisLine={{ stroke: "hsl(220, 13%, 91%)" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(220, 9%, 46%)" }}
                  axisLine={{ stroke: "hsl(220, 13%, 91%)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(220, 13%, 91%)",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="threats"
                  stroke="hsl(0, 72%, 51%)"
                  strokeWidth={2}
                  dot={{ fill: "hsl(0, 72%, 51%)", strokeWidth: 0, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scan Volume */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-section-header text-foreground">Scan Volume</h3>
              <p className="text-metadata">Daily scan operations</p>
            </div>
            <Button variant="ghost" size="sm">
              <Calendar className="mr-2 h-4 w-4" />
              Last 15 days
            </Button>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={threatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 91%)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "hsl(220, 9%, 46%)" }}
                  axisLine={{ stroke: "hsl(220, 13%, 91%)" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "hsl(220, 9%, 46%)" }}
                  axisLine={{ stroke: "hsl(220, 13%, 91%)" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(0, 0%, 100%)",
                    border: "1px solid hsl(220, 13%, 91%)",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="scans"
                  stroke="hsl(217, 91%, 60%)"
                  strokeWidth={2}
                  dot={{ fill: "hsl(217, 91%, 60%)", strokeWidth: 0, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity Log */}
      <div className="rounded-lg border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <h3 className="text-section-header text-foreground">Activity Log</h3>
          <p className="text-metadata">Recent system events</p>
        </div>
        <div className="divide-y divide-border">
          {logs.map((log, index) => (
            <div key={index} className="flex items-start gap-4 px-5 py-3">
              <span className="text-technical text-muted-foreground w-16 flex-shrink-0">
                {log.time}
              </span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${levelStyles[log.level as keyof typeof levelStyles]}`}>
                  {log.event}
                </p>
                <p className="text-metadata truncate">
                  {log.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
