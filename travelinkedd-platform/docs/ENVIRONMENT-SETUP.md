# Environment Setup Guide — Local Development

## Prerequisites
- **.NET SDK 10.0 LTS** (`10.0.403` verified)
- **EF Core CLI (`dotnet-ef` 10.x)**
- **Node.js 24+** & **Yarn Berry (`3.6.4` via Corepack)**
- **PostgreSQL 17** (local binary or Docker Compose container)
- **Redis 7** (optional in Development; required when distributed caching/rate-limiting scaling is enabled)

## 1. Backend Setup (`backend/`)
```powershell
cd d:\travelinkedd\travelinkedd-platform\backend
dotnet restore Travelinkedd.slnx
dotnet build Travelinkedd.slnx
```
Configure User Secrets or `appsettings.Development.json` (never commit real secrets):
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=travelinkedd_dev;Username=postgres;Password=YOUR_LOCAL_PASSWORD"
  },
  "Database": {
    "AutoMigrateAndSeed": true,
    "CheckNpgSqlHealth": true
  },
  "Hangfire": {
    "Enabled": true
  },
  "Jwt": {
    "Issuer": "Travelinkedd.Platform",
    "Audience": "Travelinkedd.Admin",
    "SecretKey": "LOCAL_DEV_ONLY_REPLACE_WITH_MIN_32_CHARS"
  },
  "Payments": {
    "ProviderName": "ConfigurableGateway",
    "WebhookSecret": "LOCAL_DEV_WEBHOOK_SECRET_MIN_32_CHARS"
  },
  "SeedAdmin": {
    "FullName": "Arpan Dasgupta",
    "Email": "admin@travelinkedd.com",
    "Password": "CHANGE_ME_ON_FIRST_LOGIN"
  }
}
```
Run EF Core migrations & start the API:
```powershell
dotnet ef database update --project src/Travelinkedd.Persistence --startup-project src/Travelinkedd.API
dotnet run --project src/Travelinkedd.API
```

## 2. Admin Frontend Setup (`apps/admin/`)
```powershell
cd d:\travelinkedd\travelinkedd-platform\apps\admin
yarn install
yarn dev
```
Set `VITE_API_BASE_URL` if proxying outside Vite default `/api/v1`.

## 3. Next.js Public Website Integration (`d:\travelinkedd\travelinkedd-next\`)
Copy `.env.example` to `.env.local` in `d:\travelinkedd\travelinkedd-next\`:
```env
BACKEND_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```
Run Next.js alongside the .NET 10 API:
```powershell
cd d:\travelinkedd\travelinkedd-next
yarn install
yarn dev
```
Live `/api/v1/public/*` catalog, upcoming departures, CMS FAQs, CRM enquiries, seat holds, and newsletter subscriptions flow directly into PostgreSQL and appear in the React Admin Panel.
