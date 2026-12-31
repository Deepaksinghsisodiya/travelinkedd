import * as Yup from 'yup';

export const customerSchema = Yup.object({
  fullName: Yup.string().required('Full name is required').max(160),
  email: Yup.string().email('Valid email required').required('Email is required').max(256),
  preferredCurrency: Yup.string().length(3).required(),
});

export const enquirySchema = Yup.object({
  fullName: Yup.string().required('Name is required').max(160),
  email: Yup.string().email('Valid email required').required('Email is required').max(256),
  currency: Yup.string().length(3).required(),
});

export const createBookingSchema = Yup.object({
  fullName: Yup.string().required('Customer name is required').max(160),
  email: Yup.string().email('Valid email required').required('Email is required'),
  departureId: Yup.string().required('Select a departure batch'),
  participantCount: Yup.number().integer().min(1).max(50).required(),
});

export const pricingRuleSchema = Yup.object({
  expeditionId: Yup.string().required('Expedition is required'),
  name: Yup.string().required('Rule name is required').max(160),
  ruleType: Yup.string().required(),
  amount: Yup.number().min(0).required(),
  currency: Yup.string().length(3).required(),
});

export const couponSchema = Yup.object({
  code: Yup.string().required('Coupon code is required').max(60),
  discountValue: Yup.number().moreThan(0, 'Discount value must be positive').required(),
  currency: Yup.string().length(3).required(),
});

export const manualPaymentSchema = Yup.object({
  bookingId: Yup.string().required('Booking is required'),
  amount: Yup.number().moreThan(0, 'Amount must be greater than zero').required(),
  currency: Yup.string().length(3).required(),
  idempotencyKey: Yup.string().required(),
});

export const refundRequestSchema = Yup.object({
  bookingId: Yup.string().required('Booking is required'),
  cancellationCharge: Yup.number().min(0).required(),
  requestedRefundAmount: Yup.number().moreThan(0, 'Refund amount must be positive').required(),
  reason: Yup.string().required('Reason is required').max(500),
});
