import type { ThreatSignature, ThreatCategory, ThreatLevel } from '@/types';

// Comprehensive Threat Signature Database
export const THREAT_SIGNATURES: ThreatSignature[] = [
  // Malware Signatures
  {
    id: 'mal_001',
    name: 'WannaCry Ransomware',
    type: 'ransomware',
    pattern: /wcry|wanna.*cry|wannacrypt|\.wnry/i,
    severity: 'critical',
    description: 'WannaCry ransomware variant detected'
  },
  {
    id: 'mal_002',
    name: 'Emotet Trojan',
    type: 'trojan',
    pattern: /emotet|heodo/i,
    severity: 'critical',
    description: 'Emotet banking trojan detected'
  },
  {
    id: 'mal_003',
    name: 'Zeus Banking Trojan',
    type: 'trojan',
    pattern: /zeus|zbot|gameover/i,
    severity: 'high',
    description: 'Zeus banking trojan variant'
  },
  {
    id: 'mal_004',
    name: 'Cryptominer',
    type: 'malware',
    pattern: /coinhive|cryptonight|xmrig/i,
    severity: 'medium',
    description: 'Cryptocurrency mining malware'
  },
  {
    id: 'mal_005',
    name: 'Keylogger',
    type: 'spyware',
    pattern: /keylog|keystroke.*monitor/i,
    severity: 'high',
    description: 'Keystroke logging spyware'
  },
  
  // Phishing Signatures
  {
    id: 'ph_001',
    name: 'Banking Phishing',
    type: 'phishing',
    pattern: /verify.*account|suspend.*account|unusual.*activity.*account/i,
    severity: 'high',
    description: 'Banking credential phishing attempt'
  },
  {
    id: 'ph_002',
    name: 'Microsoft 365 Phishing',
    type: 'phishing',
    pattern: /office365.*login|microsoft.*verify|onedrive.*access/i,
    severity: 'high',
    description: 'Microsoft 365 credential theft'
  },
  {
    id: 'ph_003',
    name: 'PayPal Phishing',
    type: 'phishing',
    pattern: /paypal.*suspend|paypal.*verify|paypal.*limited/i,
    severity: 'high',
    description: 'PayPal account phishing'
  },
  {
    id: 'ph_004',
    name: 'Tax Authority Phishing',
    type: 'phishing',
    pattern: /irs.*refund|tax.*return.*pending|hmrc.*refund/i,
    severity: 'medium',
    description: 'Fake tax refund phishing'
  },
  {
    id: 'ph_005',
    name: 'CEO Fraud',
    type: 'phishing',
    pattern: /urgent.*wire.*transfer|ceo.*request|executive.*payment/i,
    severity: 'critical',
    description: 'Business email compromise attempt'
  },
  
  // Spam Signatures
  {
    id: 'sp_001',
    name: 'Pharmaceutical Spam',
    type: 'spam',
    pattern: /viagra|cialis|pharmacy|prescription.*drugs/i,
    severity: 'low',
    description: 'Pharmaceutical spam'
  },
  {
    id: 'sp_002',
    name: 'Nigerian Prince Scam',
    type: 'spam',
    pattern: /nigerian.*prince|inherited.*million|transfer.*funds.*africa/i,
    severity: 'medium',
    description: 'Advance fee fraud scam'
  },
  {
    id: 'sp_003',
    name: 'Lottery Scam',
    type: 'spam',
    pattern: /won.*lottery|claim.*prize|million.*winner/i,
    severity: 'low',
    description: 'Fake lottery scam'
  },
  {
    id: 'sp_004',
    name: 'Work From Home Scam',
    type: 'spam',
    pattern: /work.*from.*home|earn.*\$\d+.*day|quick.*money/i,
    severity: 'low',
    description: 'Work-from-home scam'
  },
  
  // URL-based threats
  {
    id: 'url_001',
    name: 'Suspicious Domain',
    type: 'suspicious',
    pattern: /\.(xyz|tk|ml|ga|cf)$/i,
    severity: 'medium',
    description: 'Domain uses suspicious TLD'
  },
  {
    id: 'url_002',
    name: 'IP Address URL',
    type: 'suspicious',
    pattern: /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/,
    severity: 'medium',
    description: 'URL uses IP address instead of domain'
  },
  {
    id: 'url_003',
    name: 'Typosquatting',
    type: 'phishing',
    pattern: /goog1e|faceb00k|amaz0n|micros0ft|app1e/i,
    severity: 'high',
    description: 'Typosquatting domain detected'
  },
  {
    id: 'url_004',
    name: 'Excessive Subdomains',
    type: 'suspicious',
    pattern: /([a-z0-9-]+\.){4,}/i,
    severity: 'medium',
    description: 'URL contains excessive subdomains'
  }
];

