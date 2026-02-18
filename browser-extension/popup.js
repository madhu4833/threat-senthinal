// Enhanced Popup with Dynamic Stats and Dashboard Integration
let currentConfig = null;
let currentTab = null;
let scanInterval = null;
let dashboardStats = null;

// Initialize on load
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Get current tab first - strictly necessary
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0];
    
    // Create an array of initialization promises to run in parallel where possible
    // Intentionally not awaiting them individually to prevent one failure blocking everything
    await Promise.allSettled([
      loadConfig(),
      loadExtensionStats(),
      fetchDashboardStats(),
      loadEmailScanResults(),
      analyzeCurrentSite()
    ]);

  } catch (error) {
    console.error('Initialization error:', error);
  } finally {
    // ALWAYS setup event listeners, even if initial data load fails
    setupEventListeners();
    
    // Auto-refresh every 5 seconds
    scanInterval = setInterval(async () => {
      // Run updates independently
      loadExtensionStats().catch(console.error);
      fetchDashboardStats().catch(console.error);
      analyzeCurrentSite(true).catch(console.error);
      loadEmailScanResults().catch(console.error);
    }, 5000);
  }
});

// Cleanup on unload
window.addEventListener('unload', () => {
  if (scanInterval) clearInterval(scanInterval);
});

// Load configuration with timeout and fallback
async function loadConfig() {
  const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timeout: true }), 2000));
  
  const messagePromise = new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getConfig' }, (response) => {
      if (chrome.runtime.lastError) {
        console.warn('Config load error:', chrome.runtime.lastError);
        resolve(null);
        return;
      }
      resolve(response);
    });
  });
  
  try {
    const response = await Promise.race([messagePromise, timeoutPromise]);
    
    if (response && response.success) {
      currentConfig = response.config;
    } else {
      // Fallback config
      console.warn('Using fallback config');
      currentConfig = {
        apiUrl: 'http://localhost:8081/api',
        enableNotifications: true,
        enableAutoBlock: true
      };
    }
  } catch (e) {
    console.error('Config load failed:', e);
    currentConfig = {
      apiUrl: 'http://localhost:8081/api',
      enableNotifications: true,
      enableAutoBlock: true
    };
  }
  
  updateConfigUI();
}

// Load local extension stats with timeout
async function loadExtensionStats() {
  const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timeout: true }), 2000));
  
  const messagePromise = new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getStats' }, (response) => {
      if (chrome.runtime.lastError) {
        resolve(null);
        return;
      }
      resolve(response);
    });
  });

  try {
    const response = await Promise.race([messagePromise, timeoutPromise]);
    if (response && response.success) {
      updateLocalStatsDisplay(response.stats);
    }
  } catch (e) {
    console.error('Stats load failed:', e);
  }
}

// Update stats display with local extension data
function updateLocalStatsDisplay(stats) {
  if (!stats) return;
  
  const threatsBlocked = document.getElementById('threatsBlocked');
  const urlsChecked = document.getElementById('urlsChecked');
  const emailsScanned = document.getElementById('emailsScanned');
  
  if (threatsBlocked) {
    animateValue(threatsBlocked, parseInt(threatsBlocked.textContent) || 0, stats.threatsBlocked || 0);
  }
  
  if (urlsChecked) {
    animateValue(urlsChecked, parseInt(urlsChecked.textContent) || 0, stats.urlsChecked || 0);
  }
  
  if (emailsScanned) {
    animateValue(emailsScanned, parseInt(emailsScanned.textContent) || 0, stats.emailsScanned || 0);
  }
}

// Fetch dashboard stats from backend API
async function fetchDashboardStats() {
  // Use fallback URL if config is not ready
  const apiUrl = (currentConfig && currentConfig.apiUrl) ? currentConfig.apiUrl : 'http://localhost:8081/api';
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    // Silent fetch attempt
    const response = await fetch(`${apiUrl}/stats/dashboard`, {
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response && response.ok) {
      dashboardStats = await response.json();
      updateStatusBadge(true);
    } else {
        // silent failure
        updateStatusBadge(false);
    }
  } catch (error) {
    // Suppress errors to prevent noise in console
    // console.error('Failed to fetch dashboard stats:', error);
    updateStatusBadge(false);
  }
}

