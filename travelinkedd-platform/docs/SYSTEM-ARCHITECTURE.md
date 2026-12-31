# System Architecture — Travelinkedd Platform

**Architecture Style:** Modular Monolith (Clean Architecture)  
**Target Stack:** React 19 + Vite + Tailwind CSS v3 + Redux Toolkit (`apps/admin`) | .NET 10 LTS + EF Core 10 + PostgreSQL 17 (`backend/`)

---

## 1. High-Level System Context

```mermaid
flowchart LR
    Admin["React 19 Admin Panel (apps/admin)"]
    FutureWeb["Future Next.js Public Site"]
    FutureApp["Future React Native Apps"]
    API["Travelinkedd.API (.NET 10 /api/v1)"]
    App["Travelinkedd.Application"]
    Domain["Travelinkedd.Domain"]
    Persist["Travelinkedd.Persistence (EF Core 10)"]
    Infra["Travelinkedd.Infrastructure"]
    PG[("PostgreSQL 17")]
    Redis[("Redis Cache (Optional/Prod)")]
    R2[("Cloudflare R2 / S3")]
    Jobs["Hangfire Worker"]
    Ext["Email / WhatsApp / Payment Gateway"]

    Admin --> API
    FutureWeb -.-> API
    FutureApp -.-> API
    API --> App
    App --> Domain
    App --> Persist
    App --> Infra
    Persist --> PG
    Infra --> Redis
    Infra --> R2
    Infra --> Jobs
    Jobs --> Ext
```

---

## 2. Backend Layer Boundaries
1. **`Travelinkedd.Domain`** (Zero external package dependencies)
   - Entities, Enums, Value Objects, Domain Exceptions, Domain Events, State Machine transition rules (`BookingStatus`, `DepartureStatus`, `RefundStatus`).
2. **`Travelinkedd.Application`** (Depends only on `Domain`)
   - Use-case Services / Handlers, DTOs, FluentValidation validators, Mapster mapping configs, repository/storage/payment/notification abstractions (`IApplicationDbContext`, `IFileStorageService`, `IPaymentProvider`, `INotificationDispatcher`, `ICurrentUserService`).
3. **`Travelinkedd.Persistence`** (Depends on `Application` & `Domain`)
   - `AppDbContext`, Fluent API entity configurations (`IEntityTypeConfiguration<T>`), PostgreSQL migrations, UTC timestamp & Audit interceptors, initial RBAC + Travelinkedd verified seeders.
4. **`Travelinkedd.Infrastructure`** (Depends on `Application` & `Domain`)
   - JWT Token & Refresh Token service, Password hasher, Serilog setup, Hangfire jobs (abandoned seat reservation expiry, email/WhatsApp dispatch, scheduled CMS publish), S3/R2 storage adapter, Payment provider adapter, CSV/Excel/PDF exporters.
5. **`Travelinkedd.API`** (Composition root)
   - Controllers (`/api/v1/*`), Authorization policy handlers (`PermissionAuthorizationHandler`), Rate Limiting, Global Exception Middleware (RFC 7807 `ProblemDetails`), Correlation ID middleware, Swagger/OpenAPI, Health Checks (`/health`, `/health/ready`).

---

## 3. Frontend Admin Architecture (`apps/admin`)
- **State & Server Cache:** Redux Toolkit store with centralized `baseApi` (RTK Query) supporting automatic token refresh on `401` via mutex lock, tag-based cache invalidation, and `auth` UI slice (in-memory access token only; refresh token stored in HttpOnly cookie).
- **Atomic UI System:** Strict `ATM*` atoms (`ATMButton`, `ATMInput`, `ATMTextField`, `ATMSelectField`, `ATMTextarea`, `ATMCheckbox`, `ATMRadio`, `ATMDatePicker`, `ATMFileUpload`, `ATMModal`, `ATMDrawer`, `ATMBadge`, `ATMTooltip`, `ATMSkeleton`) decoupled from API logic.
- **Forms:** Formik + Yup across every module with field-level server validation error mapping.
- **Access Control:** `PermissionGuard` hides unauthorized routes/actions in UI while backend policies enforce every endpoint.

---

## 4. Local vs Production Infrastructure
- **Local Host (Windows):** .NET 10 API connects to local PostgreSQL 17; Hangfire uses PostgreSQL storage; `IDistributedCache` uses in-memory cache when Redis connection string is omitted.
- **Staging / Production (Docker):** Docker Compose orchestrates PostgreSQL 17, Redis, .NET 10 API, Nginx reverse proxy, and static React Admin container, backed by Cloudflare R2 / S3 for private documents and media assets.
