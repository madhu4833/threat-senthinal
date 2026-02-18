/**
 * THREAT SENTINEL BROWSER EXTENSION
 * Background Service Worker - Real-Time Threat Detection
 */

// Dynamic Configuration
let config = {
  apiUrl: 'http://localhost:8081/api',
  dashboardUrl: 'http://localhost:5173',
  cacheDuration: 30 * 60 * 1000, // 30 minutes
  enableNotifications: true,
  enableAutoBlock: true,
  threatThreshold: 70, // Block if score > 70
  safeDomains: [
    'google.com', 'youtube.com', 'facebook.com', 'amazon.com',
    'microsoft.com', 'apple.com', 'github.com', 'stackoverflow.com',
    'linkedin.com', 'twitter.com', 'instagram.com', 'reddit.com'
  ],
  suspiciousTlds: ['.tk', '.ml', '.ga', '.cf', '.xyz', '.top', '.work'],
  legitimateLoginDomains: [
    'google.com', 'facebook.com', 'amazon.com', 'microsoft.com',
    'apple.com', 'github.com', 'linkedin.com', 'twitter.com'
  ],
  phishingKeywords: [
    'verify account', 'suspend', 'confirm identity', 'urgent action',
    'unusual activity', 'reset password', 'billing problem', 'payment failed',
    'click here now', 'limited time', 'winner', 'prize'
  ]
};

// Threat cache (reduce API calls)
const threatCache = new Map();

// Statistics
let stats = {
  threatsBlocked: 0,
  urlsChecked: 0,
  emailsScanned: 0,
  lastReset: new Date().toISOString()
};

// Auto-detect server URLs
async function autoDetectServers() {
  // Prioritize 8081
  const commonPorts = [8081, 3001, 3000, 8080, 5000]; 
  const protocol = 'http://localhost:';
  
  // Force 8081 first
  config.apiUrl = 'http://localhost:8081/api';
  
  for (const port of commonPorts) {
    try {
      const response = await fetch(`${protocol}${port}/api/health`, { 
        method: 'GET',
        signal: AbortSignal.timeout(1000)
      });
      if (response.ok) {
        config.apiUrl = `${protocol}${port}/api`;
        console.log(`✅ API server detected at port ${port}`);
        break;
      }
    } catch (e) {
      // Continue trying
    }
  }
  
  // Detect dashboard
  config.dashboardUrl = 'http://localhost:5173';
  
  await chrome.storage.local.set({ config });
}

// Load configuration
async function loadConfig() {
  const stored = await chrome.storage.local.get(['config']);
  
  // Reset config if it points to old port 3001
  if (stored.config && stored.config.apiUrl && stored.config.apiUrl.includes('3001')) {
    console.log('⚠️ Detected old config pointing to port 3001. Resetting to 8081.');
    stored.config.apiUrl = 'http://localhost:8081/api';
    await chrome.storage.local.set({ config: stored.config });
  }

  if (stored.config) {
    config = { ...config, ...stored.config };
    
    // Safety check - ensure API URL is valid, fallback to 8081 if strictly needed
    if (!config.apiUrl) config.apiUrl = 'http://localhost:8081/api';
  } else {
    await autoDetectServers();
  }
}

/**
 * Monitor tab updates and check URLs (non-blocking)
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only check when URL changes and page starts loading
  if (changeInfo.status === 'loading' && changeInfo.url) {
    const url = changeInfo.url;
    
    // Skip internal URLs and common safe domains
    if (isInternalUrl(url) || isSafeDomain(url)) {
      return;
    }

    // Check cache first
    const cached = threatCache.get(url);
    if (cached && Date.now() - cached.timestamp < config.cacheDuration) {
      if (cached.isMalicious && config.enableAutoBlock) {
        // Redirect to warning page
        chrome.tabs.update(tabId, { 
          url: chrome.runtime.getURL('warning.html') + '?url=' + encodeURIComponent(url) 
        });
      }
      return;
    }

    // Quick heuristic check (fast, no API call)
    const heuristicResult = quickHeuristicCheck(url);
    if (heuristicResult.block && config.enableAutoBlock) {
      stats.threatsBlocked++;
      updateBadge();
      chrome.tabs.update(tabId, { 
        url: chrome.runtime.getURL('warning.html') + '?url=' + encodeURIComponent(url) + '&reason=' + encodeURIComponent(heuristicResult.reason)
      });
      return;
    }

    // Async full scan (doesn't block navigation)
    performFullUrlScan(url, tabId);
  }
});

/**
 * Quick heuristic check (no API call, instant)
 */
