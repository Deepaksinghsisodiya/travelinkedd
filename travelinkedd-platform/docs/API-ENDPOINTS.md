# API Endpoints Contract (`/api/v1`)

| Module | Base Route | Key Endpoints |
|---|---|---|
| **Auth** | `/api/v1/auth` | `POST /login`, `POST /refresh`, `POST /logout`, `POST /forgot-password`, `POST /reset-password`, `POST /change-password`, `GET /me`, `GET /sessions`, `DELETE /sessions/{id}` |
| **Users & Roles** | `/api/v1/users`, `/api/v1/roles`, `/api/v1/permissions` | Full CRUD, `PUT /users/{id}/status`, `PUT /users/{id}/roles`, `PUT /roles/{id}/permissions`, `GET /permissions` |
| **Dashboard** | `/api/v1/dashboard` | `GET /summary`, `GET /charts/bookings-revenue`, `GET /charts/conversion`, `GET /widgets` (query filters: `from`, `to`, `expeditionId`, `destinationId`, `currency`) |
| **Destinations** | `/api/v1/destinations` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` |
| **Categories** | `/api/v1/expedition-categories` | `GET /`, `POST /`, `PUT /{id}`, `PATCH /{id}/reorder`, `DELETE /{id}` |
| **Expeditions** | `/api/v1/expeditions` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `POST /{id}/duplicate`, `PATCH /{id}/publish`, `GET /{id}/versions`, `DELETE /{id}` |
| **Itineraries** | `/api/v1/expeditions/{expeditionId}/itineraries` | `GET /`, `POST /`, `PUT /{dayId}`, `PATCH /reorder`, `POST /{dayId}/duplicate`, `DELETE /{dayId}` |
| **Departures** | `/api/v1/departures` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/status`, `GET /{id}/availability-history` |
| **Customers** | `/api/v1/customers` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `GET /{id}/timeline`, `GET /export` |
| **CRM Enquiries** | `/api/v1/enquiries` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/stage`, `POST /{id}/activities`, `POST /{id}/convert-to-booking` |
| **Bookings** | `/api/v1/bookings` | `GET /`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/status`, `POST /{id}/participants`, `GET /{id}/invoice-pdf`, `GET /{id}/timeline` |
| **Pricing & Coupons** | `/api/v1/pricing`, `/api/v1/coupons` | `GET /rules`, `POST /rules`, `POST /calculate`, `GET /coupons`, `POST /coupons`, `POST /coupons/validate` |
| **Payments & Refunds** | `/api/v1/payments`, `/api/v1/refunds`, `/api/v1/invoices` | `GET /payments`, `POST /payments/manual`, `POST /payments/initiate`, `POST /payments/webhook/{provider}`, `POST /refunds/request`, `POST /refunds/{id}/approve`, `POST /refunds/{id}/reconcile` |
| **Documents** | `/api/v1/documents` | `GET /booking/{bookingId}`, `POST /upload`, `GET /{id}/signed-url`, `PATCH /{id}/verify` |
| **CMS & Media** | `/api/v1/cms`, `/api/v1/media` | `GET/POST/PUT /cms/{type}`, `POST /cms/{id}/publish`, `GET/POST /media/folders`, `POST /media/upload`, `DELETE /media/{id}` |
| **Operations & Team** | `/api/v1/team`, `/api/v1/operations` | `GET/POST/PUT /team`, `GET /operations/departures/{id}/manifest`, `POST /operations/departures/{id}/assign`, `PUT /operations/checklists/{id}` |
| **Notifications** | `/api/v1/notifications` | `GET /templates`, `PUT /templates/{id}`, `POST /templates/{id}/test`, `GET /history` |
| **Reports & Audit** | `/api/v1/reports`, `/api/v1/audit-logs`, `/api/v1/settings` | `GET /reports/{type}`, `GET /reports/{type}/export?format=csv|xlsx|pdf`, `GET /audit-logs`, `GET/PUT /settings/{section}` |
| **Health** | `/health`, `/health/ready` | Liveness + PostgreSQL/Hangfire readiness checks |
