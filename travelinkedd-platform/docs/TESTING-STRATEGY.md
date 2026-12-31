# Testing Strategy — Travelinkedd Platform

## 1. Backend Testing (`xUnit`)
- **Unit Tests (`Travelinkedd.UnitTests`):**
  - Booking state machine valid/invalid transitions.
  - Pricing engine calculations (base, group, seasonal, early-bird, single supplement, coupon caps, multi-currency rounding).
  - FluentValidation rule coverage.
  - RBAC permission resolution & last Super Admin deletion protection.
- **Integration Tests (`Travelinkedd.IntegrationTests`):**
  - WebApplicationFactory against PostgreSQL test database.
  - Auth login, refresh token rotation, reuse revocation, lockout throttling.
  - Concurrency test: parallel booking requests targeting a 1-remaining-seat departure must yield exactly 1 success and `409 Conflict` for others.
  - Webhook signature verification & duplicate webhook idempotency.
  - Refund lifecycle reconciliation & AuditLog creation.

## 2. Frontend Testing (`apps/admin`)
- Component tests for `ATM*` atoms and Formik + Yup forms.
- Route protection & permission-based UI rendering tests.
- RTK Query API slice error/refresh-token handling tests.

## 3. End-to-End Verification Scenarios (20 Core Flows)
Covers all 20 scenarios defined in Section 40 (Super Admin login -> User/Role creation -> Destination -> Expedition -> Itinerary -> Departure -> Enquiry -> Booking conversion -> Participants -> Payment initiation & webhook -> Confirmation -> Document upload & verification -> Notification -> Cancellation -> Refund & Reconciliation -> Audit log verification), plus negative cases (duplicate requests, unauthorized access, expired sessions, concurrent capacity exhaustion).