function quickHeuristicCheck(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    // Suspicious TLDs (dynamic)
    if (config.suspiciousTlds.some(tld => hostname.endsWith(tld))) {
      return { block: true, reason: 'Suspicious TLD' };
    }

    // IP address URLs
    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      return { block: true, reason: 'IP address URL' };
    }

    // Excessive subdomains
    if (hostname.split('.').length > 5) {
      return { block: true, reason: 'Excessive subdomains' };
    }

    // Typosquatting detection
    const legitimateDomains = ['google', 'facebook', 'amazon', 'microsoft', 'apple', 'paypal'];
    for (const domain of legitimateDomains) {
      if (hostname.includes(domain.replace('o', '0')) || 
          hostname.includes(domain.replace('a', '@')) ||
          hostname.includes(domain.replace('i', '1'))) {
        return { block: true, reason: 'Possible typosquatting' };
      }
    }

  } catch (error) {
    // Invalid URL
    return { block: false };
  }

  return { block: false };
}

/**
 * Perform full URL scan via API (async, non-blocking)
 */
async function performFullUrlScan(url, tabId = null) {
  try {
    stats.urlsChecked++;
    
    const response = await fetch(`${config.apiUrl}/scan/url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    if (!response.ok) return;

    const data = await response.json();
    const result = data.result;

    // Cache result
    threatCache.set(url, {
      timestamp: Date.now(),
      isMalicious: result.isMalicious,
      isSuspicious: result.isSuspicious,
      score: result.score
    });

    // Log URL check activity
    logActivity('url_check', {
      url,
      score: result.score,
      isMalicious: result.isMalicious,
      isSuspicious: result.isSuspicious,
      category: result.category
    });

    // Show notification if malicious
    if (result.isMalicious || (result.isSuspicious && result.score > config.threatThreshold)) {
      if (config.enableNotifications) {
        chrome.notifications.create({
          type: 'basic',
          title: result.isMalicious ? '🛡️ Threat Blocked!' : '⚠️ Suspicious Site',
          message: `Score: ${result.score}/100 - ${url.substring(0, 50)}...`,
          priority: result.isMalicious ? 2 : 1
        });
      }
      if (result.isMalicious) {
        stats.threatsBlocked++;
        updateBadge();
        
        // Log threat blocked activity
        logActivity('threat_blocked', {
          url,
          score: result.score,
          reason: result.category || 'Malicious URL detected',
          autoBlocked: config.enableAutoBlock
        });
        
        // Redirect tab if still on the malicious URL and auto-block is enabled
        if (tabId && config.enableAutoBlock) {
          try {
            const tab = await chrome.tabs.get(tabId);
            if (tab.url === url) {
              chrome.tabs.update(tabId, { 
                url: chrome.runtime.getURL('warning.html') + '?url=' + encodeURIComponent(url) 
              });
            }
          } catch (e) {
            // Tab might be closed
          }
        }
      }
    }

  } catch (error) {
    if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
        console.warn('URL scan skipped (Server offline):', error.message);
    } else {
        console.error('URL scan failed:', error);
    }
    // Cache negative result to avoid repeated failures
    threatCache.set(url, {
      timestamp: Date.now(),
      isMalicious: false,
      isSuspicious: false,
      score: 0,
      error: true
    });
  }
}

/**
 * Helper: Check if URL is internal/safe
 */
function isInternalUrl(url) {
  return url.startsWith('chrome://') || 
         url.startsWith('chrome-extension://') ||
         url.startsWith('about:');
}

/**
 * Helper: Check if domain is in safe list
 */
function isSafeDomain(url) {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    return config.safeDomains.some(domain => 
      hostname === domain || hostname.endsWith('.' + domain)
    );
  } catch {
    return false;
  }
}

/**
 * Update extension badge with threat count
 */
function updateBadge() {
  chrome.action.setBadgeText({ 
    text: stats.threatsBlocked > 0 ? stats.threatsBlocked.toString() : '' 
  });
  chrome.action.setBadgeBackgroundColor({ color: '#dc2626' });
}

/**
 * Analyze email content comprehensively
 */
async function analyzeEmailContent(emailData) {
  try {
    // Prepare email data for backend analysis
    const analysisData = {
      subject: emailData.subject,
      body: emailData.body,
      from: emailData.from,
      headers: {},
      attachments: emailData.images || []
    };

    // Send to backend API
    const response = await fetch(`${config.apiUrl}/scan/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(analysisData),
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }

    const data = await response.json();
    const result = data.result;

    // Enhance result with additional client-side analysis
    const enhancedResult = {
      ...result,
      clientAnalysis: {
        linkCount: emailData.links?.length || 0,
        imageCount: emailData.images?.length || 0,
        hasExternalLinks: emailData.links?.some(link => {
          try {
            const url = new URL(link);
            return !url.hostname.includes('google.com') && 
                   !url.hostname.includes('outlook.com');
          } catch {
            return false;
          }
        }) || false,
        suspiciousLinkCount: emailData.links?.filter(link => {
          try {
            const url = new URL(link);
            return config.suspiciousTlds.some(tld => url.hostname.endsWith(tld)) ||
                   /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(url.hostname);
          } catch {
            return false;
          }
        }).length || 0
      }
    };

    return enhancedResult;
  } catch (error) {
    console.error('Email analysis error:', error);
    
    // Fallback to client-side basic analysis
    return performClientSideEmailAnalysis(emailData);
  }
}

