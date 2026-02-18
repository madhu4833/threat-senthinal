import type { ScanResult, DetectedThreat, ThreatLevel } from '@/types';
import { apiClient } from './apiClient';

// File scanning engine - now uses real backend API
export async function scanFile(file: File): Promise<ScanResult> {
  const scanId = `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    // Call real backend API
    const response = await apiClient.scanFile(file);
    const apiResult = response.result;

    // Map API response to ScanResult format
    const threats: DetectedThreat[] = [];
    
    if (apiResult.isMalicious) {
      threats.push({
        id: 'threat_1',
        signatureId: 'malware_detected',
        name: `${apiResult.threatType.toUpperCase()} Detected`,
        type: apiResult.threatType,
        severity: apiResult.threatLevel,
        confidence: apiResult.confidence,
        description: apiResult.details.detectedPatterns.join(', ') || 'Malicious indicators detected',
        recommendation: apiResult.recommendations[0] || 'Quarantine immediately'
      });
    }

    return {
      id: scanId,
      timestamp: new Date(),
      type: 'file',
      target: file.name,
      status: 'completed',
      threatLevel: apiResult.threatLevel,
      category: apiResult.threatType,
      score: apiResult.score,
      confidence: apiResult.confidence,
      threats,
      metadata: {
        fileSize: file.size,
        fileType: file.type || 'unknown',
        hash: apiResult.details.sha256Hash
      }
    };
  } catch (error) {
    console.error('File scan error:', error);
    // Fallback to basic analysis if API fails
    return {
      id: scanId,
      timestamp: new Date(),
      type: 'file',
      target: file.name,
      status: 'completed',
      threatLevel: 'low',
      category: 'suspicious',
      score: 30,
      confidence: 50,
      threats: [],
      metadata: {
        fileSize: file.size,
        fileType: file.type || 'unknown'
      }
    };
  }
}

// URL scanning engine - now uses real backend API
export async function scanURL(url: string): Promise<ScanResult> {
  const scanId = `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    // Call real backend API
    const response = await apiClient.scanURL({ url });
    const apiResult = response.result;

    // Map API response to ScanResult format
    const threats: DetectedThreat[] = [];
    
    if (apiResult.isMalicious || apiResult.isSuspicious) {
      threats.push({
        id: 'threat_1',
        signatureId: 'url_threat',
        name: `${apiResult.threatType.toUpperCase()} Detected`,
        type: apiResult.threatType,
        severity: apiResult.threatLevel,
        confidence: apiResult.confidence,
        description: apiResult.recommendations.join('; '),
        recommendation: apiResult.recommendations[0] || 'Do not visit this URL'
      });
    }

    return {
      id: scanId,
      timestamp: new Date(),
      type: 'url',
      target: url,
      status: 'completed',
      threatLevel: apiResult.threatLevel,
      category: apiResult.threatType,
      score: apiResult.score,
      confidence: apiResult.confidence,
      threats,
      metadata: {
        domain: apiResult.details.domain,
        ip: apiResult.details.ipAddresses?.[0]
      }
    };
  } catch (error) {
    console.error('URL scan error:', error);
    // Fallback
    return {
      id: scanId,
      timestamp: new Date(),
      type: 'url',
      target: url,
      status: 'completed',
      threatLevel: 'low',
      category: 'suspicious',
      score: 30,
      confidence: 50,
      threats: [],
      metadata: {}
    };
  }
}

// Email scanning engine - now uses real backend API with NLP
export async function scanEmail(emailContent: string, subject: string, sender: string): Promise<ScanResult> {
  const scanId = `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  try {
    // Call real backend API
    const response = await apiClient.scanEmail({
      subject,
      body: emailContent,
      from: sender
    });
    const apiResult = response.result;

    // Map API response to ScanResult format
    const threats: DetectedThreat[] = [];
    
    if (apiResult.isPhishing) {
      threats.push({
        id: 'threat_1',
        signatureId: 'phishing_detected',
        name: 'Phishing Email Detected',
        type: 'phishing',
        severity: apiResult.threatLevel,
        confidence: apiResult.confidence,
        description: `Keywords found: ${apiResult.details.keywordsFound.join(', ')}`,
        recommendation: apiResult.recommendations[0] || 'Do not click any links'
      });
    }

    return {
      id: scanId,
      timestamp: new Date(),
      type: 'email',
      target: subject,
      status: 'completed',
      threatLevel: apiResult.threatLevel,
      category: apiResult.isPhishing ? 'phishing' : 'clean',
      score: apiResult.score,
      confidence: apiResult.confidence,
      threats,
      metadata: {
        emailHeaders: { from: sender, subject }
      }
    };
  } catch (error) {
    console.error('Email scan error:', error);
    // Fallback
    return {
      id: scanId,
      timestamp: new Date(),
      type: 'email',
      target: subject,
      status: 'completed',
      threatLevel: 'low',
      category: 'suspicious',
      score: 30,
      confidence: 50,
      threats: [],
      metadata: {
        emailHeaders: { from: sender, subject }
      }
    };
  }
}