// Trigger manual email scan
async function triggerManualEmailScan() {
  // Check if we're on Gmail or Outlook
  const hostname = currentTab?.url ? new URL(currentTab.url).hostname : '';
  const isEmailProvider = hostname.includes('mail.google.com') || 
                         hostname.includes('outlook.live.com') || 
                         hostname.includes('outlook.office.com');
  
  if (!isEmailProvider) {
    showToast('⚠️ Please open an email in Gmail or Outlook', 'warning');
    return;
  }
  
  // Show loading state
  const scanButton = document.getElementById('scanEmail');
  const originalText = scanButton.innerHTML;
  scanButton.disabled = true;
  scanButton.innerHTML = '<div class="spinner"></div><span>Scanning...</span>';
  
  showToast('🔍 Analyzing email content...', 'info');
  
  // Send message to content script to scan current email
  try {
    const response = await chrome.tabs.sendMessage(currentTab.id, { 
      action: 'scanCurrentEmail' 
    });
    
    if (response && response.success) {
      // Wait for analysis to complete
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      // Load and display results
      await loadEmailScanResults();
      await loadExtensionStats();
      
      // Check if we have results
      const data = await chrome.storage.local.get(['lastEmailScan']);
      if (data.lastEmailScan && data.lastEmailScan.result) {
        const score = data.lastEmailScan.result.score;
        if (score >= 70) {
          showToast('🚨 Phishing email detected!', 'error');
        } else if (score >= 40) {
          showToast('⚠️ Suspicious email detected', 'warning');
        } else {
          showToast('✅ Email appears safe', 'success');
        }
      } else {
        showToast('✅ Scan complete', 'success');
      }
    } else {
      showToast('❌ No email found - Please open an email', 'error');
    }
  } catch (error) {
    console.error('Failed to trigger email scan:', error);
    
    // Improved error handling for common connection issues
    if (error.message && error.message.includes('Receiving end does not exist')) {
        showToast('⚠️ Please reload the email page first!', 'warning');
        
        // Optional: Attempt to inject script dynamically if missing
        try {
            await chrome.scripting.executeScript({
                target: { tabId: currentTab.id },
                files: ['content.js']
            });
            // Don't retry immediately to avoid looping, just ask user to click again
            showToast('✅ Fix applied. Click scan again.', 'success');
        } catch (scriptError) {
            console.error('Failed to inject script:', scriptError);
        }
    } else {
        showToast('❌ Scan failed - Please try again', 'error');
    }
  } finally {
    // Restore button state
    scanButton.disabled = false;
    scanButton.innerHTML = originalText;
  }
}

