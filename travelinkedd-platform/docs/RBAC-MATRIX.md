# RBAC Matrix — Travelinkedd Platform

## 1. Roles
1. **Super Admin** — Full platform control including security settings and role management (last active Super Admin cannot be deleted or deactivated).
2. **Admin** — Full operational, catalog, booking, CRM, CMS, and team control without overriding Super Admin system locks.
3. **Operations Manager** — Departures, manifests, vehicle/supplier/leader assignments, checklists, document verification.
4. **Booking Manager** — Bookings lifecycle, seat reservations, participant updates, manual bookings, cancellation intake.
5. **Sales Executive** — Enquiries, CRM pipeline, follow-ups, quotations, lead-to-booking conversion.
6. **Content Manager** — Destinations, Expeditions copy, Itineraries, CMS pages/blogs/FAQs/testimonials, Media Library.
7. **Finance Manager** — Pricing rules, coupons, payment recording, webhook reconciliation, refund approval, invoices, financial reports.
8. **Expedition Leader** — Scoped read-only access to assigned departure manifests, participant emergency contacts, and pre-departure checklists.

---

## 2. Permission Matrix (`✓` Granted, `Scoped` Assigned Only, `—` Denied)

| Permission Code | Super Admin | Admin | Ops Mgr | Booking Mgr | Sales Exec | Content Mgr | Finance Mgr | Exp Leader |
|---|---|---|---|---|---|---|---|---|
| `dashboard.view` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Scoped |
| `users.manage` | ✓ | ✓ | — | — | — | — | — | — |
| `roles.manage` | ✓ | — | — | — | — | — | — | — |
| `destinations.manage` | ✓ | ✓ | — | — | — | ✓ | — | — |
| `expeditions.view` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | Scoped |
| `expeditions.create` | ✓ | ✓ | — | — | — | ✓ | — | — |
| `expeditions.update` | ✓ | ✓ | — | — | — | ✓ | — | — |
| `expeditions.delete` | ✓ | ✓ | — | — | — | — | — | — |
| `departures.manage` | ✓ | ✓ | ✓ | — | — | — | — | — |
| `bookings.view` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | Scoped |
| `bookings.create` | ✓ | ✓ | — | ✓ | ✓ | — | — | — |
| `bookings.update` | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| `bookings.cancel` | ✓ | ✓ | — | ✓ | — | — | ✓ | — |
| `customers.view` | ✓ | ✓ | ✓ | ✓ | ✓ | — | ✓ | Scoped |
| `customers.export` | ✓ | ✓ | — | ✓ | — | — | ✓ | — |
| `enquiries.manage` | ✓ | ✓ | — | ✓ | ✓ | — | — | — |
| `pricing.manage` | ✓ | ✓ | — | — | — | — | ✓ | — |
| `payments.view` | ✓ | ✓ | — | ✓ | — | — | ✓ | — |
| `payments.record` | ✓ | ✓ | — | — | — | — | ✓ | — |
| `refunds.approve` | ✓ | ✓ | — | — | — | — | ✓ | — |
| `documents.verify` | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| `cms.publish` | ✓ | ✓ | — | — | — | ✓ | — | — |
| `operations.manage` | ✓ | ✓ | ✓ | — | — | — | — | Scoped |
| `reports.export` | ✓ | ✓ | ✓ | ✓ | — | — | ✓ | — |
| `audit-logs.view` | ✓ | ✓ | — | — | — | — | ✓ | — |
| `settings.manage` | ✓ | — | — | — | — | — | — | — |
