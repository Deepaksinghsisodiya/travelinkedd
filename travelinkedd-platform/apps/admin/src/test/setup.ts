import '@testing-library/jest-dom';
import { beforeAll, afterAll, vi } from 'vitest';

const originalFetch = globalThis.fetch;

beforeAll(() => {
  globalThis.fetch = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const urlStr = typeof input === 'string' ? input : input instanceof Request ? input.url : input.toString();
    if (urlStr.includes('/api/v1/')) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            success: true,
            data: [],
            meta: { page: 1, pageSize: 20, totalCount: 0, totalPages: 1 },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );
    }
    return originalFetch(input, init);
  });
});

afterAll(() => {
  globalThis.fetch = originalFetch;
});