// Load and display email scan results
async function loadEmailScanResults() {
  try {
    const data = await chrome.storage.local.get(['lastEmailScan']);
    
    if (data.lastEmailScan) {
      const emailSection = document.getElementById('emailSection');
      const emailScore = document.getElementById('emailScore');
      const emailIndicators = document.getElementById('emailIndicators');
      const emailRecommendations = document.getElementById('emailRecommendations');
      const recommendationList = document.getElementById('recommendationList');
      const submitButton = document.getElementById('submitToDashboard');
      
      const scan = data.lastEmailScan;
      const result = scan.result;
      
      if (!result) return;
      
      // Show email section with animation
      if (emailSection) {
        emailSection.classList.add('visible');
        emailSection.style.animation = 'slideIn 0.3s ease-out';
      }
      
      // Show submit to dashboard button
      if (submitButton) {
        submitButton.style.display = 'flex';
      }
      
      // Update score display with animation
      if (emailScore) {
        const scoreValue = Math.round(result.score || 0);
        emailScore.textContent = `${scoreValue}/100`;
        emailScore.className = 'email-score';
        
        if (scoreValue >= 70) {
          emailScore.classList.add('danger');
          emailScore.style.background = 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)';
        } else if (scoreValue >= 40) {
          emailScore.classList.add('warning');
          emailScore.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
        } else {
          emailScore.classList.add('safe');
          emailScore.style.background = 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
        }
      }
      
      // Update indicators with comprehensive data
      if (emailIndicators) {
        let indicatorsHtml = '';
        
        // Extract indicators from different sources
        const indicators = result.indicators || {};
        const details = result.details || {};
        const clientAnalysis = result.clientAnalysis || {};
        
        // Phishing Keywords
        const keywordCount = indicators.phishingKeywords || details.keywordsFound?.length || 0;
        indicatorsHtml += `
          <div class="indicator-item">
            <span class="indicator-label">
              <span>🔍</span>
              <span>Phishing Keywords</span>
            </span>
            <span class="indicator-value ${keywordCount > 2 ? 'high' : keywordCount > 0 ? 'medium' : 'safe'}">
              ${keywordCount}
            </span>
          </div>
        `;
        
        // Suspicious URLs
        const suspiciousUrlCount = indicators.suspiciousUrls || clientAnalysis.suspiciousLinkCount || details.suspiciousUrls?.length || 0;
        indicatorsHtml += `
          <div class="indicator-item">
            <span class="indicator-label">
              <span>🔗</span>
              <span>Suspicious Links</span>
            </span>
            <span class="indicator-value ${suspiciousUrlCount > 0 ? 'high' : 'safe'}">
              ${suspiciousUrlCount}
            </span>
          </div>
        `;
        
        // Urgency Tactics
        const hasUrgency = indicators.urgencyTactics || details.hasUrgency || false;
        indicatorsHtml += `
          <div class="indicator-item">
            <span class="indicator-label">
              <span>⚡</span>
              <span>Urgency Tactics</span>
            </span>
            <span class="indicator-value ${hasUrgency ? 'high' : 'safe'}">
              ${hasUrgency ? 'Yes' : 'No'}
            </span>
          </div>
        `;
        
        // Brand Impersonation
        const brandImpersonation = indicators.brandImpersonation || details.brandImpersonation || false;
        indicatorsHtml += `
          <div class="indicator-item">
            <span class="indicator-label">
              <span>👤</span>
              <span>Brand Impersonation</span>
            </span>
            <span class="indicator-value ${brandImpersonation ? 'high' : 'safe'}">
              ${brandImpersonation ? 'Yes' : 'No'}
            </span>
          </div>
        `;
        
        // Link Count (from client analysis)
        if (clientAnalysis.linkCount !== undefined) {
          indicatorsHtml += `
            <div class="indicator-item">
              <span class="indicator-label">
                <span>🌐</span>
                <span>Total Links</span>
              </span>
              <span class="indicator-value">
                ${clientAnalysis.linkCount}
              </span>
            </div>
          `;
        }
        
        // External Links Warning
        if (clientAnalysis.hasExternalLinks) {
          indicatorsHtml += `
            <div class="indicator-item">
              <span class="indicator-label">
                <span>⚠️</span>
                <span>External Links</span>
              </span>
              <span class="indicator-value high">
                Yes
              </span>
            </div>
          `;
        }

        emailIndicators.innerHTML = indicatorsHtml;
      }
      
      // Update recommendations
      if (result.recommendations && result.recommendations.length > 0) {
        if (emailRecommendations) {
          emailRecommendations.style.display = 'block';
        }
        
        if (recommendationList) {
          recommendationList.innerHTML = result.recommendations
            .map(rec => `<li>${rec}</li>`)
            .join('');
        }
      } else {
        if (emailRecommendations) {
          emailRecommendations.style.display = 'none';
        }
      }
      
    } else {
      // Hide email section if no scan available
      const emailSection = document.getElementById('emailSection');
      if (emailSection) {
        emailSection.classList.remove('visible');
      }
    }
  } catch (error) {
    console.error('Error loading email scan results:', error);
  }
}

// Update status badge (online/offline)
function updateStatusBadge(online) {
  const statusBadge = document.getElementById('statusBadge');
  const statusText = document.getElementById('statusText');
  
  if (statusBadge && statusText) {
    if (online) {
      statusBadge.classList.remove('offline');
      statusText.textContent = 'Active';
    } else {
      statusBadge.classList.add('offline');
      statusText.textContent = 'Offline';
    }
  }
}

