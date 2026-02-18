import type {
  ScanResult,
  Incident,
  QuarantineItem,
  EmailThreat,
  URLReputation,
  DashboardStats,
  User,
  Report,
  SystemHealth,
} from '@/types';

// In-memory data store (in production, use proper database)
class DataStore {
  private scanResults: ScanResult[] = [];
  private incidents: Incident[] = [];
  private quarantineItems: QuarantineItem[] = [];
  private emailThreats: EmailThreat[] = [];
  private urlReputations: URLReputation[] = [];
  private users: User[] = [];
  private reports: Report[] = [];
  
  constructor() {
    this.initializeMockData();
  }
  
  // Initialize with some mock data
  private initializeMockData() {
    // Add some historical scan results
    const now = new Date();
    for (let i = 0; i < 50; i++) {
      const timestamp = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);
      const isThreat = Math.random() > 0.7;
      
      this.scanResults.push({
        id: `scan_${i}`,
        timestamp,
        type: ['file', 'url', 'email'][Math.floor(Math.random() * 3)] as any,
        target: `target_${i}`,
        status: 'completed',
        threatLevel: isThreat ? ['medium', 'high', 'critical'][Math.floor(Math.random() * 3)] as any : 'safe',
        category: isThreat ? ['phishing', 'malware', 'spam'][Math.floor(Math.random() * 3)] as any : 'clean',
        score: isThreat ? 40 + Math.floor(Math.random() * 60) : Math.floor(Math.random() * 30),
        confidence: 70 + Math.floor(Math.random() * 30),
        threats: []
      });
    }
    
    // Add some incidents
    this.incidents = [
      {
        id: 'inc_001',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        title: 'Multiple Phishing Attempts Detected',
        description: 'Series of phishing emails targeting finance department',
        severity: 'high',
        status: 'investigating',
        category: 'phishing',
        source: 'Email Gateway',
        affectedAssets: ['mail.company.com', 'finance@company.com'],
        assignedTo: 'John Doe',
        notes: [
          {
            id: 'note_1',
            timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
            author: 'John Doe',
            content: 'Investigating email source and affected users'
          }
        ]
      },
      {
        id: 'inc_002',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        title: 'Ransomware Detected on Workstation',
        description: 'WannaCry variant found on employee workstation',
        severity: 'critical',
        status: 'contained',
        category: 'ransomware',
        source: 'Endpoint Protection',
        affectedAssets: ['DESKTOP-WKS-042'],
        assignedTo: 'Jane Smith',
        notes: [
          {
            id: 'note_2',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
            author: 'Jane Smith',
            content: 'Workstation isolated from network'
          }
        ]
      },
      {
        id: 'inc_003',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        title: 'Suspicious Network Traffic',
        description: 'Unusual outbound connections to unknown IPs',
        severity: 'medium',
        status: 'open',
        category: 'suspicious',
        source: 'Network Monitoring',
        affectedAssets: ['10.0.1.45'],
        notes: []
      }
    ];
    
    // Add quarantine items
    this.quarantineItems = [
      {
        id: 'quar_001',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        type: 'file',
        name: 'invoice_Q4_2025.exe',
        source: 'Email Attachment',
        threatType: 'trojan',
        severity: 'high',
        scanId: 'scan_1001',
        size: 2048576,
        hash: 'a1b2c3d4e5f6...',
        reviewed: false
      },
      {
        id: 'quar_002',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        type: 'email',
        name: 'Verify Your Account',
        source: 'support@bank-secure.xyz',
        threatType: 'phishing',
        severity: 'high',
        scanId: 'scan_1002',
        reviewed: false
      },
      {
        id: 'quar_003',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        type: 'url',
        name: 'https://free-download-software.tk/installer.exe',
        source: 'Web Filter',
        threatType: 'malware',
        severity: 'critical',
        scanId: 'scan_1003',
        reviewed: true,
        action: 'delete'
      }
    ];
    
