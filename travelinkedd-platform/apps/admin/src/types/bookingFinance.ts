export type BookingStatus = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
export type EnquiryStage = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type PaymentStatus = 0 | 1 | 2 | 3 | 4 | 5;
export type RefundStatus = 0 | 1 | 2 | 3 | 4 | 5;
export type DiscountType = 0 | 1;

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  0: 'Draft',
  1: 'Pending',
  2: 'Awaiting Payment',
  3: 'Partially Paid',
  4: 'Confirmed',
  5: 'Documents Pending',
  6: 'Ready for Expedition',
  7: 'In Progress',
  8: 'Completed',
  9: 'Cancellation Requested',
  10: 'Cancelled',
  11: 'Refund Pending',
  12: 'Partially Refunded',
  13: 'Refunded',
  14: 'Failed',
  15: 'No Show',
};

export const ALLOWED_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  0: [1, 10],
  1: [2, 4, 10, 14],
  2: [3, 4, 14, 10],
  3: [4, 5, 9, 10],
  4: [5, 6, 7, 9, 10, 15],
  5: [6, 9, 10],
  6: [7, 9, 10, 15],
  7: [8, 9],
  8: [],
  9: [10, 11, 4],
  10: [11, 13],
  11: [12, 13],
  12: [13, 11],
  13: [],
  14: [],
  15: [],
};

export const ENQUIRY_STAGE_LABELS: Record<EnquiryStage, string> = {
  0: 'New',
  1: 'Contacted',
  2: 'Qualified',
  3: 'Quotation Sent',
  4: 'Follow-up',
  5: 'Negotiation',
  6: 'Converted',
  7: 'Lost',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  0: 'Pending',
  1: 'Authorized',
  2: 'Succeeded',
  3: 'Failed',
  4: 'Refunded',
  5: 'Partially Refunded',
};

export const REFUND_STATUS_LABELS: Record<RefundStatus, string> = {
  0: 'Requested',
  1: 'Approved',
  2: 'Rejected',
  3: 'Initiated',
  4: 'Reconciled',
  5: 'Failed',
};

export interface CustomerDto {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  address?: string | null;
  preferredLanguage: string;
  preferredCurrency: string;
  source?: string | null;
  notes?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  consentRecordedAtUtc?: string | null;
  bookingsCount: number;
}

export interface UpsertCustomerRequest {
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  address?: string | null;
  preferredLanguage: string;
  preferredCurrency: string;
  source?: string | null;
  notes?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  recordConsent: boolean;
}

export interface EnquiryDto {
  id: string;
  enquiryCode: string;
  customerId?: string | null;
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  expeditionId?: string | null;
  expeditionName?: string | null;
  destinationId?: string | null;
  expectedTravelDateUtc?: string | null;
  estimatedBudget?: number | null;
  currency: string;
  stage: EnquiryStage;
  source?: string | null;
  assignedUserId?: string | null;
  nextFollowUpUtc?: string | null;
  lostReason?: string | null;
  convertedBookingId?: string | null;
  notes?: string | null;
  createdAtUtc: string;
}

export interface UpsertEnquiryRequest {
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  expeditionId?: string | null;
  destinationId?: string | null;
  expectedTravelDateUtc?: string | null;
  estimatedBudget?: number | null;
  currency: string;
  stage: EnquiryStage;
  source?: string | null;
  assignedUserId?: string | null;
  nextFollowUpUtc?: string | null;
  lostReason?: string | null;
  notes?: string | null;
}

export interface EnquiryActivityDto {
  id: string;
  enquiryId: string;
  userId?: string | null;
  activityType: string;
  summary: string;
  occurredAtUtc: string;
}

export interface BookingParticipantDto {
  id: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  ageGroup?: string | null;
  nationality?: string | null;
  passportNumberMasked?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  dietaryMedicalNotes?: string | null;
}

