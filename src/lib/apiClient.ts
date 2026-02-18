/**
 * API Client for Threat Sentinel Backend
 * Replaces mock data with real API calls
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

export interface EmailScanRequest {
  subject: string;
  body: string;
  from: string;
  headers?: Record<string, string>;
  attachments?: Array<{ name: string; type: string; size: number }>;
}

export interface URLScanRequest {
  url: string;
}

export interface FileScanRequest {
  file: File;
}

export class ThreatSentinelAPI {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string }> {
    const response = await fetch(`${this.baseUrl}/health`);
    return response.json();
  }

  /**
   * Scan email for phishing
   */
  async scanEmail(data: EmailScanRequest): Promise<any> {
    const response = await fetch(`${this.baseUrl}/scan/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Email scan failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Scan URL for threats
   */
  async scanURL(data: URLScanRequest): Promise<any> {
    const response = await fetch(`${this.baseUrl}/scan/url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`URL scan failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Scan file for malware
   */
  async scanFile(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/scan/file`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`File scan failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Batch URL scan
   */
  async scanURLsBatch(urls: string[]): Promise<any> {
    const response = await fetch(`${this.baseUrl}/scan/urls/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ urls }),
    });

    if (!response.ok) {
      throw new Error(`Batch URL scan failed: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get statistics
   */
  async getStats(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/stats`);
    return response.json();
  }
}

export const apiClient = new ThreatSentinelAPI();
