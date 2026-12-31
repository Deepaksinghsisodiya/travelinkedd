# Business Requirements — Travelinkedd Platform

**Project:** Travelinkedd Centralized Travel Management System (Admin Panel + .NET 10 API + PostgreSQL)  
**Brand:** Travelinkedd Expeditions (`Travelinkedd Odysseys LLP`)

---

## 1. Business Objectives
1. Replace fragmented WordPress forms (`WPForms`, `WP Travel Engine`, static Elementor popups) with a single source of truth for expeditions, departures, itineraries, CMS content, CRM enquiries, bookings, payments, and operations.
2. Enforce backend-driven capacity control (concurrency-safe seat locking and abandoned reservation expiry) so limited-seat expeditions (e.g., 6-seat Kyrgyzstan 4×4) can never be overbooked.
3. Preserve financial accuracy across multiple currencies (`INR`, `USD`, `EUR`, etc.) with immutable booking price snapshots, verified webhook reconciliation, and controlled refund workflows.
4. Provide granular Role-Based Access Control (RBAC) across 8 operational roles (`Super Admin`, `Admin`, `Operations Manager`, `Booking Manager`, `Sales Executive`, `Content Manager`, `Finance Manager`, `Expedition Leader`).
5. Expose versioned `/api/v1` contracts ready for the future Next.js public website, React Native customer app, and Expedition Leader app.

---

## 2. Core Business Domains
1. **Identity & Security:** JWT + rotating HttpOnly refresh tokens, forced first-login password change, lockout throttling, session tracking, RBAC permission matrix, and full audit trail.
2. **Product & Schedule Management:** Destinations, Expedition Categories (`Motorcycle`, `4WD/AWD`, `Guided`, `Luxury`, `Private`, `Adventure Travel`), Expeditions (with versioning), Day-wise Itineraries, and Departure Schedules.
3. **CRM & Lead Pipeline:** Multi-stage enquiry lifecycle (`New` → `Contacted` → `Qualified` → `Quotation Sent` → `Follow-up` → `Negotiation` → `Converted`/`Lost`) with zero duplicate customer creation on conversion.
4. **Booking, Pricing & Promotions:** Multi-participant booking state machine (`Draft` through `Completed` / `Refunded`), dynamic pricing rules + snapshots, and backend-validated coupon engine.
5. **Payments, Refunds & Finance:** Provider-abstracted payment recording & gateway reconciliation, idempotent webhook handling, multi-currency financial summaries (booked value vs collected revenue vs outstanding vs refunded), and PDF invoices.
6. **Customer Documents & Operations:** Private signed-URL document vault (Passport, Visa, Driving Licence, Insurance, Waivers), departure participant manifests, vehicle/supplier assignments, and pre-departure checklists.
7. **CMS, Media & Notifications:** Structured CMS for all future website sections (with draft/publish/versioning/SEO), S3/R2-ready Media Library, and Hangfire-backed Notification Engine (Email/WhatsApp/SMS/In-App).
8. **Reporting, Data Import/Export & Settings:** Operational & financial analytics, CSV/Excel/PDF exports, and configurable system policies.
