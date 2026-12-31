import { baseApi } from '@/redux/services/baseApi';
import type { ApiResponse } from '@/types/common';
import type {
  CategoryDto,
  DepartureCapacityHistoryDto,
  DepartureDto,
  DepartureStatus,
  DestinationDto,
  ExpeditionDto,
  ExpeditionVersionDto,
  ItineraryDayDto,
  PublicationStatus,
  UpsertCategoryRequest,
  UpsertDepartureRequest,
  UpsertDestinationRequest,
  UpsertExpeditionRequest,
  UpsertItineraryDayRequest,
} from '@/types/catalog';

export const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDestinations: builder.query<ApiResponse<DestinationDto[]>, { page?: number; pageSize?: number; search?: string }>({
      query: ({ page = 1, pageSize = 50, search }) => ({
        url: '/destinations',
        params: { page, pageSize, ...(search ? { search } : {}) },
      }),
      providesTags: ['Destinations'],
    }),
    createDestination: builder.mutation<ApiResponse<DestinationDto>, UpsertDestinationRequest>({
      query: (body) => ({ url: '/destinations', method: 'POST', body }),
      invalidatesTags: ['Destinations'],
    }),
    updateDestination: builder.mutation<ApiResponse<DestinationDto>, { id: string; body: UpsertDestinationRequest }>({
      query: ({ id, body }) => ({ url: `/destinations/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Destinations'],
    }),
    deleteDestination: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/destinations/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Destinations'],
    }),

    getCategories: builder.query<ApiResponse<CategoryDto[]>, void>({
      query: () => '/expedition-categories',
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation<ApiResponse<CategoryDto>, UpsertCategoryRequest>({
      query: (body) => ({ url: '/expedition-categories', method: 'POST', body }),
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation<ApiResponse<CategoryDto>, { id: string; body: UpsertCategoryRequest }>({
      query: ({ id, body }) => ({ url: `/expedition-categories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/expedition-categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Categories'],
    }),

    getExpeditions: builder.query<
      ApiResponse<ExpeditionDto[]>,
      { page?: number; pageSize?: number; search?: string; categoryId?: string; destinationId?: string }
    >({
      query: ({ page = 1, pageSize = 50, search, categoryId, destinationId }) => ({
        url: '/expeditions',
        params: {
          page,
          pageSize,
          ...(search ? { search } : {}),
          ...(categoryId ? { categoryId } : {}),
          ...(destinationId ? { destinationId } : {}),
        },
      }),
      providesTags: ['Expeditions'],
    }),
    createExpedition: builder.mutation<ApiResponse<ExpeditionDto>, UpsertExpeditionRequest>({
      query: (body) => ({ url: '/expeditions', method: 'POST', body }),
      invalidatesTags: ['Expeditions'],
    }),
    updateExpedition: builder.mutation<ApiResponse<ExpeditionDto>, { id: string; body: UpsertExpeditionRequest }>({
      query: ({ id, body }) => ({ url: `/expeditions/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Expeditions'],
    }),
    duplicateExpedition: builder.mutation<ApiResponse<ExpeditionDto>, string>({
      query: (id) => ({ url: `/expeditions/${id}/duplicate`, method: 'POST' }),
      invalidatesTags: ['Expeditions'],
    }),
    setExpeditionStatus: builder.mutation<ApiResponse<ExpeditionDto>, { id: string; status: PublicationStatus }>({
      query: ({ id, status }) => ({ url: `/expeditions/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Expeditions'],
    }),
    getExpeditionVersions: builder.query<ApiResponse<ExpeditionVersionDto[]>, string>({
      query: (id) => `/expeditions/${id}/versions`,
      providesTags: ['Expeditions'],
    }),
    deleteExpedition: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/expeditions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Expeditions'],
    }),

    getItineraries: builder.query<ApiResponse<ItineraryDayDto[]>, string>({
      query: (expeditionId) => `/expeditions/${expeditionId}/itineraries`,
      providesTags: ['Itineraries'],
    }),
    createItineraryDay: builder.mutation<
      ApiResponse<ItineraryDayDto>,
      { expeditionId: string; body: UpsertItineraryDayRequest }
    >({
      query: ({ expeditionId, body }) => ({ url: `/expeditions/${expeditionId}/itineraries`, method: 'POST', body }),
      invalidatesTags: ['Itineraries'],
    }),
    updateItineraryDay: builder.mutation<
      ApiResponse<ItineraryDayDto>,
      { expeditionId: string; dayId: string; body: UpsertItineraryDayRequest }
    >({
      query: ({ expeditionId, dayId, body }) => ({
        url: `/expeditions/${expeditionId}/itineraries/${dayId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Itineraries'],
    }),
    reorderItineraries: builder.mutation<
      ApiResponse<unknown>,
      { expeditionId: string; orderedDayIds: string[] }
    >({
      query: ({ expeditionId, orderedDayIds }) => ({
        url: `/expeditions/${expeditionId}/itineraries/reorder`,
        method: 'PATCH',
        body: { orderedDayIds },
      }),
      invalidatesTags: ['Itineraries'],
    }),
    duplicateItineraryDay: builder.mutation<ApiResponse<ItineraryDayDto>, { expeditionId: string; dayId: string }>({
      query: ({ expeditionId, dayId }) => ({
        url: `/expeditions/${expeditionId}/itineraries/${dayId}/duplicate`,
        method: 'POST',
      }),
      invalidatesTags: ['Itineraries'],
    }),
    deleteItineraryDay: builder.mutation<ApiResponse<unknown>, { expeditionId: string; dayId: string }>({
      query: ({ expeditionId, dayId }) => ({
        url: `/expeditions/${expeditionId}/itineraries/${dayId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Itineraries'],
    }),

    getDepartures: builder.query<
      ApiResponse<DepartureDto[]>,
      { page?: number; pageSize?: number; expeditionId?: string; status?: DepartureStatus }
    >({
      query: ({ page = 1, pageSize = 50, expeditionId, status }) => ({
        url: '/departures',
        params: {
          page,
          pageSize,
          ...(expeditionId ? { expeditionId } : {}),
          ...(status !== undefined ? { status } : {}),
        },
      }),
      providesTags: ['Departures'],
    }),
    createDeparture: builder.mutation<ApiResponse<DepartureDto>, UpsertDepartureRequest>({
      query: (body) => ({ url: '/departures', method: 'POST', body }),
      invalidatesTags: ['Departures'],
    }),
    updateDeparture: builder.mutation<ApiResponse<DepartureDto>, { id: string; body: UpsertDepartureRequest }>({
      query: ({ id, body }) => ({ url: `/departures/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Departures'],
    }),
    setDepartureStatus: builder.mutation<ApiResponse<DepartureDto>, { id: string; status: DepartureStatus }>({
      query: ({ id, status }) => ({ url: `/departures/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Departures'],
    }),
    getDepartureAvailabilityHistory: builder.query<ApiResponse<DepartureCapacityHistoryDto[]>, string>({
      query: (id) => `/departures/${id}/availability-history`,
      providesTags: ['Departures'],
    }),
    deleteDeparture: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/departures/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Departures'],
    }),
  }),
});

export const {
  useGetDestinationsQuery,
  useCreateDestinationMutation,
  useUpdateDestinationMutation,
  useDeleteDestinationMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetExpeditionsQuery,
  useCreateExpeditionMutation,
  useUpdateExpeditionMutation,
  useDuplicateExpeditionMutation,
  useSetExpeditionStatusMutation,
  useGetExpeditionVersionsQuery,
  useDeleteExpeditionMutation,
  useGetItinerariesQuery,
  useCreateItineraryDayMutation,
  useUpdateItineraryDayMutation,
  useReorderItinerariesMutation,
  useDuplicateItineraryDayMutation,
  useDeleteItineraryDayMutation,
  useGetDeparturesQuery,
  useCreateDepartureMutation,
  useUpdateDepartureMutation,
  useSetDepartureStatusMutation,
  useGetDepartureAvailabilityHistoryQuery,
  useDeleteDepartureMutation,
} = catalogApi;
