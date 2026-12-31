# Production Readiness Checklist

## Security & Authentication
- [x] Short-lived JWT access tokens stored in Redux memory only (`authSlice.ts`), never `localStorage`.
- [x] HttpOnly `SameSite=Lax` refresh token cookie with rotation & compromised family reuse revocation.
- [x] PBKDF2-SHA512 password hashing (210,000 iterations), forced password change on initial bootstrap, account lockout after 5 failures.
- [x] Backend RBAC (`PermissionAuthorizationHandler`) enforcing every protected endpoint; Last Active Super Admin guard verified.
- [x] Secret credentials masked (`********`) in `GET /api/v1/settings` responses.
- [x] Private booking documents stored separately and served strictly via time-limited HMAC signed URLs with access logging.

## Financial & Booking Integrity
- [x] `IsolationLevel.Serializable` + database check constraint `ck_departure_capacity` (`ConfirmedSeats + ReservedSeats <= MaxCapacity`).
- [x] Hangfire recurring job (`ISeatReservationCleanupService`) every 2 minutes to expire overdue unpaid seat holds.
- [x] 16-status `BookingStateMachine` enforcing legal transitions & releasing seats on cancellation/failure/full refund.
- [x] Server-side pricing, coupon validation, idempotent manual/gateway payments, and HMAC-SHA256 webhook verification with `WebhookEvent` deduplication.
- [x] 7-step refund approval, initiation, and settlement reconciliation workflow.

## Pre-Go-Live Environment Tasks (Pending Provisioning)
- [ ] Provision production PostgreSQL 17, Redis 7, and S3 / Cloudflare R2 bucket.
- [ ] Replace placeholder secrets in `.env` (`JWT_SECRET_KEY`, `STORAGE_SIGNING_SECRET`, `PAYMENTS_WEBHOOK_SECRET`, `POSTGRES_PASSWORD`).
- [ ] Configure real Razorpay / Stripe API credentials & verify live test webhook from gateway dashboard.
- [ ] Configure real SMTP / WhatsApp Business API credentials in Communication settings.
- [ ] Configure HTTPS/TLS termination on public load balancer / Nginx and execute a live backup + restore drill (`scripts/backup-postgres.sh` / `restore-postgres.sh`).
