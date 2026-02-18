/**
 * THREAT SENTINEL BROWSER EXTENSION
 * Content Script - Page Injection & Real-Time Analysis
 */

(function() {
  'use strict';

  console.log('🛡️ Threat Sentinel Protection Active');

  // Inject detection marker for dashboard
  injectDetectionMarker();

  // Listen for detection messages from dashboard
  setupDashboardCommunication();

  // Gmail/Outlook email scanning
  if (isEmailProvider()) {
    initEmailScanning();
  }

  // Intercept form submissions (credential harvesting detection)
  detectCredentialHarvesting();

  // Scan links on page
  scanPageLinks();

  /**
   * Safe wrapper for chrome.runtime.sendMessage to prevents "Receiving end does not exist" errors
   */
  function safeSendMessage(message, callback) {
    if (chrome.runtime?.id) {
      try {
        chrome.runtime.sendMessage(message, (response) => {
          if (chrome.runtime.lastError) {
            // Suppress error when background script is reloading or inactive
            // console.debug('Extension connection issue:', chrome.runtime.lastError.message);
          } else if (callback) {
            callback(response);
          }
        });
      } catch (e) {
        // Context invalidated
      }
    }
  }

  /**
   * Inject detection marker for dashboard to detect extension
   */
  function injectDetectionMarker() {
    const marker = document.createElement('div');
    marker.id = 'threat-sentinel-extension-marker';
    marker.setAttribute('data-version', '1.0.0');
    marker.style.display = 'none';
    document.documentElement.appendChild(marker);
  }

  /**
   * Setup communication with dashboard
   */
  function setupDashboardCommunication() {
    window.addEventListener('message', (event) => {
      // Only accept messages from same origin
      if (event.source !== window) return;

      const message = event.data;

      if (message.type === 'THREAT_SENTINEL_EXTENSION_DETECT' && message.source === 'dashboard') {
        // Respond to detection
        window.postMessage({
          type: 'THREAT_SENTINEL_EXTENSION_RESPONSE',
          version: '1.0.0',
          installed: true,
          features: {
            emailScanning: true,
            urlProtection: true,
            threatBlocking: true,
            realTimeSync: true
          }
        }, '*');
      }

      if (message.type === 'THREAT_SENTINEL_EXTENSION_SYNC_SETTINGS' && message.source === 'dashboard') {
        // Update settings from dashboard
        safeSendMessage({
          action: 'updateConfig',
          config: message.data
        });

        window.postMessage({
          type: 'THREAT_SENTINEL_EXTENSION_SYNC_SETTINGS_RESPONSE',
          success: true
        }, '*');
      }

      if (message.type === 'THREAT_SENTINEL_EXTENSION_GET_STATS' && message.source === 'dashboard') {
        // Send stats to dashboard
        safeSendMessage({ action: 'getStats' }, (response) => {
          window.postMessage({
            type: 'THREAT_SENTINEL_EXTENSION_GET_STATS_RESPONSE',
            data: response.stats
          }, '*');
        });
      }
    });
  }

  /**
   * Check if current page is an email provider
   */
  function isEmailProvider() {
    const hostname = window.location.hostname;
    return hostname.includes('mail.google.com') || 
           hostname.includes('outlook.live.com') ||
           hostname.includes('outlook.office.com');
  }

  /**
   * Initialize email scanning for Gmail/Outlook
   */
  function initEmailScanning() {
    console.log('📧 Email scanning initialized');

    // Gmail-specific
    if (window.location.hostname.includes('mail.google.com')) {
      observeGmailEmails();
    }

    // Outlook-specific
    if (window.location.hostname.includes('outlook')) {
      observeOutlookEmails();
    }
  }

  /**
   * Observe Gmail emails and scan for phishing
   */
  function observeGmailEmails() {
    // Safety check: ensure document.body exists
    if (!document.body) return;

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === 1 && node.querySelector) {
            // Look for email content
            const emailBody = node.querySelector('[data-message-id]');
            if (emailBody) {
              scanGmailEmail(emailBody);
            }
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Manually scan current email (triggered from popup)
   */
  function scanCurrentEmailManually() {
    if (window.location.hostname.includes('mail.google.com')) {
      // Find currently open email in Gmail
      const emailBody = document.querySelector('[data-message-id]') ||
                        document.querySelector('[role="main"] .adn.ads') ||
                        document.querySelector('.h7[role="listitem"]');
      if (emailBody) {
        console.log('Manually scanning Gmail email');
        scanGmailEmail(emailBody);
      } else {
        console.log('No email currently open');
        safeSendMessage({
          action: 'showNotification',
          data: {
            title: 'No Email Selected',
            message: 'Please open an email to scan'
          }
        });
      }
    } else if (window.location.hostname.includes('outlook')) {
      // Find currently open email in Outlook
      const emailBody = document.querySelector('[role="main"]') ||
                        document.querySelector('.ReadingPaneContainer') ||
                        document.querySelector('[data-is-focusable="true"][role="region"]');
      if (emailBody && emailBody.innerText && emailBody.innerText.length > 50) {
        console.log('Manually scanning Outlook email');
        scanOutlookEmail(emailBody);
      } else {
        console.log('No email currently open');
        safeSendMessage({
          action: 'showNotification',
          data: {
            title: 'No Email Selected',
            message: 'Please open an email to scan'
          }
        });
      }
    } else {
      console.log('Manual scan only works on Gmail or Outlook');
      safeSendMessage({
        action: 'showNotification',
        data: {
          title: 'Unsupported Platform',
          message: 'Email scanning only works on Gmail or Outlook'
        }
      });
    }
  }

  /**
   * Listen for messages from popup
   */
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'scanCurrentEmail') {
      scanCurrentEmailManually();
      sendResponse({ success: true });
    }
    return true;
  });

  /**
   * Scan individual Gmail email
   */
  async function scanGmailEmail(emailElement) {
    try {
      console.log('Starting Gmail email scan...');
      
      // Try multiple selectors to find email content
      const subject = emailElement.querySelector('h2')?.textContent || 
                     emailElement.querySelector('[data-subject]')?.getAttribute('data-subject') ||
                     emailElement.querySelector('.hP')?.textContent || '';
      
      // Get email body - try multiple selectors
      let body = '';
      const bodySelectors = [
        '.a3s.aiL',  // Main email body
        '[data-message-id] [dir="ltr"]',
        '.ii.gt',  // Email content
        emailElement.innerText
      ];
      
      for (const selector of bodySelectors) {
        const element = typeof selector === 'string' ? 
                       emailElement.querySelector(selector) : 
                       null;
        if (element && element.innerText) {
          body = element.innerText;
          break;
        }
      }
      
      // If still no body, use element innerText
      if (!body) {
        body = emailElement.innerText || '';
      }
      
      // Get sender email
      const from = emailElement.querySelector('[email]')?.getAttribute('email') || 
                  emailElement.querySelector('.gD')?.getAttribute('email') ||
                  emailElement.querySelector('.go')?.textContent || '';

      if (!subject && !body) {
        console.warn('No email content found');
        return;
      }

      console.log('Email content extracted:', { 
        subject: subject.substring(0, 50), 
        bodyLength: body.length,
        from 
      });

      // Extract all links from email
      const links = Array.from(emailElement.querySelectorAll('a[href]'))
        .map(a => a.href)
        .filter(href => href && !href.startsWith('javascript:') && !href.startsWith('mailto:'));

      // Extract images
      const images = Array.from(emailElement.querySelectorAll('img')).map(img => ({
        src: img.src,
        alt: img.alt || ''
      }));

      // Capture email screenshot for visual analysis
      const emailData = {
        subject,
        body,
        from,
        links,
        images,
        html: emailElement.innerHTML.substring(0, 5000), // Limit HTML size
        timestamp: new Date().toISOString()
      };

      console.log('Sending email data for analysis:', {
        subject,
        linksCount: links.length,
        imagesCount: images.length
      });

      // Show scanning indicator
      showScanningIndicator(emailElement);

      // Send to background script for analysis
      safeSendMessage({
        action: 'analyzeEmailContent',
        data: emailData
      }, (response) => {
        console.log('Analysis response received:', response);
        
        // Remove scanning indicator
        removeScanningIndicator(emailElement);

        if (response && response.success) {
          const result = response.result;
          console.log('Email analysis result:', result);
          
          if (result.isPhishing && result.score > 70) {
            highlightPhishingEmail(emailElement, result);
          } else if (result.score > 40) {
            showSuspiciousEmailWarning(emailElement, result);
          } else {
            showSafeEmailBadge(emailElement, result);
          }
        } else {
          console.error('Analysis failed:', response);
        }
      });
    } catch (error) {
      console.error('Email scan error:', error);
      removeScanningIndicator(emailElement);
    }
  }

  /**
   * Show scanning indicator
   */
  function showScanningIndicator(emailElement) {
    const indicator = document.createElement('div');
    indicator.className = 'threat-sentinel-scanning';
    indicator.style.cssText = `
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      padding: 8px 12px;
      margin: 8px 0;
      border-radius: 6px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: pulse 1.5s ease-in-out infinite;
    `;
    indicator.innerHTML = `
      <div style="width: 14px; height: 14px; border: 2px solid white; border-top-color: transparent; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
      <span>🛡️ Threat Sentinel: Analyzing email...</span>
      <style>
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
      </style>
    `;
    emailElement.prepend(indicator);
  }

  /**
   * Remove scanning indicator
   */
  function removeScanningIndicator(emailElement) {
    const indicator = emailElement.querySelector('.threat-sentinel-scanning');
    if (indicator) {
      indicator.remove();
    }
  }

  /**
   * Show safe email badge
   */
  function showSafeEmailBadge(emailElement, result) {
    const badge = document.createElement('div');
    badge.style.cssText = `
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      color: white;
      padding: 8px 12px;
      margin: 8px 0;
      border-radius: 6px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    `;
    badge.innerHTML = `
      <span style="font-size: 16px;">✅</span>
      <span>This email appears safe - Threat Score: ${result.score}/100</span>
    `;
    emailElement.prepend(badge);
  }

  /**
   * Show suspicious email warning
   */
  function showSuspiciousEmailWarning(emailElement, result) {
    const warning = document.createElement('div');
    warning.style.cssText = `
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      padding: 10px 14px;
      margin: 8px 0;
      border-radius: 7px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 3px 6px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      gap: 10px;
    `;
    warning.innerHTML = `
      <span style="font-size: 18px;">⚠️</span>
      <div style="flex: 1;">
        <div style="font-weight: 700;">SUSPICIOUS EMAIL - Exercise Caution</div>
        <div style="font-size: 12px; margin-top: 3px; opacity: 0.95;">
          Threat Score: ${result.score}/100 - Verify sender before clicking links
        </div>
      </div>
    `;
    emailElement.prepend(warning);
  }

  /**
   * Highlight suspicious/phishing email
   */
  function highlightPhishingEmail(emailElement, result) {
    const warningBanner = document.createElement('div');
    warningBanner.style.cssText = `
      background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      color: white;
      padding: 12px 16px;
      margin: 8px 0;
      border-radius: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      font-weight: 600;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 10px;
    `;

    warningBanner.innerHTML = `
      <span style="font-size: 20px;">⚠️</span>
      <div style="flex: 1;">
        <div style="font-weight: 700;">PHISHING DETECTED - Threat Score: ${result.score}/100</div>
        <div style="font-size: 12px; margin-top: 4px; opacity: 0.9;">
          ${result.indicators.phishingKeywords} suspicious keywords detected. 
          DO NOT click links or download attachments.
        </div>
      </div>
    `;

    emailElement.prepend(warningBanner);
  }

  /**
   * Observe Outlook emails (similar pattern)
   */
  function observeOutlookEmails() {
    console.log('Outlook email scanning active');
    
    // Retry finding main content if not immediately available
    const findAndObserve = () => {
      const mainContent = document.querySelector('[role="main"]') || document.body;
      if (!mainContent) {
        setTimeout(findAndObserve, 1000);
        return;
      }

      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1 && node.querySelector) {
              // Look for email content in Outlook
              const emailBody = node.querySelector('[role="main"]');
              if (emailBody && emailBody.innerText && emailBody.innerText.length > 50) {
                scanOutlookEmail(emailBody);
              }
            }
          });
        });
      });

      observer.observe(mainContent, {
        childList: true,
        subtree: true
      });
    };

    findAndObserve();
  }

  /**
   * Scan individual Outlook email
   */
  async function scanOutlookEmail(emailElement) {
    try {
      // Extract email content from Outlook
      const subject = emailElement.querySelector('[role="heading"]')?.textContent || 
                      document.querySelector('h1')?.textContent || '';
      const body = emailElement.innerText || '';
      const fromElement = emailElement.querySelector('[aria-label*="From"]') ||
                          emailElement.querySelector('.sender');
      const from = fromElement?.textContent?.match(/[\\w.-]+@[\\w.-]+\\.\\w+/)?.[0] || '';

      if (!subject && !body) return;

      // Extract all links from email
      const links = Array.from(emailElement.querySelectorAll('a[href]'))
        .map(a => a.href)
        .filter(href => href && !href.startsWith('javascript:'));

      // Extract images
      const images = Array.from(emailElement.querySelectorAll('img')).map(img => ({
        src: img.src,
        alt: img.alt || ''
      }));

      const emailData = {
        subject,
        body,
        from,
        links,
        images,
        html: emailElement.innerHTML,
        timestamp: new Date().toISOString()
      };

      // Show scanning indicator
      showScanningIndicator(emailElement);

      // Send to background script for analysis
      safeSendMessage({
        action: 'analyzeEmailContent',
        data: emailData
      }, (response) => {
        // Remove scanning indicator
        removeScanningIndicator(emailElement);

        if (response && response.success) {
          const result = response.result;
          if (result.isPhishing && result.score > 70) {
            highlightPhishingEmail(emailElement, result);
          } else if (result.score > 40) {
            showSuspiciousEmailWarning(emailElement, result);
          } else {
            showSafeEmailBadge(emailElement, result);
          }
        }
      });
    } catch (error) {
      console.error('Outlook email scan error:', error);
    }
  }

  /**
   * Detect credential harvesting (fake login pages)
   */
  async function detectCredentialHarvesting() {
    // Check if page has password field
    const passwordFields = document.querySelectorAll('input[type="password"]');
    if (passwordFields.length === 0) return;

    // Check if it's a legitimate login page
    const hostname = window.location.hostname;
    const isLegitimate = await isLegitimateLoginPage(hostname);

    if (!isLegitimate) {
      // Get dynamic phishing keywords
      safeSendMessage({ action: 'getPhishingKeywords' }, (response) => {
        if (response && response.success) {
          const pageText = document.body.innerText.toLowerCase();
          const keywordCount = response.keywords.filter(kw => 
            pageText.includes(kw.toLowerCase())
          ).length;

          if (keywordCount >= 2) {
            showCredentialHarvestingWarning();
          }
        }
      });
    }
  }

  /**
   * Check if login page is legitimate (dynamic)
   */
  async function isLegitimateLoginPage(hostname) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ action: 'getLegitimateLoginDomains' }, (response) => {
          if (chrome.runtime.lastError) {
            console.warn('Extension context invalidated:', chrome.runtime.lastError);
            resolve(false);
            return;
          }
          
          if (response && response.success) {
            const isLegit = response.domains.some(domain => 
              hostname === domain || hostname.endsWith('.' + domain)
            );
            resolve(isLegit);
          } else {
            resolve(false);
          }
        });
      } catch (error) {
        console.warn('Error checking legitimate domain:', error);
        resolve(false);
      }
    });
  }

  /**
   * Show credential harvesting warning
   */
  function showCredentialHarvestingWarning() {
    const warning = document.createElement('div');
    warning.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #dc2626;
      color: white;
      padding: 16px;
      text-align: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 16px;
      font-weight: 600;
      z-index: 999999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    warning.innerHTML = `
      ⚠️ CREDENTIAL HARVESTING DETECTED - This may be a fake login page attempting to steal your credentials!
    `;
    document.body.prepend(warning);
  }

  /**
   * Scan all links on page
   */
  function scanPageLinks() {
    const links = document.querySelectorAll('a[href]');
    
    links.forEach(link => {
      const url = link.href;
      
      // Visual indicator for suspicious links
      if (isObviouslyMalicious(url)) {
        link.style.outline = '2px solid #ef4444';
        link.style.outlineOffset = '2px';
        link.title = '⚠️ WARNING: Suspicious link detected by Threat Sentinel!';
      }
      
      link.addEventListener('click', async (e) => {
        if (isObviouslyMalicious(url)) {
          e.preventDefault();
          if (confirm(`⚠️ SECURITY WARNING\n\nThis link appears suspicious:\n${url}\n\nReason: Potentially malicious domain\n\nAre you sure you want to proceed?`)) {
            window.location.href = url;
          }
        }
      });
    });
  }

  /**
   * Quick malicious URL check
   */
  function isObviouslyMalicious(url) {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();

      // Suspicious TLDs
      if (['.tk', '.ml', '.ga', '.cf', '.xyz'].some(tld => hostname.endsWith(tld))) {
        return true;
      }

      // IP address
      if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
        return true;
      }

      return false;
    } catch {
      return false;
    }
  }

  /**
   * Monitor for new content and links added dynamically
   */
  const contentObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1 && node.querySelectorAll) {
          // Scan new links
          const newLinks = node.querySelectorAll('a[href]');
          newLinks.forEach(link => {
            const url = link.href;
            if (isObviouslyMalicious(url)) {
              link.style.outline = '2px solid #ef4444';
              link.style.outlineOffset = '2px';
              link.title = '⚠️ WARNING: Suspicious link!';
            }
          });
          
          // Check for new password fields on insecure pages
          if (!window.location.protocol.includes('https')) {
            const passwordFields = node.querySelectorAll('input[type=\"password\"]');
            if (passwordFields.length > 0) {
              showInsecurePasswordWarning();
            }
          }
        }
      });
    });
  });

  // Start observing
  if (document.body) {
    contentObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Show warning for insecure password fields
   */
  function showInsecurePasswordWarning() {
    if (document.getElementById('threat-sentinel-insecure-warning')) return;
    
    const warning = document.createElement('div');
    warning.id = 'threat-sentinel-insecure-warning';
    warning.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      color: white;
      padding: 12px 20px;
      text-align: center;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      font-weight: 600;
      z-index: 999999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      animation: slideDown 0.3s ease-out;
    `;
    
    warning.innerHTML = `
      🛡️ THREAT SENTINEL: ⚠️ INSECURE CONNECTION - This site uses HTTP (not HTTPS). Your passwords may be exposed!
    `;
    
    document.body.insertBefore(warning, document.body.firstChild);
  }

})();