/**
 * Perform basic email analysis on client-side (fallback)
 */
function performClientSideEmailAnalysis(emailData) {
  const text = `${emailData.subject} ${emailData.body}`.toLowerCase();
  
  let score = 0;
  const keywordsFound = [];
  
  // Check for phishing keywords
  config.phishingKeywords.forEach(keyword => {
    if (text.includes(keyword.toLowerCase())) {
      score += 15;
      keywordsFound.push(keyword);
    }
  });
  
  // Check for suspicious links
  const suspiciousLinks = (emailData.links || []).filter(link => {
    try {
      const url = new URL(link);
      return config.suspiciousTlds.some(tld => url.hostname.endsWith(tld)) ||
             /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(url.hostname);
    } catch {
      return false;
    }
  });
  
  score += suspiciousLinks.length * 20;
  
  // Check for urgency indicators
  const urgencyWords = ['urgent', 'immediately', 'act now', 'expire', 'suspended'];
  const hasUrgency = urgencyWords.some(word => text.includes(word));
  if (hasUrgency) score += 15;
  
  score = Math.min(score, 100);
  
  return {
    isPhishing: score > 50,
    confidence: score > 70 ? 0.9 : score > 40 ? 0.7 : 0.5,
    score,
    threatLevel: score > 80 ? 'critical' : score > 60 ? 'high' : score > 40 ? 'medium' : score > 20 ? 'low' : 'safe',
    indicators: {
      phishingKeywords: keywordsFound.length,
      suspiciousUrls: suspiciousLinks.length,
      brandImpersonation: false,
      urgencyTactics: hasUrgency,
      spoofedSender: false,
      suspiciousAttachments: 0
    },
    details: {
      keywordsFound,
      suspiciousUrls: suspiciousLinks,
      headerAnalysis: {
        spfPass: false,
        dkimPass: false,
        dmarcPass: false
      }
    },
    recommendations: [
      score > 50 ? 'Do not click any links in this email' : 'Verify sender before clicking links',
      'Check sender email address carefully',
      'Look for spelling/grammar mistakes'
    ],
    offline: true
  };
}

