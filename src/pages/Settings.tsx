import { Settings as SettingsIcon, Bell, Shield, Database, Key } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const settingsSections = [
  {
    icon: Bell,
    title: "Notifications",
    description: "Configure alert preferences",
    settings: [
      { id: "email-alerts", label: "Email alerts for critical threats", enabled: true },
      { id: "daily-digest", label: "Daily security digest", enabled: true },
      { id: "false-positive", label: "False positive notifications", enabled: false },
    ],
  },
  {
    icon: Shield,
    title: "Detection",
    description: "Tune detection sensitivity",
    settings: [
      { id: "aggressive-scan", label: "Aggressive scanning mode", enabled: false },
      { id: "sandbox", label: "Enable sandbox analysis", enabled: true },
      { id: "ml-detection", label: "ML-based detection", enabled: true },
    ],
  },
  {
    icon: Database,
    title: "Data Retention",
    description: "Manage data storage policies",
    settings: [
      { id: "auto-delete", label: "Auto-delete resolved incidents (30 days)", enabled: true },
      { id: "quarantine-cleanup", label: "Auto-cleanup quarantine (90 days)", enabled: false },
    ],
  },
];

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">
          System configuration and preferences
        </p>
      </div>

      <div className="space-y-4">
        {settingsSections.map((section) => (
          <div key={section.title} className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-md bg-muted p-2">
                <section.icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">{section.title}</h3>
                <p className="text-xs text-muted-foreground">{section.description}</p>
              </div>
            </div>
            <div className="space-y-4">
              {section.settings.map((setting) => (
                <div key={setting.id} className="flex items-center justify-between">
                  <Label htmlFor={setting.id} className="text-sm text-foreground cursor-pointer">
                    {setting.label}
                  </Label>
                  <Switch id={setting.id} defaultChecked={setting.enabled} />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* API Keys Section */}
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-md bg-muted p-2">
              <Key className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">API Keys</h3>
              <p className="text-xs text-muted-foreground">Manage API access tokens</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
            <div>
              <p className="text-sm font-mono text-foreground">sg_api_••••••••••••••••</p>
              <p className="text-xs text-muted-foreground">Created: Jan 1, 2024</p>
            </div>
            <Button variant="outline" size="sm">Regenerate</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
