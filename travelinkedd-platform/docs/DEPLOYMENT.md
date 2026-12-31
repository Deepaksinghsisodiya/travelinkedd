# Deployment Guide — Travelinkedd Platform

## 1. Architecture Overview
- **Admin SPA (`apps/admin`):** React 19 + Vite + TypeScript + Tailwind CSS v3 served by Nginx (`nginx.admin.conf` handles SPA fallback routing).
- **Backend API (`backend/src/Travelinkedd.API`):** .NET 10 LTS ASP.NET Core Web API with EF Core 10, Serilog, Swagger, Hangfire background scheduler, and PostgreSQL 17 persistence.
- **Reverse Proxy (`infrastructure/nginx/nginx.conf`):** Routes `/api/` & `/health` to `api:8080` and `/` to `admin:80` with `20 MB` upload support and security headers.

## 2. Docker Compose Deployment (Staging / Production)
1. Navigate to `infrastructure/docker/`:
   ```bash
   cp .env.example .env
   # Populate strong secrets for POSTGRES_PASSWORD, JWT_SECRET_KEY (>=32 chars),
   # STORAGE_SIGNING_SECRET, PAYMENTS_WEBHOOK_SECRET, and SEED_ADMIN_*
   ```
2. Build and start infrastructure + application containers:
   ```bash
   docker compose up -d --build
   ```
3. Run EF Core database migrations against PostgreSQL:
   ```bash
   dotnet ef database update \
     --project ../../backend/src/Travelinkedd.Persistence \
     --startup-project ../../backend/src/Travelinkedd.API \
     --connection "Host=localhost;Port=5432;Database=travelinkedd;Username=travelinkedd_app;Password=<YOUR_DB_PASSWORD>"
   ```
   *(Alternatively, set `AUTO_MIGRATE_AND_SEED=true` for initial first-boot provisioning, then revert to `false`.)*
4. Verify health endpoints:
   - Liveness: `GET http://localhost:8080/health`
   - Readiness (PostgreSQL): `GET http://localhost:5001/health/ready`

## 3. Rollback Procedure
1. Stop incoming traffic or switch reverse proxy upstream to the previous container tag.
2. Restore database snapshot if schema rollback is required (`scripts/restore-postgres.sh`).
3. Roll back EF Core migration target (`dotnet ef database update <PreviousMigrationName>`).
4. Re-verify `/health` and `/health/ready` before re-enabling traffic.