// Update config UI elements
function updateConfigUI() {
  if (!currentConfig) return;
  
  // Update toggle states
  const toggleAutoBlock = document.getElementById('toggleAutoBlock');
  const toggleNotifications = document.getElementById('toggleNotifications');
  const toggleEmailScan = document.getElementById('toggleEmailScan');
  
  if (toggleAutoBlock) {
    toggleAutoBlock.classList.toggle('active', currentConfig.enableAutoBlock);
  }
  if (toggleNotifications) {
    toggleNotifications.classList.toggle('active', currentConfig.enableNotifications);
  }
  if (toggleEmailScan) {
    toggleEmailScan.classList.toggle('active', true);
  }
}

// Analyze current site
async function analyzeCurrentSite(silent = false) {
  if (!currentTab || !currentTab.url) {
    // No tab - show default state
    const scoreValue = document.getElementById('scoreValue');
    const statusTitle = document.getElementById('statusTitle');
    const statusTags = document.getElementById('statusTags');
    if (scoreValue) scoreValue.textContent = '--';
    if (statusTitle) statusTitle.textContent = 'No Site';
    if (statusTags) statusTags.innerHTML = '<div class="tag">ℹ️ Open a website</div>';
    return;
  }
  
  const url = currentTab.url;
  const urlDisplay = document.getElementById('currentUrl');
  const scoreValue = document.getElementById('scoreValue');
  const scoreBadge = document.getElementById('scoreBadge');
  const statusTitle = document.getElementById('statusTitle');
  const statusTags = document.getElementById('statusTags');
  
  // Update URL display
  if (urlDisplay) {
    try {
      const urlObj = new URL(url);
      urlDisplay.textContent = urlObj.hostname;
    } catch (e) {
      urlDisplay.textContent = url.substring(0, 30) + '...';
    }
  }
  
  // Skip analysis for chrome:// URLs and extension pages
  if (url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith('edge://') || url.startsWith('chrome-extension://')) {
    if (scoreValue) scoreValue.textContent = '--';
    if (statusTitle) statusTitle.textContent = 'Browser Page';
    if (statusTags) {
      statusTags.innerHTML = '<div class="tag">ℹ️ Internal Page</div>';
    }
    return;
  }
  
  // Show loading state only on first load
  if (!silent) {
    if (statusTitle) statusTitle.textContent = 'Analyzing...';
    if (statusTags) {
      statusTags.innerHTML = '<div class="tag">🔍 Scanning</div>';
    }
  }
  
  // Get analysis from background script with timeout
  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => {
      resolve({ timeout: true });
    }, 5000);
  });
  
  const messagePromise = new Promise((resolve) => {
    chrome.runtime.sendMessage({ 
      action: 'analyzeUrl', 
      url: url 
    }, (response) => {
      // Check for Chrome runtime errors
      if (chrome.runtime.lastError) {
        console.error('Runtime error:', chrome.runtime.lastError);
        resolve({ error: chrome.runtime.lastError });
        return;
      }
      resolve(response);
    });
  });
  
  const result = await Promise.race([messagePromise, timeoutPromise]);
  
  // Handle timeout
  if (result.timeout) {
    console.warn('Analysis timeout');
    if (scoreValue) scoreValue.textContent = '--';
    if (statusTitle) statusTitle.textContent = 'Analysis Timeout';
    if (statusTags) {
      statusTags.innerHTML = '<div class="tag warning">⚠️ Server unavailable</div>';
    }
    updateStatusBadge(false);
    return;
  }
  
  // Handle errors
  if (result.error) {
    if (scoreValue) scoreValue.textContent = '--';
    if (statusTitle) statusTitle.textContent = 'Extension Error';
    if (statusTags) {
      statusTags.innerHTML = '<div class="tag warning">⚠️ Please reload extension</div>';
    }
    return;
  }
  
  // Handle successful response
  const response = result;
  
  if (response && response.success && response.result) {
    const analysisResult = response.result;
    const score = Math.max(0, Math.min(100, 100 - (analysisResult.threatScore || 0)));
    
    // Update score
    if (scoreValue) {
      const currentScore = parseInt(scoreValue.textContent) || 0;
      if (currentScore === 0 || scoreValue.textContent === '--') {
        scoreValue.textContent = score;
      } else {
        animateValue(scoreValue, currentScore, score);
      }
    }
    
    // Update score badge styling
    if (scoreBadge) {
      scoreBadge.classList.remove('warning', 'danger');
      if (score < 50) {
        scoreBadge.classList.add('danger');
      } else if (score < 75) {
        scoreBadge.classList.add('warning');
      }
    }
    
    // Update status title
    if (statusTitle) {
      if (analysisResult.isThreat) {
        statusTitle.textContent = 'Threat Detected!';
      } else if (score >= 90) {
        statusTitle.textContent = 'Site is Safe';
      } else if (score >= 75) {
        statusTitle.textContent = 'Generally Safe';
      } else {
        statusTitle.textContent = 'Caution Advised';
      }
    }
    
    // Update tags
    if (statusTags) {
      let tags = [];
      
      if (analysisResult.isThreat) {
        tags.push('<div class="tag danger">⚠️ Threat</div>');
      } else {
        tags.push('<div class="tag success">✓ Secure</div>');
      }
      
      if (analysisResult.isHttps) {
        tags.push('<div class="tag success">🔒 HTTPS</div>');
      } else {
        tags.push('<div class="tag warning">⚠️ HTTP</div>');
      }
      
      if (analysisResult.isKnown) {
        tags.push('<div class="tag">✓ Known</div>');
      }
      
      statusTags.innerHTML = tags.join('');
    }
    
    // Update status badge
    updateStatusBadge(true);
    
  } else if (response && response.result && response.result.offline) {
        // Offline mode - show heuristic analysis
        const result = response.result;
        const score = Math.max(0, Math.min(100, 100 - (result.threatScore || 0)));
        
        if (scoreValue) {
          scoreValue.textContent = score.toString();
        }
        
        if (statusTitle) {
          statusTitle.textContent = result.isThreat ? 'Potentially Risky' : 'Basic Check';
        }
        
        if (statusTags) {
          let tags = [];
          tags.push('<div class="tag warning">⚠️ Offline mode</div>');
          if (result.isHttps) {
            tags.push('<div class="tag success">🔒 HTTPS</div>');
          } else {
            tags.push('<div class="tag warning">⚠️ HTTP</div>');
          }
          statusTags.innerHTML = tags.join('');
        }
        
        if (scoreBadge) {
          scoreBadge.classList.remove('warning', 'danger');
          if (score < 50) {
            scoreBadge.classList.add('danger');
          } else if (score < 75) {
            scoreBadge.classList.add('warning');
      }
    }
    
    // Update status badge
    updateStatusBadge(false);
  } else {
    // No valid response
    if (scoreValue) scoreValue.textContent = '--';
    if (statusTitle) statusTitle.textContent = 'Analysis Failed';
    if (statusTags) {
      statusTags.innerHTML = '<div class="tag warning">⚠️ Unable to scan</div><div class="tag">ℹ️ Check server connection</div>';
    }
    updateStatusBadge(false);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Scan current page button
  const scanButton = document.getElementById('scanCurrentPage');
  if (scanButton) {
    scanButton.addEventListener('click', async () => {
      const syncStatus = document.getElementById('syncStatus');
      if (syncStatus) {
        syncStatus.innerHTML = '<span>Scanning...</span>';
      }
      
      await analyzeCurrentSite(false);
      await loadExtensionStats();
      
      if (syncStatus) {
        syncStatus.innerHTML = '<span>Synced</span>';
      }
      
      // Update lastUpdate
      const lastUpdate = document.getElementById('lastUpdate');
      if (lastUpdate) {
        lastUpdate.textContent = 'Just now';
      }
    });
  }
  
  // Scan email button
  const scanEmailButton = document.getElementById('scanEmail');
  if (scanEmailButton) {
    scanEmailButton.addEventListener('click', async () => {
      await triggerManualEmailScan();
    });
  }
  
  // Open dashboard button
  const dashboardButton = document.getElementById('viewDashboard');
  if (dashboardButton) {
    dashboardButton.addEventListener('click', () => {
      const dashboardUrl = currentConfig?.dashboardUrl || 'http://localhost:5173';
      chrome.tabs.create({ url: dashboardUrl });
    });
  }
  
  // Submit to dashboard button
  const submitButton = document.getElementById('submitToDashboard');
  if (submitButton) {
    submitButton.addEventListener('click', async () => {
      const lastScan = await chrome.storage.local.get(['lastEmailScan']);
      
      if (lastScan.lastEmailScan) {
        const scan = lastScan.lastEmailScan;
        
        chrome.runtime.sendMessage({
          action: 'submitToDashboard',
          scanType: 'email',
          data: {
            subject: scan.subject,
            from: scan.from,
            body: scan.body
          },
          result: scan.result
        }, (response) => {
          if (response && response.success) {
            showToast('✅ Submitted to dashboard!');
            if (response.response?.viewUrl) {
              setTimeout(() => {
                chrome.tabs.create({ url: response.response.viewUrl });
              }, 1000);
            }
          } else {
            showToast('❌ Failed to submit');
          }
        });
      }
    });
  }
  
  // View history button
  const historyButton = document.getElementById('viewHistory');
  if (historyButton) {
    historyButton.addEventListener('click', () => {
      const dashboardUrl = currentConfig?.dashboardUrl || 'http://localhost:5173';
      chrome.tabs.create({ url: `${dashboardUrl}/incidents?source=extension` });
    });
  }
  
  // Toggle auto-block
  const toggleAutoBlock = document.getElementById('toggleAutoBlock');
  if (toggleAutoBlock) {
    toggleAutoBlock.addEventListener('click', () => {
      toggleFeature('enableAutoBlock', toggleAutoBlock);
    });
  }
  
  // Toggle notifications
  const toggleNotifications = document.getElementById('toggleNotifications');
  if (toggleNotifications) {
    toggleNotifications.addEventListener('click', () => {
      toggleFeature('enableNotifications', toggleNotifications);
    });
  }
  
  // Email scan toggle (informational only)
  const toggleEmailScan = document.getElementById('toggleEmailScan');
  if (toggleEmailScan) {
    toggleEmailScan.addEventListener('click', () => {
      // Email protection is always active
      const lastUpdate = document.getElementById('lastUpdate');
      if (lastUpdate) {
        const original = lastUpdate.textContent;
        lastUpdate.textContent = 'Email protection is always active';
        setTimeout(() => {
          lastUpdate.textContent = original;
        }, 2000);
      }
    });
  }
}

