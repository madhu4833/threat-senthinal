/**
 * URL Analysis Utilities
 */

export function extractUrls(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|([a-z0-9-]+\.(com|net|org|edu|gov|io|co|uk|de|fr|jp|cn|in|br)[^\s]*)/gi;
  const matches = text.match(urlRegex) || [];
  return [...new Set(matches)];
}

export async function checkUrlReputation(url: string): Promise<{
  isSuspicious: boolean;
  isMalicious: boolean;
}> {
  // Basic heuristic check (in production, integrate with full engine)
  const suspicious = url.includes('.tk') || url.includes('.ml') || url.includes('.ga');
  const malicious = false; // Would check against threat database
  
  return { isSuspicious: suspicious, isMalicious: malicious };
}
