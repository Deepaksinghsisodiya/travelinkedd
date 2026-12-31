# API Architecture — Travelinkedd Platform (`/api/v1`)

## 1. Design Principles
- **API-First & Consumer-Agnostic:** Serves `apps/admin` today and future Next.js public site + React Native Customer & Expedition Leader apps tomorrow.
- **Versioning:** URL path prefix `/api/v1/...`.
- **Standard Envelope:**
  - Success: `{ "success": true, "data": ..., "meta": { "page": 1, "pageSize": 20, "totalCount": 120, "totalPages": 6 }, "correlationId": "..." }`
  - Error (RFC 7807 ProblemDetails): `{ "type": "...", "title": "...", "status": 400, "detail": "...", "errors": { "field": ["message"] }, "correlationId": "..." }`
- **Validation:** FluentValidation on every request DTO before handler execution; database constraints as second line of defense.
- **Concurrency & Idempotency:** `Idempotency-Key` header required on payment creation, webhook endpoints, and booking submission. `ETag` / row version (`xmin`) supported on departure capacity updates.
- **Documentation:** Swashbuckle OpenAPI 3.0 + Bearer JWT auth schema enabled in Development/Staging (guarded in Production).
