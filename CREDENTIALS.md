# Travelinkedd — Credentials, URLs & Configuration Reference

> **Security Notice**
> These are **local development credentials and configuration templates** found in the repository. Replace all `DEV_ONLY_*`, `CHANGE_ME_*`, and `TempAdmin@1234` values before staging or production deployment. Never commit real production secrets to Git.

---

## 1. Admin Panel Login (Development Seed Super Admin)

Source: `travelinkedd-platform/backend/src/Travelinkedd.API/appsettings.Development.json` & `DatabaseSeeder.cs`

| Field | Value |
| --- | --- |
| **Admin Panel URL** | `http://localhost:5173` |
| **Full Name** | `Arpan Dasgupta` |
| **Email** | `admin@travelinkedd.com` |
| **Password** | `TempAdmin@1234` |
| **Role** | `Super Admin` |
| **RequirePasswordChange (Dev)** | `false` *(defaults to `true` in non-dev when not explicitly `"false"`)* |

### Seeded RBAC Roles (8 Total)
1. `Super Admin` — Full system authority (all permissions)
2. `Admin` — Full business & user operations (except `roles.manage` and `settings.manage`)
3. `Operations Manager` — Departures, manifests, vehicles & operational checklists
4. `Booking Manager` — Booking lifecycle, seat reservations & customer intake
5. `Sales Executive` — CRM enquiries, follow-ups & lead conversion
6. `Content Manager` — Destinations, expeditions, itineraries, CMS & media
7. `Finance Manager` — Pricing, coupons, payments, refunds & financial reports
8. `Expedition Leader` — Scoped departure manifests & checklists

---

## 2. Local Service URLs & Ports

| Service | URL | Notes |
| --- | --- | --- |
| **Public Website (Next.js 16)** | `http://localhost:3000` | Calls backend `/api/v1` |
| **Admin Panel (React + Vite)** | `http://localhost:5173` | Proxies `/api` → `http://localhost:5000` |
| **Backend API (.NET 10 HTTP)** | `http://localhost:5000` | Base API: `http://localhost:5000/api/v1` |
| **Backend API (.NET 10 HTTPS profile)** | `https://localhost:7026` | Dual launch URL: `https://localhost:7026;http://localhost:5000` |
| **Swagger UI (Dev / Staging)** | `http://localhost:5000/swagger` | Disabled in `Production` |
| **OpenAPI JSON** | `http://localhost:5000/swagger/v1/swagger.json` | Requires Bearer JWT for protected endpoints |

### Docker Compose Ports (`infrastructure/docker/docker-compose.yml`)

| Container | Port Mapping | Notes |
| --- | --- | --- |
| **Nginx Reverse Proxy** | `http://localhost:8080` | Routes API & Admin (`8080:80`) |
| **Backend API** | `http://localhost:5001` | Container port `8080` (`5001:8080`) |
| **Admin Panel** | `http://localhost:5173` | Container port `80` (`5173:80`) |
| **PostgreSQL 17** | `5432` (internal Docker network) | Image: `postgres:17-alpine` |
| **Redis 7** | `6379` (internal Docker network) | Image: `redis:7-alpine` |

---

## 3. Backend Configuration (`appsettings.Development.json` & `appsettings.json`)

### Database Mode & Connection Strings
- **Development default mode:** In-Memory (`Database:UseInMemoryDatabase = true`, `AutoMigrateAndSeed = true`, `CheckNpgSqlHealth = false`). *Forbidden in `Production`.*
- **PostgreSQL Connection String (`appsettings.Development.json`):**
  ```
  Host=localhost;Port=5432;Database=travelinkedd_dev;Username=postgres;Password=CHANGE_ME_LOCAL_DEV
  ```
- **PostgreSQL Connection String (`appsettings.json`):**
  ```
  Host=localhost;Port=5432;Database=travelinkedd_db;Username=postgres;Password=CHANGE_ME_LOCAL_DEV
  ```

### JWT Authentication (Development)

| Key | Value |
| --- | --- |
| `Jwt:Issuer` | `Travelinkedd.API` |
| `Jwt:Audience` | `Travelinkedd.Admin` |
| `Jwt:SecretKey` | `DEV_ONLY_TRAVELINKEDD_SECRET_KEY_MIN_32_CHARS_LONG` |
| `Jwt:AccessTokenMinutes` | `15` |

### Base `appsettings.json` Placeholders (Non-Dev)

| Key | Placeholder Value |
| --- | --- |
| `Jwt:SecretKey` | `REPLACE_WITH_SECURE_32_PLUS_CHAR_SECRET_KEY` |
| `Database:AutoMigrateAndSeed` | `false` |
| `Database:CheckNpgSqlHealth` | `true` |
| `Hangfire:Enabled` | `false` |
| `Swagger:Enabled` | `false` |

### Payments Webhook Secret (Development)

| Key | Value |
| --- | --- |
| `Payments:WebhookSecret` | `DEV_ONLY_WEBHOOK_HMAC_SECRET_KEY_32_CHARS` |

### CORS & Rate Limits
- **CORS Allowed Origins:** `http://localhost:5173`, `http://localhost:3000`
- **Rate Limits:**
  - `login` policy: `10 requests / 1 minute`
  - `public-form` policy: `20 requests / 1 minute`

