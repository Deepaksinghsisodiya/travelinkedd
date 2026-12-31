import type { ProblemDetails } from '@/types/common';

export function extractApiError(err: unknown): {
  message: string;
  fieldErrors?: Record<string, string>;
} {
  if (typeof err === 'object' && err !== null && 'data' in err) {
    const data = (err as { data?: ProblemDetails }).data;
    const message = data?.detail || data?.title || 'Request failed. Please try again.';
    let fieldErrors: Record<string, string> | undefined;
    if (data?.errors) {
      fieldErrors = {};
      for (const [k, msgs] of Object.entries(data.errors)) {
        const camelKey = k.charAt(0).toLowerCase() + k.slice(1);
        fieldErrors[camelKey] = msgs[0] || 'Invalid value';
      }
    }
    return { message, fieldErrors };
  }
  return { message: 'Unable to reach server. Check your connection.' };
}
