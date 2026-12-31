import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { clearCredentials, setCredentials } from '@/redux/slices/authSlice';
import type { ApiResponse } from '@/types/common';
import type { AuthPublicResponse } from '@/types/auth';

const baseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' && window.location?.origin && window.location.origin !== 'null'
    ? `${window.location.origin}/api/v1`
    : '/api/v1');

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as { auth: { accessToken: string | null } };
    if (state.auth.accessToken) {
      headers.set('Authorization', `Bearer ${state.auth.accessToken}`);
    }
    return headers;
  },
});

let refreshPromise: Promise<boolean> | null = null;

const SKIP_REAUTH_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

function getRequestUrl(args: string | FetchArgs): string {
  return typeof args === 'string' ? args : args.url;
}

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  const requestUrl = getRequestUrl(args);
  const skipReauth = SKIP_REAUTH_PATHS.some((path) => requestUrl.startsWith(path));

  if (result.error && result.error.status === 401 && !skipReauth) {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        const refreshRes = await rawBaseQuery(
          { url: '/auth/refresh', method: 'POST' },
          api,
          extraOptions
        );
        if (refreshRes.data) {
          const payload = refreshRes.data as ApiResponse<AuthPublicResponse>;
          if (payload.success && payload.data) {
            api.dispatch(setCredentials(payload.data));
            return true;
          }
        }
        api.dispatch(clearCredentials());
        return false;
      })().finally(() => {
        refreshPromise = null;
      });
    }

    const refreshed = await refreshPromise;
    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'Users',
    'Roles',
    'Destinations',
    'Categories',
    'Expeditions',
    'Itineraries',
    'Departures',
    'Customers',
    'Enquiries',
    'Bookings',
    'Pricing',
    'Coupons',
    'Payments',
    'Refunds',
    'Documents',
    'Cms',
    'Media',
    'Team',
    'Operations',
    'Notifications',
    'Reports',
    'AuditLogs',
    'Settings',
    'Dashboard',
  ],
  endpoints: () => ({}),
});