// Malicious file hashes (MD5) database
export const MALICIOUS_HASHES = new Set([
  '44d88612fea8a8f36de82e1278abb02f', // EICAR test file
  'db349b97c37d22f5ea1d1841e3c89eb4', // WannaCry sample
  '84c82835a5d21bbcf75a61706d8ab549', // Emotet sample
  'ed01ebfbc9eb5bbea545af4d01bf5f1071661840480439c6e5babe8e080e41aa', // Zeus sample
  '5d41402abc4b2a76b9719d911017c592', // Test malware hash
]);

// Suspicious email patterns
export const EMAIL_SPAM_PATTERNS = [
  /click.*here.*now/i,
  /act.*immediately/i,
  /limited.*time.*offer/i,
  /congratulations.*winner/i,
  /dear.*valued.*customer/i,
  /verify.*your.*identity/i,
  /suspended.*account/i,
  /unusual.*activity/i,
  /reset.*password.*immediately/i,
  /confirm.*email.*address/i,
];

// Suspicious URL patterns
export const URL_PHISHING_PATTERNS = [
  /login.*secure/i,
  /account.*verify/i,
  /update.*payment/i,
  /suspicious.*activity/i,
  /confirm.*identity/i,
  /www\d+\./,
  /-login\./,
  /-secure\./,
  /bit\.ly|tinyurl|goo\.gl/i, // URL shorteners
];

// Known malicious IP ranges (example)
export const MALICIOUS_IP_RANGES = [
  '45.142.114.',
  '185.220.101.',
  '194.87.139.',
  '5.255.97.',
];

// Phishing keywords
export const PHISHING_KEYWORDS = [
  'verify',
  'suspend',
  'restricted',
  'confirm',
  'update',
  'secure',
  'account',
  'password',
  'credit card',
  'social security',
  'urgent',
  'immediate action',
  'unauthorized',
  'locked',
  'expired',
];

// Malware file extensions
export const MALICIOUS_EXTENSIONS = new Set([
  '.exe',
  '.scr',
  '.bat',
  '.cmd',
  '.com',
  '.pif',
  '.vbs',
  '.js',
  '.jar',
  '.wsf',
  '.hta',
  '.dll',
]);

// Safe file extensions
export const SAFE_EXTENSIONS = new Set([
  '.txt',
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.zip',
  '.mp3',
  '.mp4',
]);

// Calculate threat score based on multiple factors
export function calculateThreatScore(indicators: {
  signatureMatches: number;
  suspiciousPatterns: number;
  maliciousHash: boolean;
  suspiciousDomain: boolean;
  phishingKeywords: number;
  urlShortener: boolean;
  ipAddress: boolean;
  suspiciousExtension: boolean;
}): { score: number; level: ThreatLevel } {
  let score = 0;

  // Weight different indicators
  score += indicators.signatureMatches * 30;
  score += indicators.suspiciousPatterns * 10;
  score += indicators.maliciousHash ? 90 : 0;
  score += indicators.suspiciousDomain ? 40 : 0;
  score += indicators.phishingKeywords * 5;
  score += indicators.urlShortener ? 15 : 0;
  score += indicators.ipAddress ? 20 : 0;
  score += indicators.suspiciousExtension ? 25 : 0;

  score = Math.min(100, score);

  let level: ThreatLevel;
  if (score < 20) level = 'safe';
  else if (score < 40) level = 'low';
  else if (score < 60) level = 'medium';
  else if (score < 80) level = 'high';
  else level = 'critical';

  return { score, level };
}

// Categorize threat based on detected signatures
export function categorizeThreat(signatureMatches: ThreatSignature[]): ThreatCategory {
  if (signatureMatches.length === 0) return 'clean';
  
  // Priority: ransomware > trojan > virus > phishing > spam > suspicious
  const categories = signatureMatches.map(s => s.type);
  
  if (categories.includes('ransomware')) return 'ransomware';
  if (categories.includes('trojan')) return 'trojan';
  if (categories.includes('virus')) return 'virus';
  if (categories.includes('malware')) return 'malware';
  if (categories.includes('spyware')) return 'spyware';
  if (categories.includes('phishing')) return 'phishing';
  if (categories.includes('spam')) return 'spam';
  if (categories.includes('adware')) return 'adware';
  
  return 'suspicious';
}
