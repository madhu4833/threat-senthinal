import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ScanResult, Incident, QuarantineItem, DashboardStats, User } from '@/types';
import { dataStore } from '@/lib/dataStore';
import { scanFile, scanURL, scanEmail } from '@/lib/scanEngine';
import { apiService } from '@/lib/apiService';
import { toast } from 'sonner';

interface SecurityContextType {
  // Dashboard Stats
  dashboardStats: DashboardStats | null;
  refreshDashboardStats: () => void;
  
  // Scans
  recentScans: ScanResult[];
  performFileScan: (file: File) => Promise<ScanResult>;
  performURLScan: (url: string) => Promise<ScanResult>;
  performEmailScan: (content: string, subject: string, sender: string) => Promise<ScanResult>;
  
  // Incidents
  incidents: Incident[];
  refreshIncidents: () => void;
  updateIncident: (id: string, updates: Partial<Incident>) => void;
  addIncidentNote: (incidentId: string, note: string, author: string) => void;
  
  // Quarantine
  quarantineItems: QuarantineItem[];
  refreshQuarantine: () => void;
  updateQuarantineItem: (id: string, updates: Partial<QuarantineItem>) => void;
  deleteQuarantineItem: (id: string) => void;
  
  // Threat Distribution
  threatDistribution: Array<{ name: string; value: number }>;
  threatTrend: Array<{ date: string; scans: number; threats: number }>;
  
  // User
  currentUser: User | null;
  
