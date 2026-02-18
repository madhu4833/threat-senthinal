import { useState, useEffect } from 'react';
import { X, Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { detectExtension } from '@/lib/extensionDetection';

export function ExtensionInstallBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check localStorage for dismissal
    const dismissed = localStorage.getItem('extension-banner-dismissed');
    if (dismissed === 'true') {
      setIsDismissed(true);
      return;
    }

    // Detect extension
    detectExtension().then((info) => {
      if (!info.installed) {
        setIsVisible(true);
      }
    });
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
    localStorage.setItem('extension-banner-dismissed', 'true');
  };

  const handleRemindLater = () => {
    setIsVisible(false);
    // Don't set to localStorage, so it shows again on next visit
  };

  if (!isVisible || isDismissed) {
    return null;
  }

  return (
    <Alert className="relative border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Download className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h4 className="font-semibold text-blue-900 dark:text-blue-100">
              Enhance Your Protection with Browser Extension
            </h4>
          </div>
          <AlertDescription className="text-blue-800 dark:text-blue-200">
            Get real-time protection while browsing. Our extension automatically scans emails, 
            blocks malicious URLs, and alerts you to phishing attempts—all in real-time.
          </AlertDescription>
          <div className="flex flex-wrap gap-2 mt-3">
            <Button 
              size="sm" 
              variant="default"
              asChild
              className="bg-blue-600 hover:bg-blue-700"
            >
              <a 
                href="https://github.com/yourusername/threat-sentinel/tree/main/browser-extension" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Install Extension
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={handleRemindLater}
            >
              Remind Me Later
            </Button>
            <Button 
              size="sm" 
              variant="ghost"
              onClick={handleDismiss}
            >
              Don't Show Again
            </Button>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0"
          onClick={handleDismiss}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </Alert>
  );
}
