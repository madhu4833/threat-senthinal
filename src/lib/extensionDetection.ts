/**
 * Extension Detection Utility
 * Detects if Threat Sentinel browser extension is installed
 */

export interface ExtensionInfo {
  installed: boolean;
  version?: string;
  connected: boolean;
}

/**
 * Check if extension is installed by attempting communication
 */
export async function detectExtension(): Promise<ExtensionInfo> {
  return new Promise((resolve) => {
    // Method 1: Check for injected element (extension can inject a marker)
    const marker = document.getElementById('threat-sentinel-extension-marker');
    
    if (marker) {
      const version = marker.getAttribute('data-version') || '1.0.0';
      resolve({
        installed: true,
        version,
        connected: true
      });
      return;
    }

    // Method 2: Try to communicate via window.postMessage
    let responded = false;
    
    const listener = (event: MessageEvent) => {
      if (event.data.type === 'THREAT_SENTINEL_EXTENSION_RESPONSE') {
        responded = true;
        window.removeEventListener('message', listener);
        resolve({
          installed: true,
          version: event.data.version || '1.0.0',
          connected: true
        });
      }
    };

    window.addEventListener('message', listener);
    
    // Send detection message
    window.postMessage({
      type: 'THREAT_SENTINEL_EXTENSION_DETECT',
      source: 'dashboard'
    }, '*');

    // Timeout after 1 second
    setTimeout(() => {
      window.removeEventListener('message', listener);
      if (!responded) {
        resolve({
          installed: false,
          connected: false
        });
      }
    }, 1000);
  });
}

/**
 * Send message to extension
 */
export function sendMessageToExtension(type: string, data?: any): Promise<any> {
  return new Promise((resolve, reject) => {
    let responded = false;
    
    const listener = (event: MessageEvent) => {
      if (event.data.type === `THREAT_SENTINEL_EXTENSION_${type}_RESPONSE`) {
        responded = true;
        window.removeEventListener('message', listener);
        resolve(event.data);
      }
    };

    window.addEventListener('message', listener);
    
    window.postMessage({
      type: `THREAT_SENTINEL_EXTENSION_${type}`,
      data,
      source: 'dashboard'
    }, '*');

    setTimeout(() => {
      window.removeEventListener('message', listener);
      if (!responded) {
        reject(new Error('Extension did not respond'));
      }
    }, 2000);
  });
}

/**
 * Request extension to sync settings
 */
export async function requestExtensionSettingsSync(settings: any): Promise<boolean> {
  try {
    await sendMessageToExtension('SYNC_SETTINGS', settings);
    return true;
  } catch (error) {
    console.error('Failed to sync settings with extension:', error);
    return false;
  }
}

/**
 * Request extension stats
 */
export async function requestExtensionStats(): Promise<any> {
  try {
    const response = await sendMessageToExtension('GET_STATS');
    return response.data;
  } catch (error) {
    console.error('Failed to get extension stats:', error);
    return null;
  }
}

/**
 * Open extension popup programmatically (if supported)
 */
export function openExtensionPopup(): void {
  window.postMessage({
    type: 'THREAT_SENTINEL_EXTENSION_OPEN_POPUP',
    source: 'dashboard'
  }, '*');
}