    // Add email threats
    this.emailThreats = [
      {
        id: 'email_001',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        from: 'support@paypal-verify.xyz',
        to: 'user@company.com',
        subject: 'Urgent: Verify Your Account',
        status: 'blocked',
        threatType: 'phishing',
        score: 87,
        headers: {
          'X-Mailer': 'PHPMailer',
          'Return-Path': 'noreply@suspicious.com'
        },
        attachments: [],
        analysis: {
          spfPass: false,
          dkimPass: false,
          dmarcPass: false,
          hasPhishingIndicators: true,
          hasSuspiciousLinks: true,
          hasMaliciousAttachments: false,
          spamScore: 8.5,
          phishingScore: 9.2
        }
      }
    ];
    
    // Add URL reputations
    this.urlReputations = [
      {
        url: 'https://secure-banking-login.xyz/verify',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        status: 'malicious',
        category: 'Phishing',
        score: 92,
        threatTypes: ['phishing'],
        blacklisted: true,
        reputation: {
          googleSafeBrowsing: true,
          phishTank: true,
          virustotal: 45
        },
        domainInfo: {
          age: 2,
          country: 'RU',
          registrar: 'Cheap Domains Inc.'
        }
      }
    ];
    
    // Add users
    this.users = [
      {
        id: 'user_1',
        username: 'admin',
        email: 'admin@company.com',
        role: 'admin',
        name: 'Admin User',
        lastLogin: new Date(),
        permissions: ['*']
      },
      {
        id: 'user_2',
        username: 'jdoe',
        email: 'john.doe@company.com',
        role: 'analyst',
        name: 'John Doe',
        lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000),
        permissions: ['view', 'scan', 'quarantine']
      }
    ];
  }
  
  // Scan Results
  addScanResult(result: ScanResult) {
    this.scanResults.unshift(result);
    
    // If threat detected, create incident and quarantine
    if (result.threatLevel !== 'safe' && result.threatLevel !== 'low') {
      this.createIncidentFromScan(result);
      
      if (result.threatLevel === 'high' || result.threatLevel === 'critical') {
        this.quarantineFromScan(result);
      }
    }
  }
  
  getScanResults(limit?: number) {
    return limit ? this.scanResults.slice(0, limit) : this.scanResults;
  }
  
  getScanById(id: string) {
    return this.scanResults.find(s => s.id === id);
  }
  
  // Incidents
  private createIncidentFromScan(scan: ScanResult) {
    const incident: Incident = {
      id: `inc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      title: `${scan.category} Detected: ${scan.target}`,
      description: `Threat detected during ${scan.type} scan`,
      severity: scan.threatLevel,
      status: 'open',
      category: scan.category,
      source: `${scan.type} Scanner`,
      affectedAssets: [scan.target],
      notes: []
    };
    this.incidents.unshift(incident);
  }
  
  getIncidents(limit?: number) {
    return limit ? this.incidents.slice(0, limit) : this.incidents;
  }
  
  getIncidentById(id: string) {
    return this.incidents.find(i => i.id === id);
  }
  
  updateIncident(id: string, updates: Partial<Incident>) {
    const index = this.incidents.findIndex(i => i.id === id);
    if (index !== -1) {
      this.incidents[index] = { ...this.incidents[index], ...updates };
    }
  }
  
  addIncidentNote(incidentId: string, note: string, author: string) {
    const incident = this.getIncidentById(incidentId);
    if (incident) {
      incident.notes.push({
        id: `note_${Date.now()}`,
        timestamp: new Date(),
        author,
        content: note
      });
    }
  }
  
  // Quarantine
  private quarantineFromScan(scan: ScanResult) {
    const item: QuarantineItem = {
      id: `quar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      type: scan.type,
      name: scan.target,
      source: `${scan.type} Scanner`,
      threatType: scan.category,
      severity: scan.threatLevel,
      scanId: scan.id,
      reviewed: false
    };
    this.quarantineItems.unshift(item);
  }
  
  getQuarantineItems(limit?: number) {
    return limit ? this.quarantineItems.slice(0, limit) : this.quarantineItems;
  }
  
  updateQuarantineItem(id: string, updates: Partial<QuarantineItem>) {
    const index = this.quarantineItems.findIndex(q => q.id === id);
    if (index !== -1) {
      this.quarantineItems[index] = { ...this.quarantineItems[index], ...updates };
    }
  }
  
  deleteQuarantineItem(id: string) {
    this.quarantineItems = this.quarantineItems.filter(q => q.id !== id);
  }
  
  // Email Threats
  addEmailThreat(email: EmailThreat) {
    this.emailThreats.unshift(email);
  }
  
  getEmailThreats(limit?: number) {
    return limit ? this.emailThreats.slice(0, limit) : this.emailThreats;
  }
  
  // URL Reputations
  addURLReputation(url: URLReputation) {
    this.urlReputations.unshift(url);
  }
  
  getURLReputations(limit?: number) {
    return limit ? this.urlReputations.slice(0, limit) : this.urlReputations;
  }
  
  // Dashboard Stats
  getDashboardStats(): DashboardStats {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const todayScans = this.scanResults.filter(s => s.timestamp >= todayStart);
    const todayThreats = todayScans.filter(s => s.threatLevel !== 'safe');
    
    return {
      totalScansToday: todayScans.length,
      threatsDetected: todayThreats.length,
      quarantinedItems: this.quarantineItems.filter(q => !q.reviewed).length,
      falsePositives: this.quarantineItems.filter(q => q.action === 'restore').length,
      emailsScanned: this.emailThreats.length,
      emailsBlocked: this.emailThreats.filter(e => e.status === 'blocked').length,
      urlsChecked: this.urlReputations.length,
      activeIncidents: this.incidents.filter(i => i.status !== 'resolved').length,
      systemHealth: this.getSystemHealth()
    };
  }
  
  // System Health
  private getSystemHealth(): SystemHealth {
    return {
      cpu: 45 + Math.random() * 30,
      memory: 60 + Math.random() * 20,
      disk: 55 + Math.random() * 15,
      network: 40 + Math.random() * 35,
      services: [
        {
          name: 'File Scanner',
          status: 'running',
          uptime: 99.8,
          lastCheck: new Date()
        },
        {
          name: 'Email Filter',
          status: 'running',
          uptime: 99.9,
          lastCheck: new Date()
        },
        {
          name: 'URL Analyzer',
          status: 'running',
          uptime: 99.7,
          lastCheck: new Date()
        },
        {
          name: 'Threat Database',
          status: 'running',
          uptime: 100,
          lastCheck: new Date()
        }
      ]
    };
  }
  
  // Analytics
  getThreatDistribution() {
    const categories = ['phishing', 'malware', 'spam', 'ransomware', 'trojan', 'virus'];
    const distribution = categories.map(category => ({
      name: category.charAt(0).toUpperCase() + category.slice(1),
      value: this.scanResults.filter(s => s.category === category).length
    }));
    return distribution.filter(d => d.value > 0);
  }
  
  getRecentScans(limit: number = 10) {
    return this.scanResults.slice(0, limit);
  }
  
  getThreatTrend(days: number = 7) {
    const now = new Date();
    const trend = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      
      const dayScans = this.scanResults.filter(s => 
        s.timestamp >= dayStart && s.timestamp < dayEnd
      );
      const dayThreats = dayScans.filter(s => s.threatLevel !== 'safe');
      
      trend.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        scans: dayScans.length,
        threats: dayThreats.length
      });
    }
    
    return trend;
  }
  
  // Users
  getUsers() {
    return this.users;
  }
  
  getCurrentUser() {
    return this.users[0]; // In production, use actual auth
  }
}

// Export singleton instance
export const dataStore = new DataStore();