---

## 4. Environment Variables Reference (`.env.example` Templates)

### A. Next.js Website — `travelinkedd-next/.env.local`
Template: `travelinkedd-next/.env.example`

```env
# Point to running Travelinkedd .NET 10 API (/api/v1)
BACKEND_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
# Optional shared secret to protect /api/revalidate in staging/production
# REVALIDATE_SECRET=CHANGE_ME_REVALIDATE_SECRET
```
*(Fallback in `src/lib/backend-api.ts` when unset: `http://127.0.0.1:5000/api/v1`)*

### B. React Admin Panel — `travelinkedd-platform/apps/admin/.env.local`
Template: `travelinkedd-platform/apps/admin/.env.example`

```env
VITE_API_BASE_URL=/api/v1
VITE_WEBSITE_URL=http://localhost:3000
VITE_PROXY_TARGET=http://localhost:5000
# Optional shared secret matching REVALIDATE_SECRET on travelinkedd-next
# VITE_REVALIDATE_SECRET=CHANGE_ME_REVALIDATE_SECRET
```
*(Defaults in code: `VITE_API_BASE_URL` → `/api/v1`, `VITE_WEBSITE_URL` → `http://localhost:3000`, `VITE_PROXY_TARGET` → `http://localhost:5000`)*

### C. Docker Infrastructure — `travelinkedd-platform/infrastructure/docker/.env`
Template: `travelinkedd-platform/infrastructure/docker/.env.example`

```env
ASPNETCORE_ENVIRONMENT=Staging
POSTGRES_DB=travelinkedd
POSTGRES_USER=travelinkedd_app
POSTGRES_PASSWORD=CHANGE_ME_STRONG_DB_PASSWORD

JWT_ISSUER=Travelinkedd.Platform
JWT_AUDIENCE=Travelinkedd.Admin
JWT_SECRET_KEY=CHANGE_ME_MINIMUM_32_CHARACTERS_JWT_SECRET_KEY
STORAGE_SIGNING_SECRET=CHANGE_ME_MINIMUM_32_CHARACTERS_STORAGE_SECRET

AUTO_MIGRATE_AND_SEED=false
HANGFIRE_ENABLED=true
ADMIN_PUBLIC_ORIGIN=http://localhost:8080
WEB_PUBLIC_ORIGIN=http://localhost:3000

PAYMENTS_PROVIDER=Razorpay
PAYMENTS_WEBHOOK_SECRET=CHANGE_ME_GATEWAY_WEBHOOK_SECRET

# Initial Super Admin bootstrap (leave blank after initial setup)
SEED_ADMIN_NAME=Arpan Dasgupta
SEED_ADMIN_EMAIL=admin@travelinkedd.com
SEED_ADMIN_PASSWORD=CHANGE_ME_TEMP_ADMIN_PASSWORD
```

---

## 5. Quick Start Commands (Windows PowerShell)

### 1. Start Backend API (.NET 10)
```powershell
Set-Location d:\travelinkedd\travelinkedd-platform\backend\src\Travelinkedd.API
dotnet run
```
Runs at `http://localhost:5000` with Swagger at `http://localhost:5000/swagger`.

### 2. Start Admin Panel (React + Vite)
```powershell
Set-Location d:\travelinkedd\travelinkedd-platform\apps\admin
yarn dev
```
Runs at `http://localhost:5173`. Login with `admin@travelinkedd.com` / `TempAdmin@1234`.

### 3. Start Public Website (Next.js 16)
```powershell
Set-Location d:\travelinkedd\travelinkedd-next
yarn dev
```
Runs at `http://localhost:3000`.

### 4. Start Full Docker Stack (PostgreSQL + Redis + API + Admin + Nginx)
```powershell
Set-Location d:\travelinkedd\travelinkedd-platform\infrastructure\docker
Copy-Item .env.example .env
# Edit .env with strong passwords and secrets first
docker compose up -d --build
```

---

## 6. Official Repository & Business Info

| Field | Value |
| --- | --- |
| **GitHub Repository** | `https://github.com/Deepaksinghsisodiya/travelinkedd.git` |
| **Brand Name** | `Travelinkedd` |
| **Legal Entity** | `Travelinkedd Odysseys LLP` |
| **Official Website** | `https://travelinkedd.com` |
| **GST Number** | `07AAVFT4532H1ZR` |
| **Partner Badge** | `Authorised Tour Partner of Royal Enfield` |
| **Founder** | `Arpan Dasgupta (ADG)` — Founder & Curator-In-Chief |
| **Phone** | `+91 98111 19890` |
| **WhatsApp (India)** | `+919811119890` |
| **WhatsApp (US)** | `+12166447452` |
| **Primary Email** | `info@travelinkedd.com` |
| **Support Email** | `support@travelinkedd.com` |
| **Registered Address** | `Flat No 97, LIG Flat Pkt 1, Phase 2 Sector 14, Dwarka, N.S.I.T. Dwarka, South West Delhi, Post Code: 110 078, India` |
| **Instagram** | `https://www.instagram.com/travelinkedd/` |
| **Facebook** | `https://www.facebook.com/fbtravelinkedd` |
| **YouTube** | `https://www.youtube.com/watch?v=LHjqi0khw6Y` |
