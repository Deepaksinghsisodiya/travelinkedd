# Functional Requirements — Travelinkedd Platform

## 1. Authentication & RBAC
- **FR-AUTH-01:** Users authenticate with email/password returning short-lived JWT access token + HttpOnly rotating refresh token.
- **FR-AUTH-02:** Support forced first-login password change, forgot/reset password with expiring tokens, active session revocation, login history, and account lockout after consecutive failures.
- **FR-RBAC-01:** Support 8 core roles (`Super Admin`, `Admin`, `Operations Manager`, `Booking Manager`, `Sales Executive`, `Content Manager`, `Finance Manager`, `Expedition Leader`) with module + action permissions (`expeditions.view`, `bookings.cancel`, `refunds.approve`, etc.).
- **FR-RBAC-02:** Prevent deleting or deactivating the last active `Super Admin`.

## 2. Master Data & Product Catalog
- **FR-DEST-01:** Destination CRUD with slug, country, region, season, difficulty, elevation, gallery, SEO fields, publish/archive status.
- **FR-CAT-01:** Configurable Expedition Categories (`Motorcycle Expeditions`, `4WD/AWD Expeditions`, `Guided Tours`, `Luxury Tours`, `Private Expeditions`, `Adventure Travel`).
- **FR-EXP-01:** Expedition CRUD with duplicate, archive, publish/unpublish, version history, and reusable content blocks.
- **FR-ITIN-01:** Day-wise Itinerary CRUD supporting drag-and-drop reordering, duplication, elevation, distance, meals, and accommodation.
- **FR-DEP-01:** Departure Schedules with concurrency-safe capacity checks inside DB transactions, waitlist, and Hangfire automatic expiration of abandoned seat reservations.

## 3. CRM, Bookings, Pricing & Finance
- **FR-CRM-01:** Enquiry pipeline (`New` -> `Contacted` -> `Qualified` -> `Quotation Sent` -> `Follow-up` -> `Negotiation` -> `Converted`/`Lost`) converting cleanly into customer + booking records without duplicating customers.
- **FR-BOOK-01:** Backend state machine across all 16 booking statuses (`Draft`, `Pending`, `Awaiting Payment`, `Partially Paid`, `Confirmed`, `Documents Pending`, `Ready for Expedition`, `In Progress`, `Completed`, `Cancellation Requested`, `Cancelled`, `Refund Pending`, `Partially Refunded`, `Refunded`, `Failed`, `No Show`) with invalid transition guards.
- **FR-PRICE-01:** Dynamic pricing rules (base, group, seasonal, early-bird, single supplement, departure override, multi-currency decimal calculations) with immutable price snapshots on historical bookings.
- **FR-COUPON-01:** Backend-validated coupon engine (percentage/fixed, expiry, min amount, max cap, global & per-customer limits).
- **FR-PAY-01:** Provider-abstracted payment recording & gateway reconciliation with webhook signature verification & idempotency.
- **FR-REF-01:** Multi-step refund workflow (request -> eligibility calculation -> approval -> gateway refund initiation -> gateway confirmation -> reconciliation -> status update).

## 4. Documents, Operations, CMS, Media & Reporting
- **FR-DOC-01:** Private S3/R2 document vault with time-limited signed URLs, verification workflow, expiry tracking, and access audit logs.
- **FR-OPS-01:** Departure manifests, expedition leader/vehicle/supplier assignments, and pre-departure checklists.
- **FR-CMS-01:** Structured CMS for Homepage, About, Founder, Blogs, Testimonials, FAQs, Navigation, Footer, SEO, Redirects, and Content Versions.
- **FR-NOTIF-01:** Idempotent Hangfire notification engine (Email, WhatsApp Business readiness, SMS, In-App) with template management and retry logs.
- **FR-REP-01:** Dashboard KPIs & Reports with CSV, Excel, and PDF exports, plus centralized immutable Audit Logs.