// Toggle feature setting
function toggleFeature(feature, element) {
  const isActive = element.classList.contains('active');
  
  chrome.runtime.sendMessage({
    action: 'updateConfig',
    config: { [feature]: !isActive }
  }, (response) => {
    if (response && response.success) {
      element.classList.toggle('active');
      currentConfig[feature] = !isActive;
      
      // Show feedback
      const lastUpdate = document.getElementById('lastUpdate');
      if (lastUpdate) {
        const original = lastUpdate.textContent;
        const featureName = feature.replace('enable', '').replace(/([A-Z])/g, ' $1').trim();
        lastUpdate.textContent = `${featureName} ${!isActive ? 'enabled' : 'disabled'}`;
        setTimeout(() => {
          lastUpdate.textContent = original;
        }, 2000);
      }
    }
  });
}

// Animate number value
function animateValue(element, start, end, duration = 800) {
  if (start === end) {
    element.textContent = end;
    return;
  }
  
  const range = end - start;
  const increment = range / (duration / 16);
  let current = start;
  
  const timer = setInterval(() => {
    current += increment;
    if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
      element.textContent = Math.round(end);
      clearInterval(timer);
    } else {
      element.textContent = Math.round(current);
    }
  }, 16);
}

// Show toast notification (simple visual feedback)
function showToast(message) {
  const lastUpdate = document.getElementById('lastUpdate');
  if (lastUpdate) {
    const original = lastUpdate.textContent;
    lastUpdate.textContent = message;
    setTimeout(() => {
      lastUpdate.textContent = original || 'Just now';
    }, 2000);
  }
}

// Load stats (alias for fetchDashboardStats)
async function loadStats() {
  await fetchDashboardStats();
}
