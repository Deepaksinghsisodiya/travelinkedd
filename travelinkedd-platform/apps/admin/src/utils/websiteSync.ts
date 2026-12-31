const BACKEND_TO_PUBLIC_EXPEDITION: Record<string, string> = {
  'kyrgyzstan-self-drive-expedition': 'kyrgyzstan-winter-4x4-expedition',
  'sikkim-motorcycle-expedition': 'sikkim-luxury-motorcycle-expedition',
  'zanskar-expedition': 'zanskar-4wd-motorcycle-expedition',
  'ladakh-motorcycle-expedition': 'ladakh-expedition',
  'tibet-motorcycle-expedition': 'tibet-expedition',
  'spiti-valley-motorcycle-expedition': 'spiti-valley-expedition',
  'upper-mustang-motorcycle-expedition': 'upper-mustang-expedition',
  'manang-motorcycle-expedition': 'manang-expedition',
  'everest-base-camp-motorcycle-expedition': 'everest-base-camp-expedition',
  'mongolia-motorcycle-expedition': 'mongolia-expedition',
  'north-thailand-motorcycle-expedition': 'north-thailand-expedition',
};

export function getPublicWebsiteUrl(): string {
  return (import.meta.env.VITE_WEBSITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function resolvePublicAssetPreviewUrl(path?: string | null): string {
  if (!path?.trim()) return '';
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/api/')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL;
    if (apiBase && /^https?:\/\//i.test(apiBase)) {
      return `${new URL(apiBase).origin}${path}`;
    }
    return path;
  }
  if (path.startsWith('/')) {
    return `${getPublicWebsiteUrl()}${path}`;
  }
  return path;
}

export function getPublicExpeditionUrl(backendSlug: string): string {
  const clean = backendSlug.trim().toLowerCase();
  const nextSlug = BACKEND_TO_PUBLIC_EXPEDITION[clean] ?? clean;
  return `${getPublicWebsiteUrl()}/expeditions/${nextSlug}`;
}

export function getPublicDestinationUrl(slug: string): string {
  return `${getPublicWebsiteUrl()}/destinations/${slug.trim().toLowerCase()}`;
}

/**
 * Triggers Next.js on-demand cache revalidation when CMS or settings change.
 * Never throws or blocks admin mutations if the public frontend isn't running locally.
 */
export async function triggerWebsiteRevalidate(): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  const secret = import.meta.env.VITE_REVALIDATE_SECRET?.trim();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (secret) {
    headers['x-revalidate-secret'] = secret;
  }
  try {
    const res = await fetch(`${getPublicWebsiteUrl()}/api/revalidate`, {
      method: 'POST',
      headers,
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function parseJsonStringList(raw?: string | null): string[] {
  if (!raw?.trim()) return [];
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const arr = JSON.parse(trimmed);
      return Array.isArray(arr) ? arr.map(String) : [];
    } catch {
      return [];
    }
  }
  return trimmed
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function toJsonStringList(text: string): string | null {
  const lines = text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  return lines.length > 0 ? JSON.stringify(lines) : null;
}
