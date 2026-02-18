import { useState, useRef } from "react";
import { Upload, Link2, Mail, Shield, AlertTriangle, CheckCircle2, FileText, Clock, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useSecurity } from "@/contexts/SecurityContext";
import type { ScanResult } from "@/types";

export default function ScanCenter() {
  const [activeTab, setActiveTab] = useState<"file" | "url" | "email">("file");
  const [urlInput, setUrlInput] = useState("");
  const [emailSender, setEmailSender] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { performFileScan, performURLScan, performEmailScan, isScanning } = useSecurity();

  const handleFileScan = async () => {
    if (!selectedFile) return;
    const result = await performFileScan(selectedFile);
    setScanResult(result);
  };

  const handleURLScan = async () => {
    if (!urlInput.trim()) return;
    const result = await performURLScan(urlInput);
    setScanResult(result);
  };

  const handleEmailScan = async () => {
    if (!emailInput.trim() || !emailSubject.trim()) return;
    const result = await performEmailScan(emailInput, emailSubject, emailSender || "unknown@sender.com");
    setScanResult(result);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setScanResult(null);
    }
  };

  const resetTab = () => {
    setScanResult(null);
    setSelectedFile(null);
    setUrlInput("");
    setEmailSender("");
    setEmailSubject("");
    setEmailInput("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'safe':
        return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30';
      case 'low':
        return 'bg-blue-500/20 text-blue-700 dark:text-blue-400 border border-blue-500/30';
      case 'medium':
        return 'bg-orange-500/20 text-orange-700 dark:text-orange-400 border border-orange-500/30';
      case 'high':
        return 'bg-red-500/20 text-red-700 dark:text-red-400 border border-red-500/30';
      case 'critical':
        return 'bg-red-600/30 text-red-800 dark:text-red-300 border-2 border-red-600/50';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getThreatIcon = (level: string) => {
    switch (level) {
      case 'safe':
        return <CheckCircle2 className="h-6 w-6" />;
      case 'low':
        return <Shield className="h-6 w-6" />;
      case 'medium':
      case 'high':
      case 'critical':
        return <AlertTriangle className="h-6 w-6" />;
      default:
        return <Shield className="h-6 w-6" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-page-title text-foreground">Scan Center</h1>
        <p className="text-metadata mt-1">
          Analyze files, URLs, and email content for threats
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Scan Input Panel */}
        <div className="rounded-lg border border-border bg-card">
          {/* Tabs */}
          <div className="flex border-b border-border">
            {[
              { id: "file", icon: Upload, label: "File" },
              { id: "url", icon: Link2, label: "URL" },
              { id: "email", icon: Mail, label: "Email" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as "file" | "url" | "email");
                  resetTab();
                }}
                className={cn(
                  "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                  activeTab === tab.id
                    ? "border-b-2 border-primary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-5">
            {activeTab === "file" && (
              <div className="space-y-4">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm font-medium text-foreground">
                    {selectedFile ? selectedFile.name : "Drop files here or click to upload"}
                  </p>
                  <p className="mt-1 text-metadata">
                    Supports: EXE, DLL, PDF, DOC, ZIP (max 50MB)
                  </p>
                  {selectedFile && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Size: {(selectedFile.size / 1024).toFixed(2)} KB
                    </p>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button 
                  className="w-full" 
                  onClick={handleFileScan} 
                  disabled={isScanning || !selectedFile}
                >
                  {isScanning ? "Scanning..." : "Scan File"}
                </Button>
              </div>
            )}

            {activeTab === "url" && (
              <div className="space-y-4">
                <div>
                  <label className="text-section-header text-foreground">
                    URL to analyze
                  </label>
                  <Input
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/suspicious-page"
                    className="mt-1.5"
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleURLScan} 
                  disabled={isScanning || !urlInput.trim()}
                >
                  {isScanning ? "Analyzing..." : "Analyze URL"}
                </Button>
              </div>
            )}

            {activeTab === "email" && (
              <div className="space-y-4">
                <div>
                  <label className="text-section-header text-foreground">Sender</label>
                  <Input
                    value={emailSender}
                    onChange={(e) => setEmailSender(e.target.value)}
                    placeholder="sender@example.com"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label className="text-section-header text-foreground">Subject</label>
                  <Input
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email subject"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label className="text-section-header text-foreground">
                    Email content
                  </label>
                  <Textarea
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Paste email content here..."
                    className="mt-1.5 min-h-[120px]"
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleEmailScan} 
                  disabled={isScanning || !emailInput.trim() || !emailSubject.trim()}
                >
                  {isScanning ? "Checking..." : "Check Email"}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Scan Result Panel */}
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="text-section-header text-foreground">Scan Result</h3>
          
          {!scanResult && !isScanning && (
            <div className="mt-8 text-center">
              <Shield className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <p className="mt-3 text-sm text-muted-foreground">
                No scan results yet. Submit a file, URL, or email to analyze.
              </p>
            </div>
          )}

          {isScanning && (
            <div className="mt-8 text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-muted border-t-primary" />
              <p className="mt-3 text-sm text-muted-foreground">
                Analyzing content...
              </p>
            </div>
          )}

          {scanResult && !isScanning && (
            <div className="mt-4 space-y-4">
              {/* Status Banner */}
              <div className={cn("flex items-center gap-3 rounded-lg p-4", getThreatLevelColor(scanResult.threatLevel))}>
                {getThreatIcon(scanResult.threatLevel)}
                <div className="flex-1">
                  <p className="font-semibold capitalize text-lg">{scanResult.threatLevel} Risk</p>
                  <p className="text-xs opacity-90">{scanResult.threats.length} threat(s) detected • Category: {scanResult.category}</p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Target:</span>
                  <span className="text-sm font-medium flex-1 truncate">{scanResult.target}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Scanned:</span>
                  <span className="text-sm font-medium">{new Date(scanResult.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Threat Score</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className={cn(
                          "h-full transition-all",
                          scanResult.score >= 75 ? "bg-red-500" : 
                          scanResult.score >= 50 ? "bg-orange-500" : 
                          scanResult.score >= 25 ? "bg-blue-500" : "bg-emerald-500"
                        )}
                        style={{ width: `${scanResult.score}%` }}
                      />
                    </div>
                    <span className="text-sm font-bold font-heading min-w-[3rem] text-right">{scanResult.score}/100</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Confidence</span>
                  <span className="text-sm font-medium font-heading">{scanResult.confidence}%</span>
                </div>
                {scanResult.metadata?.hash && (
                  <div className="flex items-start gap-2 text-sm">
                    <Hash className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="text-muted-foreground">Hash:</span>
                      <p className="font-mono text-xs truncate">{scanResult.metadata.hash}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Threats */}
              {scanResult.threats.length > 0 && (
                <div className="border-t border-border pt-4 space-y-2">
                  <h4 className="text-sm font-semibold">Detected Threats</h4>
                  {scanResult.threats.map((threat) => (
                    <div key={threat.id} className="bg-muted/30 rounded-lg p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{threat.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">{threat.type}</p>
                        </div>
                        <Badge variant="outline" className={getThreatLevelColor(threat.severity)}>
                          {threat.severity}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{threat.description}</p>
                      <div className="text-xs bg-background/50 p-2 rounded">
                        <span className="font-semibold">→ </span>
                        {threat.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={resetTab}>
                  New Scan
                </Button>
                {scanResult.threatLevel !== "safe" && (
                  <Button variant="destructive" className="flex-1">
                    Quarantine
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