  // Loading states
  isScanning: boolean;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export function SecurityProvider({ children }: { children: ReactNode }) {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [quarantineItems, setQuarantineItems] = useState<QuarantineItem[]>([]);
  const [threatDistribution, setThreatDistribution] = useState<Array<{ name: string; value: number }>>([]);
  const [threatTrend, setThreatTrend] = useState<Array<{ date: string; scans: number; threats: number }>>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  
  const loadInitialData = async () => {
    // Load dashboard stats from API
    const statsResponse = await apiService.getDashboardStats();
    if (statsResponse.success) {
      setDashboardStats(statsResponse.stats);
    } else {
      // Fallback to dataStore if API fails
      setDashboardStats(dataStore.getDashboardStats());
    }
    
    // Load other data from dataStore
    setRecentScans(dataStore.getRecentScans(20));
    setIncidents(dataStore.getIncidents());
    setQuarantineItems(dataStore.getQuarantineItems());
    setThreatDistribution(dataStore.getThreatDistribution());
    setThreatTrend(dataStore.getThreatTrend(7));
    setCurrentUser(dataStore.getCurrentUser());
  };
  
  const refreshDashboardStats = async () => {
    // Fetch real-time stats from API
    const statsResponse = await apiService.getDashboardStats();
    if (statsResponse.success) {
      setDashboardStats(statsResponse.stats);
    } else {
      // Fallback to dataStore
      setDashboardStats(dataStore.getDashboardStats());
    }
    setThreatDistribution(dataStore.getThreatDistribution());
    setThreatTrend(dataStore.getThreatTrend(7));
  };
  
  const refreshIncidents = () => {
    setIncidents(dataStore.getIncidents());
  };
  
  const refreshQuarantine = () => {
    setQuarantineItems(dataStore.getQuarantineItems());
  };
  
  // Initialize data
  useEffect(() => {
    loadInitialData();
    
    // Refresh data periodically for real-time updates
    const interval = setInterval(() => {
      refreshDashboardStats();
      refreshIncidents();
      refreshQuarantine();
    }, 10000); // Refresh every 10 seconds for more real-time feel
    
    return () => clearInterval(interval);
  }, []);
  
  const performFileScan = async (file: File): Promise<ScanResult> => {
    setIsScanning(true);
    toast.info(`Scanning file: ${file.name}...`);
    
    try {
      const result = await scanFile(file);
      dataStore.addScanResult(result);
      
      setRecentScans(dataStore.getRecentScans(20));
      refreshDashboardStats();
      refreshIncidents();
      refreshQuarantine();
      
      if (result.threatLevel === 'critical' || result.threatLevel === 'high') {
        toast.error(`Threat detected: ${result.category} (${result.threatLevel})`, {
          description: `${result.threats.length} threats found in ${file.name}`
        });
      } else if (result.threatLevel === 'medium') {
        toast.warning(`Suspicious activity detected in ${file.name}`, {
          description: `Threat level: ${result.threatLevel}`
        });
      } else {
        toast.success(`File scan completed: ${file.name}`, {
          description: `No threats detected`
        });
      }
      
      return result;
    } finally {
      setIsScanning(false);
    }
  };
  
  const performURLScan = async (url: string): Promise<ScanResult> => {
    setIsScanning(true);
    toast.info(`Analyzing URL: ${url}...`);
    
    try {
      const result = await scanURL(url);
      dataStore.addScanResult(result);
      
      setRecentScans(dataStore.getRecentScans(20));
      refreshDashboardStats();
      refreshIncidents();
      refreshQuarantine();
      
      if (result.threatLevel === 'critical' || result.threatLevel === 'high') {
        toast.error(`Malicious URL detected!`, {
          description: `${result.category} - ${result.threats.length} threats found`
        });
      } else if (result.threatLevel === 'medium') {
        toast.warning(`Suspicious URL detected`, {
          description: `Proceed with caution`
        });
      } else {
        toast.success(`URL scan completed`, {
          description: `No threats detected`
        });
      }
      
      return result;
    } finally {
      setIsScanning(false);
    }
  };
  
  const performEmailScan = async (content: string, subject: string, sender: string): Promise<ScanResult> => {
    setIsScanning(true);
    toast.info(`Scanning email: ${subject}...`);
    
    try {
      const result = await scanEmail(content, subject, sender);
      dataStore.addScanResult(result);
      
      setRecentScans(dataStore.getRecentScans(20));
      refreshDashboardStats();
      refreshIncidents();
      refreshQuarantine();
      
      if (result.threatLevel === 'critical' || result.threatLevel === 'high') {
        toast.error(`Phishing attempt detected!`, {
          description: `${result.threats.length} threats found in email`
        });
      } else if (result.threatLevel === 'medium') {
        toast.warning(`Suspicious email detected`, {
          description: `May be spam or phishing attempt`
        });
      } else {
        toast.success(`Email scan completed`, {
          description: `No threats detected`
        });
      }
      
      return result;
    } finally {
      setIsScanning(false);
    }
  };
  
  const updateIncident = (id: string, updates: Partial<Incident>) => {
    dataStore.updateIncident(id, updates);
    refreshIncidents();
    toast.success('Incident updated successfully');
  };
  
  const addIncidentNote = (incidentId: string, note: string, author: string) => {
    dataStore.addIncidentNote(incidentId, note, author);
    refreshIncidents();
    toast.success('Note added to incident');
  };
  
  const updateQuarantineItem = (id: string, updates: Partial<QuarantineItem>) => {
    dataStore.updateQuarantineItem(id, updates);
    refreshQuarantine();
    refreshDashboardStats();
    toast.success('Quarantine item updated');
  };
  
  const deleteQuarantineItem = (id: string) => {
    dataStore.deleteQuarantineItem(id);
    refreshQuarantine();
    refreshDashboardStats();
    toast.success('Item removed from quarantine');
  };
  
  const value: SecurityContextType = {
    dashboardStats,
    refreshDashboardStats,
    recentScans,
    performFileScan,
    performURLScan,
    performEmailScan,
    incidents,
    refreshIncidents,
    updateIncident,
    addIncidentNote,
    quarantineItems,
    refreshQuarantine,
    updateQuarantineItem,
    deleteQuarantineItem,
    threatDistribution,
    threatTrend,
    currentUser,
    isScanning
  };
  
  return (
    <SecurityContext.Provider value={value}>
      {children}
    </SecurityContext.Provider>
  );
}

export function useSecurity() {
  const context = useContext(SecurityContext);
  if (context === undefined) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
}