/**
 * Message handler from content script
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkEmail') {
    // Email scan request from content script
    fetch(`${config.apiUrl}/scan/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request.data)
    })
    .then(response => response.json())
    .then(data => {
      stats.emailsScanned++;
      chrome.storage.local.set({ stats });
      sendResponse({ success: true, result: data.result });
    })
    .catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }

  if (request.action === 'analyzeEmailContent') {
    // Enhanced email analysis with full content capture
    analyzeEmailContent(request.data)
      .then(result => {
        stats.emailsScanned++;
        chrome.storage.local.set({ stats });
        
        // Store results for popup display
        chrome.storage.local.set({ 
          lastEmailScan: {
            ...request.data,
            result,
            timestamp: new Date().toISOString()
          }
        });
        
        // Log activity to backend
        logActivity('email_scan', {
          from: request.data.from,
          subject: request.data.subject,
          score: result.score,
          isPhishing: result.isPhishing,
          threatLevel: result.threatLevel
        });
        
        // Show notification if phishing detected
        if (result.isPhishing && result.score > 70) {
          if (config.enableNotifications) {
            chrome.notifications.create({
              type: 'basic',
              iconUrl: 'icon.png',
              title: '🚨 PHISHING EMAIL DETECTED',
              message: `Threat Score: ${result.score}/100 - ${result.details.keywordsFound.length} suspicious indicators found`,
              priority: 2
            });
          }
          
          // Log threat blocked
          logActivity('threat_blocked', {
            type: 'phishing_email',
            from: request.data.from,
            score: result.score
          });
        }
        
        sendResponse({ success: true, result });
      })
      .catch(error => {
        console.error('Email analysis failed:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
  
  if (request.action === 'submitToDashboard') {
    // Submit scan result to dashboard
    submitScanToDashboard(request.scanType, request.data, request.result)
      .then(response => {
        sendResponse({ success: true, response });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
  
  if (request.action === 'getActivityHistory') {
    // Fetch activity history from backend
    fetch(`${config.apiUrl}/extension/history?limit=${request.limit || 50}`)
      .then(response => response.json())
      .then(data => {
        sendResponse({ success: true, activities: data.activities });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }
  
  if (request.action === 'syncSettingsToServer') {
    // Sync current settings to backend
    syncSettings()
      .then(() => {
        sendResponse({ success: true });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }

  if (request.action === 'getStats') {
    sendResponse({ success: true, stats });
    return true;
  }

  if (request.action === 'getConfig') {
    sendResponse({ success: true, config });
    return true;
  }

  if (request.action === 'updateConfig') {
    config = { ...config, ...request.config };
    chrome.storage.local.set({ config });
    sendResponse({ success: true, config });
    return true;
  }

  if (request.action === 'resetStats') {
    stats = {
      threatsBlocked: 0,
      urlsChecked: 0,
      emailsScanned: 0,
      lastReset: new Date().toISOString()
    };
    chrome.storage.local.set({ stats });
    updateBadge();
    sendResponse({ success: true, stats });
    return true;
  }

  if (request.action === 'showNotification') {
    // Show notification to user
    if (config.enableNotifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon.png',
        title: request.data.title || 'Threat Sentinel',
        message: request.data.message || '',
        priority: request.data.priority || 1
      });
    }
    sendResponse({ success: true });
    return true;
  }

  if (request.action === 'analyzeUrl') {
    // Analyze URL request from popup
    const url = request.url;
    
    // Check cache first
    const cached = threatCache.get(url);
    if (cached && Date.now() - cached.timestamp < config.cacheDuration && !cached.error) {
      sendResponse({ 
        success: true, 
        result: {
          url,
          isThreat: cached.isMalicious || cached.isSuspicious,
          isMalicious: cached.isMalicious,
          isSuspicious: cached.isSuspicious,
          threatScore: cached.score || 0,
          isHttps: url.startsWith('https://'),
          isKnown: !cached.error,
          timestamp: new Date(cached.timestamp).toISOString()
        }
      });
      return true;
    }
    
    // Perform scan if not in cache
    fetch(`${config.apiUrl}/scan/url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(8000)
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      const result = data.result || {};
      
      // Cache the result
      threatCache.set(url, {
        timestamp: Date.now(),
        isMalicious: result.isMalicious || false,
        isSuspicious: result.isSuspicious || false,
        score: result.threatScore || result.score || 0
      });
      
      sendResponse({ 
        success: true, 
        result: {
          url,
          isThreat: result.isMalicious || result.isSuspicious,
          isMalicious: result.isMalicious || false,
          isSuspicious: result.isSuspicious || false,
          threatScore: result.threatScore || result.score || 0,
          isHttps: url.startsWith('https://'),
          isKnown: true,
          timestamp: new Date().toISOString(),
          details: result.details || []
        }
      });
    })
    .catch(error => {
      if (error.message && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
        console.warn('URL analysis failed (Server offline): using heuristics');
      } else {
        console.error('URL analysis failed:', error);
      }
      
      // Return a fallback result with basic analysis
      const heuristic = quickHeuristicCheck(url);
      sendResponse({ 
        success: true, 
        result: {
          url,
          isThreat: heuristic.block,
          isMalicious: false,
          isSuspicious: heuristic.block,
          threatScore: heuristic.block ? 60 : 10,
          isHttps: url.startsWith('https://'),
          isKnown: false,
          timestamp: new Date().toISOString(),
          error: error.message,
          offline: true
        }
      });
    });
    
    return true;
  }

  if (request.action === 'checkUrl') {
    performFullUrlScan(request.url).then(() => {
      const cached = threatCache.get(request.url);
      sendResponse({ success: true, result: cached || { isMalicious: false } });
    });
    return true;
  }

  if (request.action === 'getPhishingKeywords') {
    sendResponse({ success: true, keywords: config.phishingKeywords });
    return true;
  }

  if (request.action === 'getLegitimateLoginDomains') {
    sendResponse({ success: true, domains: config.legitimateLoginDomains });
    return true;
  }
});

/**
 * Log activity to backend API
 */
