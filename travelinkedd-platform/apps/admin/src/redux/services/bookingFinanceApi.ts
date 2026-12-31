import { baseApi } from '@/redux/services/baseApi';
import type { ApiResponse } from '@/types/common';
import type {
  BookingDto,
  BookingStatus,
  BookingStatusHistoryDto,
  CouponDto,
  CreateBookingRequest,
  CreateRefundRequest,
  CurrencyFinanceSummary,
  CustomerDto,
  EnquiryActivityDto,
  EnquiryDto,
  EnquiryStage,
  InvoiceDto,
  PaymentDto,
  PricingRuleDto,
  QuoteCalculationResult,
  RecordManualPaymentRequest,
  RefundRequestDto,
  UpsertCouponRequest,
  UpsertCustomerRequest,
  UpsertEnquiryRequest,
  UpsertPricingRuleRequest,
} from '@/types/bookingFinance';

export const bookingFinanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query<ApiResponse<CustomerDto[]>, { page?: number; pageSize?: number; search?: string; source?: string }>({
      query: ({ page = 1, pageSize = 20, search, source }) => ({
        url: '/customers',
        params: { page, pageSize, ...(search ? { search } : {}), ...(source ? { source } : {}) },
      }),
      providesTags: ['Customers'],
    }),
    createCustomer: builder.mutation<ApiResponse<CustomerDto>, UpsertCustomerRequest>({
      query: (body) => ({ url: '/customers', method: 'POST', body }),
      invalidatesTags: ['Customers'],
    }),
    updateCustomer: builder.mutation<ApiResponse<CustomerDto>, { id: string; body: UpsertCustomerRequest }>({
      query: ({ id, body }) => ({ url: `/customers/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Customers'],
    }),

    getEnquiries: builder.query<
      ApiResponse<EnquiryDto[]>,
      { page?: number; pageSize?: number; stage?: EnquiryStage; search?: string }
    >({
      query: ({ page = 1, pageSize = 20, stage, search }) => ({
        url: '/enquiries',
        params: {
          page,
          pageSize,
          ...(stage !== undefined ? { stage } : {}),
          ...(search ? { search } : {}),
        },
      }),
      providesTags: ['Enquiries'],
    }),
    createEnquiry: builder.mutation<ApiResponse<EnquiryDto>, UpsertEnquiryRequest>({
      query: (body) => ({ url: '/enquiries', method: 'POST', body }),
      invalidatesTags: ['Enquiries', 'Customers'],
    }),
    updateEnquiry: builder.mutation<ApiResponse<EnquiryDto>, { id: string; body: UpsertEnquiryRequest }>({
      query: ({ id, body }) => ({ url: `/enquiries/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Enquiries', 'Customers'],
    }),
    setEnquiryStage: builder.mutation<
      ApiResponse<EnquiryDto>,
      { id: string; stage: EnquiryStage; lostReason?: string }
    >({
      query: ({ id, ...body }) => ({ url: `/enquiries/${id}/stage`, method: 'PATCH', body }),
      invalidatesTags: ['Enquiries'],
    }),
    getEnquiryActivities: builder.query<ApiResponse<EnquiryActivityDto[]>, string>({
      query: (id) => `/enquiries/${id}/activities`,
      providesTags: ['Enquiries'],
    }),
    addEnquiryActivity: builder.mutation<
      ApiResponse<EnquiryActivityDto>,
      { id: string; activityType: string; summary: string }
    >({
      query: ({ id, ...body }) => ({ url: `/enquiries/${id}/activities`, method: 'POST', body }),
      invalidatesTags: ['Enquiries'],
    }),
    convertEnquiryToBooking: builder.mutation<
      ApiResponse<BookingDto>,
      {
        id: string;
        departureId: string;
        participantCount: number;
        roomPreference?: string;
        vehiclePreference?: string;
        specialRequirements?: string;
        couponCode?: string;
        customUnitPrice?: number | null;
      }
    >({
      query: ({ id, ...body }) => ({ url: `/enquiries/${id}/convert-to-booking`, method: 'POST', body }),
      invalidatesTags: ['Enquiries', 'Bookings', 'Departures', 'Customers'],
    }),

    getBookings: builder.query<
      ApiResponse<BookingDto[]>,
      { page?: number; pageSize?: number; status?: BookingStatus; search?: string }
    >({
      query: ({ page = 1, pageSize = 20, status, search }) => ({
        url: '/bookings',
        params: {
          page,
          pageSize,
          ...(status !== undefined ? { status } : {}),
          ...(search ? { search } : {}),
        },
      }),
      providesTags: ['Bookings'],
    }),
    createBooking: builder.mutation<ApiResponse<BookingDto>, CreateBookingRequest>({
      query: (body) => ({ url: '/bookings', method: 'POST', body }),
      invalidatesTags: ['Bookings', 'Departures', 'Customers'],
    }),
    transitionBookingStatus: builder.mutation<
      ApiResponse<BookingDto>,
      { id: string; targetStatus: BookingStatus; reason?: string }
    >({
      query: ({ id, ...body }) => ({ url: `/bookings/${id}/status`, method: 'PATCH', body }),
      invalidatesTags: ['Bookings', 'Departures'],
    }),
    addBookingParticipant: builder.mutation<
      ApiResponse<BookingDto>,
      { id: string; fullName: string; email?: string; phone?: string; nationality?: string; dietaryMedicalNotes?: string }
    >({
      query: ({ id, ...body }) => ({ url: `/bookings/${id}/participants`, method: 'POST', body }),
      invalidatesTags: ['Bookings'],
    }),
    getBookingTimeline: builder.query<ApiResponse<BookingStatusHistoryDto[]>, string>({
      query: (id) => `/bookings/${id}/timeline`,
      providesTags: ['Bookings'],
    }),

    getPricingRules: builder.query<ApiResponse<PricingRuleDto[]>, { expeditionId?: string }>({
      query: ({ expeditionId }) => ({
        url: '/pricing/rules',
        params: expeditionId ? { expeditionId } : {},
      }),
      providesTags: ['Pricing'],
    }),
    createPricingRule: builder.mutation<ApiResponse<PricingRuleDto>, UpsertPricingRuleRequest>({
      query: (body) => ({ url: '/pricing/rules', method: 'POST', body }),
      invalidatesTags: ['Pricing'],
    }),
    updatePricingRule: builder.mutation<ApiResponse<PricingRuleDto>, { id: string; body: UpsertPricingRuleRequest }>({
      query: ({ id, body }) => ({ url: `/pricing/rules/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Pricing'],
    }),
    deletePricingRule: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/pricing/rules/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Pricing'],
    }),
    calculateQuote: builder.mutation<
      ApiResponse<QuoteCalculationResult>,
      { expeditionId: string; departureId?: string; participantCount: number; couponCode?: string; customUnitPrice?: number | null }
    >({
      query: (body) => ({ url: '/pricing/calculate', method: 'POST', body }),
    }),

    getCoupons: builder.query<ApiResponse<CouponDto[]>, void>({
      query: () => '/coupons',
      providesTags: ['Coupons'],
    }),
    createCoupon: builder.mutation<ApiResponse<CouponDto>, UpsertCouponRequest>({
      query: (body) => ({ url: '/coupons', method: 'POST', body }),
      invalidatesTags: ['Coupons'],
    }),
    updateCoupon: builder.mutation<ApiResponse<CouponDto>, { id: string; body: UpsertCouponRequest }>({
      query: ({ id, body }) => ({ url: `/coupons/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Coupons'],
    }),
    deleteCoupon: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/coupons/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Coupons'],
    }),

    getPayments: builder.query<ApiResponse<PaymentDto[]>, { bookingId?: string }>({
      query: ({ bookingId }) => ({
        url: '/payments',
        params: bookingId ? { bookingId } : {},
      }),
      providesTags: ['Payments'],
    }),
    recordManualPayment: builder.mutation<ApiResponse<PaymentDto>, RecordManualPaymentRequest>({
      query: (body) => ({ url: '/payments/manual', method: 'POST', body }),
      invalidatesTags: ['Payments', 'Bookings', 'Departures', 'Dashboard'],
    }),

    getRefunds: builder.query<ApiResponse<RefundRequestDto[]>, { bookingId?: string }>({
      query: ({ bookingId }) => ({
        url: '/refunds',
        params: bookingId ? { bookingId } : {},
      }),
      providesTags: ['Refunds'],
    }),
    createRefundRequest: builder.mutation<ApiResponse<RefundRequestDto>, CreateRefundRequest>({
      query: (body) => ({ url: '/refunds/request', method: 'POST', body }),
      invalidatesTags: ['Refunds', 'Bookings'],
    }),
    approveRefund: builder.mutation<ApiResponse<RefundRequestDto>, string>({
      query: (id) => ({ url: `/refunds/${id}/approve`, method: 'POST' }),
      invalidatesTags: ['Refunds'],
    }),
    initiateRefund: builder.mutation<ApiResponse<RefundRequestDto>, string>({
      query: (id) => ({ url: `/refunds/${id}/initiate`, method: 'POST' }),
      invalidatesTags: ['Refunds'],
    }),
    reconcileRefund: builder.mutation<ApiResponse<RefundRequestDto>, { id: string; gatewayRefundId: string }>({
      query: ({ id, gatewayRefundId }) => ({
        url: `/refunds/${id}/reconcile`,
        method: 'POST',
        body: { gatewayRefundId },
      }),
      invalidatesTags: ['Refunds', 'Bookings', 'Departures', 'Dashboard'],
    }),

    getInvoices: builder.query<ApiResponse<InvoiceDto[]>, { bookingId?: string }>({
      query: ({ bookingId }) => ({
        url: '/invoices',
        params: bookingId ? { bookingId } : {},
      }),
      providesTags: ['Payments'],
    }),
    getFinanceSummary: builder.query<ApiResponse<CurrencyFinanceSummary[]>, void>({
      query: () => '/finance/summary',
      providesTags: ['Payments', 'Refunds', 'Bookings'],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useGetEnquiriesQuery,
  useCreateEnquiryMutation,
  useUpdateEnquiryMutation,
  useSetEnquiryStageMutation,
  useGetEnquiryActivitiesQuery,
  useAddEnquiryActivityMutation,
  useConvertEnquiryToBookingMutation,
  useGetBookingsQuery,
  useCreateBookingMutation,
  useTransitionBookingStatusMutation,
  useAddBookingParticipantMutation,
  useGetBookingTimelineQuery,
  useGetPricingRulesQuery,
  useCreatePricingRuleMutation,
  useUpdatePricingRuleMutation,
  useDeletePricingRuleMutation,
  useCalculateQuoteMutation,
  useGetCouponsQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useGetPaymentsQuery,
  useRecordManualPaymentMutation,
  useGetRefundsQuery,
  useCreateRefundRequestMutation,
  useApproveRefundMutation,
  useInitiateRefundMutation,
  useReconcileRefundMutation,
  useGetInvoicesQuery,
  useGetFinanceSummaryQuery,
} = bookingFinanceApi;
