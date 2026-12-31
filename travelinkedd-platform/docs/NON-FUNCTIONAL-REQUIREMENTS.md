# Non-Functional Requirements — Travelinkedd Platform

- **NFR-ARCH-01 (Modular Monolith):** Clean Architecture separation (`Domain`, `Application`, `Infrastructure`, `Persistence`, `API`) with zero business logic inside controllers and zero microservices overhead.
- **NFR-SEC-01 (Security):** PBKDF2/Argon2/BCrypt password hashing, HttpOnly SameSite cookies for refresh tokens, rate limiting/throttling, CORS allowlist, secure headers, SQL injection protection via parameterized EF Core queries, and no secrets in logs or frontend responses.
- **NFR-PERF-01 (Performance):** Indexed foreign keys & query filters, server-side pagination, `AsNoTracking` on read queries, no N+1 queries, and background Hangfire processing for emails, exports, and reservation expiry.
- **NFR-DATA-01 (Integrity):** UUID primary keys, UTC timestamps (`timestamptz`), `decimal(18,2)` monetary amounts with ISO 4217 currency codes, optimistic concurrency (`xmin` / row version), and ACID transactions for booking & seat capacity changes.
- **NFR-PRIV-01 (Privacy / DPDP Readiness):** Consent records, retention rules, data export/anonymization workflows, and private object storage for personal travel documents.
- **NFR-OBS-01 (Observability):** Serilog structured logging with request correlation IDs, API/PostgreSQL/Redis/Hangfire health checks, and automated PostgreSQL backup + restore scripts.
- **NFR-UX-01 (Admin UI):** React 19 + Vite + Tailwind v3 + Redux Toolkit + RTK Query + Formik + Yup + `ATM*` atomic components, responsive across desktop, laptop, tablet, and mobile.
