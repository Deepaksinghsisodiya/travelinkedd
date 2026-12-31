/**
 * Resolve signed asset or download URLs across Vite proxy dev mode and cross-origin deployments.
 */
export function resolveSignedAssetUrl(signedUrl: string): string {
  if (/^https?:\/\//i.test(signedUrl)) return signedUrl;
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (configured && /^https?:\/\//i.test(configured)) {
    return `${new URL(configured).origin}${signedUrl.startsWith('/') ? signedUrl : `/${signedUrl}`}`;
  }
  return signedUrl;
}

/**
 * Download an authorized binary file (such as an invoice PDF) using the bearer access token.
 */
export async function downloadAuthorizedFile(
  relativeApiPath: string,
  filename: string,
  accessToken?: string | null
): Promise<boolean> {
  const base = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
  const normalizedPath = relativeApiPath.startsWith('/') ? relativeApiPath : `/${relativeApiPath}`;
  const res = await fetch(`${base}${normalizedPath}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });
  if (!res.ok) return false;

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
  return true;
}
