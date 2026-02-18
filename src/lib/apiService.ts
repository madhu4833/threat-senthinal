/**
 * THREAT SENTINEL - API Service
 * Real backend integration layer
 */

import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

class ThreatSentinelAPI {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`[API] Response:`, response.status);
        return response;
      },
      (error) => {
        console.error(`[API] Error:`, error.message);
        throw error;
      }
    );
  }

  /**
   * Health check
   */
  async checkHealth() {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      return { status: 'unavailable', error: 'Backend not reachable' };
    }
  }

  /**
   * Scan email for phishing
   */
  async scanEmail(data: {
    subject: string;
    body: string;
    from: string;
    headers?: Record<string, string>;
    attachments?: Array<{ name: string; size: number; type: string }>;
  }) {
    const response = await this.client.post('/scan/email', data);
    return response.data;
  }

  /**
   * Scan URL for reputation
   */
  async scanURL(url: string) {
    const response = await this.client.post('/scan/url', { url });
    return response.data;
  }

  /**
   * Scan file for malware
   */
  async scanFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post('/scan/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  /**
   * Batch scan multiple URLs
   */
  async scanURLsBatch(urls: string[]) {
    const response = await this.client.post('/scan/urls/batch', { urls });
    return response.data;
  }

  /**
   * Get scan statistics
   */
  async getStats() {
    const response = await this.client.get('/stats');
    return response.data;
  }

  /**
   * Get real-time dashboard stats
   */
  async getDashboardStats() {
    try {
      const [statsResponse, extensionResponse] = await Promise.all([
        this.client.get('/stats'),
        this.client.get('/extension/status?extensionId=threat-sentinel&version=1.0.0')
      ]);

      const stats = statsResponse.data.stats;
      const extensionStats = extensionResponse.data.stats || {};

      return {
        success: true,
        stats: {
          totalScansToday: stats.totalScansToday || 0,
          threatsDetected: stats.threatsDetected || 0,
          quarantinedItems: stats.quarantinedItems || 0,
          falsePositives: stats.falsePositives || 0,
          emailsScanned: stats.emailsScanned || 0,
          emailsBlocked: stats.emailsBlocked || 0,
          urlsChecked: stats.urlsChecked || 0,
          activeIncidents: stats.activeIncidents || 0,
          systemHealth: stats.systemHealth || {
            cpu: 0,
            memory: 0,
            disk: 0,
            network: 0,
            services: []
          }
        }
      };
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      return {
        success: false,
        stats: {
          totalScansToday: 0,
          threatsDetected: 0,
          quarantinedItems: 0,
          falsePositives: 0,
          emailsScanned: 0,
          emailsBlocked: 0,
          urlsChecked: 0,
          activeIncidents: 0,
          systemHealth: {
            cpu: 0,
            memory: 0,
            disk: 0,
            network: 0,
            services: []
          }
        }
      };
    }
  }

  /**
   * Get all activities (including extension activities)
   */
  async getAllActivities(limit = 100) {
    try {
      const response = await this.client.get(`/extension/history?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch activities:', error);
      return { success: false, activities: [] };
    }
  }

  /**
   * Extension-related methods
   */
  
  /**
   * Get extension status
   */
  async getExtensionStatus() {
    try {
      const response = await this.client.get('/extension/status?extensionId=threat-sentinel&version=1.0.0');
      return response.data;
    } catch (error) {
      console.error('Extension status check failed:', error);
      return { success: false, status: 'offline' };
    }
  }

  /**
   * Get extension activity history
   */
  async getExtensionHistory(limit = 50, type?: string) {
    try {
      const params = new URLSearchParams({ limit: limit.toString() });
      if (type) params.append('type', type);
      
      const response = await this.client.get(`/extension/history?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch extension history:', error);
      return { success: false, activities: [] };
    }
  }

  /**
   * Log extension activity
   */
  async logExtensionActivity(type: string, data: any) {
    try {
      const response = await this.client.post('/extension/activity', {
        type,
        data,
        timestamp: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      console.error('Failed to log activity:', error);
      return { success: false };
    }
  }

  /**
   * Sync extension settings
   */
  async syncExtensionSettings(settings: any) {
    try {
      const response = await this.client.post('/extension/settings/sync', { settings });
      return response.data;
    } catch (error) {
      console.error('Failed to sync settings:', error);
      return { success: false };
    }
  }

  /**
   * Get extension settings
   */
  async getExtensionSettings() {
    try {
      const response = await this.client.get('/extension/settings');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      return { success: false };
    }
  }

  /**
   * Submit manual scan from extension
   */
  async submitExtensionScan(scanType: string, data: any, result: any) {
    try {
      const response = await this.client.post('/extension/submit-scan', {
        scanType,
        data,
        result
      });
      return response.data;
    } catch (error) {
      console.error('Failed to submit scan:', error);
      return { success: false };
    }
  }

  /**
   * Sync extension stats with server
   */
  async syncExtensionStats(extensionStats: any) {
    try {
      const response = await this.client.post('/extension/stats/sync', {
        extensionStats
      });
      return response.data;
    } catch (error) {
      console.error('Failed to sync extension stats:', error);
      return { success: false };
    }
  }

  /**
   * Reset server stats
   */
  async resetStats() {
    try {
      const response = await this.client.post('/stats/reset');
      return response.data;
    } catch (error) {
      console.error('Failed to reset stats:', error);
      return { success: false };
    }
  }

  /**
   * Get all incidents
   */
  async getIncidents(limit = 100) {
    try {
      const response = await this.client.get(`/incidents?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
      return { success: false, incidents: [], total: 0 };
    }
  }

  /**
   * Get quarantine items
   */
  async getQuarantineItems() {
    try {
      const response = await this.client.get('/quarantine');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch quarantine items:', error);
      return { success: false, items: [], total: 0 };
    }
  }

  /**
   * Get recent email scans
   */
  async getRecentEmails(limit = 50) {
    try {
      const response = await this.client.get(`/emails/recent?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch recent emails:', error);
      return { success: false, emails: [], total: 0, stats: { scannedToday: 0, blocked: 0, quarantined: 0, delivered: 0 } };
    }
  }

  /**
   * Get recent URL checks
   */
  async getRecentURLs(limit = 50) {
    try {
      const response = await this.client.get(`/urls/recent?limit=${limit}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch recent URLs:', error);
      return { success: false, urls: [], total: 0 };
    }
  }
}

export const apiService = new ThreatSentinelAPI();
export default apiService;
