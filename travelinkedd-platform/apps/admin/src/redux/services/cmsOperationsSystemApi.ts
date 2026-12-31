import { baseApi } from '@/redux/services/baseApi';
import type { ApiResponse } from '@/types/common';
import type {
  AuditLogDto,
  BookingDocumentDto,
  CmsEntryDto,
  CmsVersionDto,
  CustomerImportPreviewRow,
  DashboardSummaryDto,
  DepartureManifestDto,
  EmployeeDto,
  GlobalSearchHitDto,
  MediaFileDto,
  NotificationRecordDto,
  NotificationTemplateDto,
  ReportRowDto,
  SystemSettingDto,
  UpsertCmsEntryRequest,
  UpsertEmployeeRequest,
} from '@/types/cmsOperationsSystem';

export const cmsOperationsSystemApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCmsEntries: builder.query<ApiResponse<CmsEntryDto[]>, { contentType?: string }>({
      query: ({ contentType }) => ({
        url: '/cms',
        params: contentType ? { contentType } : {},
      }),
      providesTags: ['Cms'],
    }),
    createCmsEntry: builder.mutation<ApiResponse<CmsEntryDto>, UpsertCmsEntryRequest>({
      query: (body) => ({ url: '/cms', method: 'POST', body }),
      invalidatesTags: ['Cms'],
    }),
    updateCmsEntry: builder.mutation<ApiResponse<CmsEntryDto>, { id: string; body: UpsertCmsEntryRequest }>({
      query: ({ id, body }) => ({ url: `/cms/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Cms'],
    }),
    publishCmsEntry: builder.mutation<ApiResponse<CmsEntryDto>, string>({
      query: (id) => ({ url: `/cms/${id}/publish`, method: 'POST' }),
      invalidatesTags: ['Cms'],
    }),
    getCmsVersions: builder.query<ApiResponse<CmsVersionDto[]>, string>({
      query: (id) => `/cms/${id}/versions`,
      providesTags: ['Cms'],
    }),
    restoreCmsVersion: builder.mutation<ApiResponse<CmsEntryDto>, { id: string; versionId: string }>({
      query: ({ id, versionId }) => ({ url: `/cms/${id}/versions/${versionId}/restore`, method: 'POST' }),
      invalidatesTags: ['Cms'],
    }),
    deleteCmsEntry: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/cms/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Cms'],
    }),

    getMediaFiles: builder.query<ApiResponse<MediaFileDto[]>, { category?: string }>({
      query: ({ category }) => ({
        url: '/media',
        params: category ? { category } : {},
      }),
      providesTags: ['Media'],
    }),
    uploadMediaFile: builder.mutation<ApiResponse<{ file: MediaFileDto; isDuplicate: boolean }>, FormData>({
      query: (body) => ({ url: '/media/upload', method: 'POST', body }),
      invalidatesTags: ['Media'],
    }),
    getMediaSignedUrl: builder.mutation<ApiResponse<{ signedUrl: string; expiresAtUtc: string }>, string>({
      query: (id) => ({ url: `/media/${id}/signed-url`, method: 'GET' }),
    }),
    deleteMediaFile: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/media/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Media'],
    }),

    getNotificationTemplates: builder.query<ApiResponse<NotificationTemplateDto[]>, void>({
      query: () => '/notifications/templates',
      providesTags: ['Notifications'],
    }),
    updateNotificationTemplate: builder.mutation<
      ApiResponse<NotificationTemplateDto>,
      { id: string; subject: string; bodyTemplate: string; isActive: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/notifications/templates/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Notifications'],
    }),
    sendTestNotification: builder.mutation<ApiResponse<NotificationRecordDto>, { id: string; recipient: string }>({
      query: ({ id, recipient }) => ({
        url: `/notifications/templates/${id}/test`,
        method: 'POST',
        body: { recipient },
      }),
      invalidatesTags: ['Notifications'],
    }),
    getNotificationHistory: builder.query<ApiResponse<NotificationRecordDto[]>, void>({
      query: () => '/notifications/history',
      providesTags: ['Notifications'],
    }),

    getTeam: builder.query<ApiResponse<EmployeeDto[]>, void>({
      query: () => '/team',
      providesTags: ['Team'],
    }),
    createTeamMember: builder.mutation<ApiResponse<EmployeeDto>, UpsertEmployeeRequest>({
      query: (body) => ({ url: '/team', method: 'POST', body }),
      invalidatesTags: ['Team'],
    }),
    updateTeamMember: builder.mutation<ApiResponse<EmployeeDto>, { id: string; body: UpsertEmployeeRequest }>({
      query: ({ id, body }) => ({ url: `/team/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Team'],
    }),
    deleteTeamMember: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/team/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Team'],
    }),

    getDepartureManifest: builder.query<ApiResponse<DepartureManifestDto>, string>({
      query: (departureId) => `/operations/departures/${departureId}/manifest`,
      providesTags: ['Operations'],
    }),
    assignToDeparture: builder.mutation<
      ApiResponse<unknown>,
      { departureId: string; employeeId: string; roleOnExpedition: string; vehicleInfo?: string; accommodationInfo?: string; supplierInfo?: string }
    >({
      query: ({ departureId, ...body }) => ({ url: `/operations/departures/${departureId}/assign`, method: 'POST', body }),
      invalidatesTags: ['Operations'],
    }),
    addChecklistItem: builder.mutation<ApiResponse<unknown>, { departureId: string; title: string; category: string }>({
      query: ({ departureId, ...body }) => ({ url: `/operations/departures/${departureId}/checklists`, method: 'POST', body }),
      invalidatesTags: ['Operations'],
    }),
    toggleChecklistItem: builder.mutation<ApiResponse<unknown>, string>({
      query: (checklistId) => ({ url: `/operations/checklists/${checklistId}/toggle`, method: 'PATCH' }),
      invalidatesTags: ['Operations'],
    }),

    getBookingDocuments: builder.query<ApiResponse<BookingDocumentDto[]>, string>({
      query: (bookingId) => `/documents/booking/${bookingId}`,
      providesTags: ['Documents'],
    }),
    uploadBookingDocument: builder.mutation<ApiResponse<BookingDocumentDto>, FormData>({
      query: (body) => ({ url: '/documents/upload', method: 'POST', body }),
      invalidatesTags: ['Documents', 'Dashboard'],
    }),
    verifyBookingDocument: builder.mutation<
      ApiResponse<BookingDocumentDto>,
      { documentId: string; verificationStatus: 0 | 1 | 2 | 3; adminRemarks?: string }
    >({
      query: ({ documentId, ...body }) => ({ url: `/documents/${documentId}/verify`, method: 'PATCH', body }),
      invalidatesTags: ['Documents', 'Dashboard'],
    }),
    getDocumentSignedUrl: builder.mutation<ApiResponse<{ signedUrl: string; expiresAtUtc: string }>, string>({
      query: (documentId) => ({ url: `/documents/${documentId}/signed-url`, method: 'GET' }),
    }),

    getDashboardSummary: builder.query<
      ApiResponse<DashboardSummaryDto>,
      { from?: string; to?: string; expeditionId?: string; currency?: string }
    >({
      query: (params) => ({ url: '/dashboard/summary', params }),
      providesTags: ['Dashboard'],
    }),
    globalSearch: builder.query<ApiResponse<GlobalSearchHitDto[]>, string>({
      query: (q) => ({ url: '/dashboard/search', params: { q } }),
    }),

    getReport: builder.query<ApiResponse<ReportRowDto[]>, string>({
      query: (reportType) => `/reports/${reportType}`,
      providesTags: ['Reports'],
    }),
    getAuditLogs: builder.query<ApiResponse<AuditLogDto[]>, { page?: number; pageSize?: number; module?: string }>({
      query: ({ page = 1, pageSize = 30, module }) => ({
        url: '/audit-logs',
        params: { page, pageSize, ...(module ? { module } : {}) },
      }),
      providesTags: ['AuditLogs'],
    }),
    getSettings: builder.query<ApiResponse<SystemSettingDto[]>, { section?: string }>({
      query: ({ section }) => ({ url: '/settings', params: section ? { section } : {} }),
      providesTags: ['Settings'],
    }),
    upsertSetting: builder.mutation<
      ApiResponse<SystemSettingDto>,
      { section: string; key: string; value: string; isSecret: boolean; description?: string }
    >({
      query: (body) => ({ url: '/settings', method: 'PUT', body }),
      invalidatesTags: ['Settings'],
    }),

    previewCustomerImport: builder.mutation<ApiResponse<CustomerImportPreviewRow[]>, string>({
      query: (csvText) => ({ url: '/imports/customers/preview', method: 'POST', body: { csvText } }),
    }),
    commitCustomerImport: builder.mutation<ApiResponse<{ importedCount: number }>, string>({
      query: (csvText) => ({ url: '/imports/customers/commit', method: 'POST', body: { csvText } }),
      invalidatesTags: ['Customers', 'Dashboard'],
    }),
  }),
});

