# Payment & Refund Flow

## 1. Payment Provider Abstraction (`IPaymentProvider`)
- Supports **Manual Bank Transfer / Check** (matching Travelinkedd's existing FAQ terms) plus pluggable **Gateway Providers** (Razorpay / Stripe configured via environment settings).
- Every monetary figure stores `decimal(18,2)` + `Currency` (`INR`, `USD`, `EUR`, etc.).

## 2. Payment Verification & Idempotency
1. Initiation creates a `PaymentAttempt` with a unique `idempotency_key`.
2. Gateway callback hits `POST /api/v1/payments/webhook/{provider}`.
3. Backend verifies cryptographic HMAC webhook signature against configured `WebhookSecret`.
4. Backend checks `webhook_events(provider, provider_event_id)` unique constraint—duplicate deliveries return `200 OK` immediately without double-crediting.
5. Verified payment increments `booking.paid_amount`, converts `SeatReservation` to `Confirmed`, transitions booking status (`PartiallyPaid` or `Confirmed`), generates `Invoice`, and triggers confirmation notification via Hangfire.

## 3. Refund Workflow (7 Mandatory Steps)
1. **Request:** Created by customer/Booking Manager (`CancellationRequest` / `RefundRequest`).
2. **Eligibility Calculation:** Evaluates departure policy slabs and already-collected amount.
3. **Approval:** Requires `refunds.approve` permission (`Finance Manager` / `Admin` / `Super Admin`).
4. **Gateway Initiation:** Calls `IPaymentProvider.RefundAsync` with unique idempotency key (or records manual bank reversal reference).
5. **Gateway Confirmation:** Awaits verified webhook or synchronous gateway settlement confirmation (status does NOT jump to `Refunded` merely on button click).
6. **Reconciliation:** Updates `RefundTransaction` and `booking.refunded_amount`.
7. **Booking Status Update:** Transitions booking to `PartiallyRefunded` or `Refunded` and releases departure seats if cancelled.