export interface BookingDto {
  id: string;
  bookingReference: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  expeditionId: string;
  expeditionName: string;
  departureId: string;
  departureName: string;
  status: BookingStatus;
  currency: string;
  participantCount: number;
  unitPriceSnapshot: number;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  refundedAmount: number;
  balanceDue: number;
  couponCodeSnapshot?: string | null;
  roomPreference?: string | null;
  vehiclePreference?: string | null;
  specialRequirements?: string | null;
  internalRemarks?: string | null;
  createdAtUtc: string;
  participants: BookingParticipantDto[];
}

export interface CreateBookingRequest {
  customerId?: string | null;
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  departureId: string;
  participantCount: number;
  roomPreference?: string | null;
  vehiclePreference?: string | null;
  specialRequirements?: string | null;
  internalRemarks?: string | null;
  couponCode?: string | null;
  customUnitPrice?: number | null;
}

export interface BookingStatusHistoryDto {
  id: string;
  fromStatus: BookingStatus;
  toStatus: BookingStatus;
  changedByUserId?: string | null;
  reason?: string | null;
  changedAtUtc: string;
}

export interface PricingRuleDto {
  id: string;
  expeditionId: string;
  expeditionName: string;
  departureId?: string | null;
  ruleType: string;
  name: string;
  amount: number;
  isPercentage: boolean;
  currency: string;
  effectiveFromUtc?: string | null;
  effectiveToUtc?: string | null;
  minGroupSize?: number | null;
  isActive: boolean;
}

export interface UpsertPricingRuleRequest {
  expeditionId: string;
  departureId?: string | null;
  ruleType: string;
  name: string;
  amount: number;
  isPercentage: boolean;
  currency: string;
  effectiveFromUtc?: string | null;
  effectiveToUtc?: string | null;
  minGroupSize?: number | null;
  isActive: boolean;
}

export interface QuoteCalculationResult {
  currency: string;
  unitPrice: number;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  appliedCouponId?: string | null;
  appliedCouponCode?: string | null;
  notes?: string | null;
}

export interface CouponDto {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  currency: string;
  minBookingAmount?: number | null;
  maxDiscountAmount?: number | null;
  totalUsageLimit?: number | null;
  perCustomerLimit?: number | null;
  usedCount: number;
  expeditionId?: string | null;
  departureId?: string | null;
  expiresAtUtc?: string | null;
  isActive: boolean;
}

export type UpsertCouponRequest = Omit<CouponDto, 'id' | 'usedCount'>;

export interface PaymentDto {
  id: string;
  bookingId: string;
  bookingReference: string;
  paymentMethod: string;
  provider: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gatewayOrderId?: string | null;
  gatewayPaymentId?: string | null;
  idempotencyKey: string;
  transactionFee: number;
  paidAtUtc?: string | null;
  notes?: string | null;
}

export interface RecordManualPaymentRequest {
  bookingId: string;
  paymentMethod: string;
  amount: number;
  currency: string;
  idempotencyKey: string;
  referenceNumber?: string | null;
  notes?: string | null;
}

export interface RefundRequestDto {
  id: string;
  bookingId: string;
  bookingReference: string;
  paymentId?: string | null;
  eligibilityChecked: boolean;
  cancellationCharge: number;
  refundAmount: number;
  currency: string;
  status: RefundStatus;
  gatewayRefundId?: string | null;
  reason: string;
  createdAtUtc: string;
  initiatedAtUtc?: string | null;
  confirmedAtUtc?: string | null;
  reconciledAtUtc?: string | null;
}

export interface CreateRefundRequest {
  bookingId: string;
  paymentId?: string | null;
  cancellationCharge: number;
  requestedRefundAmount: number;
  reason: string;
  idempotencyKey: string;
}

export interface InvoiceDto {
  id: string;
  invoiceNumber: string;
  bookingId: string;
  bookingReference: string;
  currency: string;
  subtotalAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  issuedAtUtc: string;
}

export interface CurrencyFinanceSummary {
  currency: string;
  bookedValue: number;
  collectedRevenue: number;
  outstandingBalance: number;
  refundedAmount: number;
}