export const {
  useGetCmsEntriesQuery,
  useCreateCmsEntryMutation,
  useUpdateCmsEntryMutation,
  usePublishCmsEntryMutation,
  useGetCmsVersionsQuery,
  useRestoreCmsVersionMutation,
  useDeleteCmsEntryMutation,
  useGetMediaFilesQuery,
  useUploadMediaFileMutation,
  useGetMediaSignedUrlMutation,
  useDeleteMediaFileMutation,
  useGetNotificationTemplatesQuery,
  useUpdateNotificationTemplateMutation,
  useSendTestNotificationMutation,
  useGetNotificationHistoryQuery,
  useGetTeamQuery,
  useCreateTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useDeleteTeamMemberMutation,
  useGetDepartureManifestQuery,
  useAssignToDepartureMutation,
  useAddChecklistItemMutation,
  useToggleChecklistItemMutation,
  useGetBookingDocumentsQuery,
  useUploadBookingDocumentMutation,
  useVerifyBookingDocumentMutation,
  useGetDocumentSignedUrlMutation,
  useGetDashboardSummaryQuery,
  useGlobalSearchQuery,
  useGetReportQuery,
  useGetAuditLogsQuery,
  useGetSettingsQuery,
  useUpsertSettingMutation,
  usePreviewCustomerImportMutation,
  useCommitCustomerImportMutation,
} = cmsOperationsSystemApi;
