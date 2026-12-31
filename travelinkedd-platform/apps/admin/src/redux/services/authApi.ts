import { baseApi } from '@/redux/services/baseApi';
import type { ApiResponse } from '@/types/common';
import type {
  AuthPublicResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  UserProfile,
  UserSession,
} from '@/types/auth';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<AuthPublicResponse>, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    refreshSession: builder.mutation<ApiResponse<AuthPublicResponse>, void>({
      query: () => ({ url: '/auth/refresh', method: 'POST' }),
    }),
    logout: builder.mutation<ApiResponse<{ loggedOut: boolean }>, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),
    getMe: builder.query<ApiResponse<UserProfile>, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    changePassword: builder.mutation<ApiResponse<{ changed: boolean }>, ChangePasswordRequest>({
      query: (body) => ({ url: '/auth/change-password', method: 'POST', body }),
      invalidatesTags: ['Auth'],
    }),
    forgotPassword: builder.mutation<ApiResponse<{ requested: boolean }>, ForgotPasswordRequest>({
      query: (body) => ({ url: '/auth/forgot-password', method: 'POST', body }),
    }),
    resetPassword: builder.mutation<ApiResponse<{ reset: boolean }>, ResetPasswordRequest>({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
    }),
    getMySessions: builder.query<ApiResponse<UserSession[]>, void>({
      query: () => '/auth/sessions',
      providesTags: ['Auth'],
    }),
    revokeSession: builder.mutation<ApiResponse<{ revoked: boolean }>, string>({
      query: (id) => ({ url: `/auth/sessions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Auth'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRefreshSessionMutation,
  useLogoutMutation,
  useGetMeQuery,
  useChangePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetMySessionsQuery,
  useRevokeSessionMutation,
} = authApi;
