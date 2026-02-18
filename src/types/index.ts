// Core Types and Interfaces

export type ThreatLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical';
export type ThreatCategory = 'malware' | 'phishing' | 'spam' | 'ransomware' | 'trojan' | 'virus' | 'spyware' | 'adware' | 'suspicious' | 'clean';
export type ScanStatus = 'pending' | 'scanning' | 'completed' | 'failed';
export type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved' | 'false-positive';
export type QuarantineAction = 'delete' | 'restore' | 'keep';

export interface ThreatSignature {
  id: string;
  name: string;
  type: ThreatCategory;
  pattern: string | RegExp;
  severity: ThreatLevel;
  description: string;
}

export interface ScanResult {
  id: string;
  timestamp: Date;
  type: 'file' | 'url' | 'email';
  target: string;
  status: ScanStatus;
  threatLevel: ThreatLevel;
  category: ThreatCategory;
  score: number;
  confidence: number;
  threats: DetectedThreat[];
  metadata?: {
    fileSize?: number;
    fileType?: string;
    hash?: string;
    ip?: string;
    domain?: string;
    emailHeaders?: any;
  };
}

export interface DetectedThreat {
  id: string;
  signatureId: string;
  name: string;
  type: ThreatCategory;
  severity: ThreatLevel;
  confidence: number;
  description: string;
  recommendation: string;
}

export interface Incident {
  id: string;
  timestamp: Date;
  title: string;
  description: string;
  severity: ThreatLevel;
  status: IncidentStatus;
  category: ThreatCategory;
  source: string;
  affectedAssets: string[];
  assignedTo?: string;
  notes: IncidentNote[];
  resolution?: string;
  resolvedAt?: Date;
}

export interface IncidentNote {
  id: string;
  timestamp: Date;
  author: string;
  content: string;
}

export interface QuarantineItem {
  id: string;
  timestamp: Date;
  type: 'file' | 'email' | 'url';
  name: string;
  source: string;
  threatType: ThreatCategory;
  severity: ThreatLevel;
  scanId: string;
  size?: number;
  hash?: string;
  reviewed: boolean;
  action?: QuarantineAction;
}

export interface EmailThreat {
  id: string;
  timestamp: Date;
  from: string;
  to: string;
  subject: string;
  status: 'blocked' | 'quarantined' | 'delivered' | 'scanning';
  threatType?: ThreatCategory;
  score: number;
  headers: Record<string, string>;
  body?: string;
  attachments: EmailAttachment[];
  analysis: EmailAnalysis;
}

export interface EmailAttachment {
  name: string;
  size: number;
  type: string;
  hash: string;
  isMalicious: boolean;
}

export interface EmailAnalysis {
  spfPass: boolean;
  dkimPass: boolean;
  dmarcPass: boolean;
  hasPhishingIndicators: boolean;
  hasSuspiciousLinks: boolean;
  hasMaliciousAttachments: boolean;
  spamScore: number;
  phishingScore: number;
}

export interface URLReputation {
  url: string;
  timestamp: Date;
  status: 'safe' | 'suspicious' | 'malicious';
  category: string;
  score: number;
  threatTypes: ThreatCategory[];
  blacklisted: boolean;
  reputation: {
    googleSafeBrowsing: boolean;
    phishTank: boolean;
    virustotal: number;
  };
  domainInfo: {
    age: number;
    country: string;
    registrar: string;
  };
}

export interface SystemHealth {
  cpu: number;
  memory: number;
  disk: number;
  network: number;
  services: ServiceStatus[];
}

export interface ServiceStatus {
  name: string;
  status: 'running' | 'stopped' | 'error';
  uptime: number;
  lastCheck: Date;
}

export interface DashboardStats {
  totalScansToday: number;
  threatsDetected: number;
  quarantinedItems: number;
  falsePositives: number;
  emailsScanned: number;
  emailsBlocked: number;
  urlsChecked: number;
  activeIncidents: number;
  systemHealth: SystemHealth;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
  name: string;
  avatar?: string;
  lastLogin: Date;
  permissions: string[];
}

export interface Report {
  id: string;
  title: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  generatedAt: Date;
  period: {
    start: Date;
    end: Date;
  };
  data: {
    totalScans: number;
    threatsBlocked: number;
    topThreats: Array<{ type: string; count: number }>;
    trendData: Array<{ date: string; scans: number; threats: number }>;
  };
}