async function logActivity(type, data) {
  try {
    // Skip logging if offline logic triggered recently
    if (config.offlineMode) return;

    const response = await fetch(`${config.apiUrl}/extension/activity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        data,
        timestamp: new Date().toISOString()
      }),
      signal: AbortSignal.timeout(5000)
    });
    
    // Consume response body to prevent memory leaks, but ignore content if not needed
    if (response.ok) {
        await response.text().catch(() => {}); 
    }
  } catch (error) {
    // Silent fail for logging to prevent spamming console
    // console.error('Failed to log activity:', error);
  }
}

/**
 * Sync settings with backend
 */
async function syncSettings() {
  try {
    const response = await fetch(`${config.apiUrl}/extension/settings/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: config })
    });
    
    if (response.ok) {
      console.log('✅ Settings synced with backend');
    }
  } catch (error) {
    console.error('Failed to sync settings:', error);
  }
}

/**
 * Submit scan result to dashboard
 */
async function submitScanToDashboard(scanType, data, result) {
  try {
    const response = await fetch(`${config.apiUrl}/extension/submit-scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scanType, data, result })
    });
    
    if (response.ok) {
      const responseData = await response.json();
      console.log('✅ Scan submitted to dashboard:', responseData.viewUrl);
      return responseData;
    }
  } catch (error) {
    console.error('Failed to submit scan:', error);
  }
  return null;
}

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('🛡️ Threat Sentinel Extension Installed');
  await loadConfig();
  await chrome.storage.local.set({ stats });
  
  // Log installation
  await logActivity('extension_installed', {
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Restore on startup
(async () => {
  await loadConfig();
  const stored = await chrome.storage.local.get(['stats']);
  if (stored.stats) {
    stats = stored.stats;
    updateBadge();
  }
  console.log('🛡️ Threat Sentinel Active');
  console.log('📡 API:', config.apiUrl);
  console.log('📊 Dashboard:', config.dashboardUrl);
})();

// Periodically save stats and refresh config
setInterval(() => {
  chrome.storage.local.set({ stats, config });
}, 60000); // Every minute

// Refresh server detection every 5 minutes
setInterval(async () => {
  await autoDetectServers();
}, 5 * 60 * 1000);

// Sync settings to backend every 10 minutes
setInterval(async () => {
  await syncSettings();
}, 10 * 60 * 1000);

// Sync extension stats to server every 5 minutes
setInterval(async () => {
  try {
    const response = await fetch(`${config.apiUrl}/extension/stats/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ extensionStats: stats }),
      signal: AbortSignal.timeout(5000)
    });
    
    if (response.ok) {
        // Consume valid response
        await response.text().catch(() => {});
        console.log('✅ Stats synced with server');
    }
  } catch (error) {
    // console.error('❌ Stats sync failed:', error);
  }
}, 5 * 60 * 1000); // Every 5 minutes

// Send heartbeat to confirm extension is active
setInterval(async () => {
  try {
    await fetch(`${config.apiUrl}/extension/status?extensionId=threat-sentinel&version=1.0.0`, {
        signal: AbortSignal.timeout(5000)
    });
  } catch (error) {
    // Silently fail
  }
}, 5 * 60 * 1000); // Every 5 minutes
