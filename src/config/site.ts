/**
 * Centralized site & domain configuration for MyTravelExpert.
 *
 * Current production domain remains `mytravelexpert.me`.
 * For a future domain migration (e.g. `mytravelexpert.co.in`), override via
 * `VITE_SITE_URL` / `SITE_URL` or update `DEFAULT_SITE_ORIGIN` below once approved.
 */

export const DEFAULT_SITE_ORIGIN = 'https://mytravelexpert.co.in';

const configuredSiteUrl =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_SITE_URL) ||
  (typeof globalThis !== 'undefined' && (globalThis as any).process?.env?.SITE_URL) ||
  DEFAULT_SITE_ORIGIN;

function normalizePublicOrigin(value: unknown): string {
  try {
    const url = new URL(String(value));
    const host = url.hostname.toLowerCase();
    const isPrivateHost =
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host === '::1' ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host);
    if (url.protocol !== 'https:' || isPrivateHost || !host.includes('.') || url.username || url.password) {
      return DEFAULT_SITE_ORIGIN;
    }
    return url.origin;
  } catch {
    return DEFAULT_SITE_ORIGIN;
  }
}

export const SITE_URL = normalizePublicOrigin(configuredSiteUrl);
export const SITE_DOMAIN = new URL(SITE_URL).hostname;
export const GITHUB_REPO_URL = 'https://github.com/Gngashis/mytravelexpert-4.0';
