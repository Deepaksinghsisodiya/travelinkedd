# Travelinkedd — Adventure Travel Platform & Website

Complete monorepo for **Travelinkedd Expeditions** (`https://travelinkedd.com/`):

- **`travelinkedd-next/`** — Public adventure travel storefront built with **Next.js 16 (App Router, Turbopack, Cache Components)**, TypeScript, Tailwind CSS v4, Yarn, Framer Motion, Lenis, React Hook Form, and Zod. Wired live to `/api/v1/public/*` and on-demand `/api/revalidate`.
- **`travelinkedd-platform/apps/admin/`** — Centralized Operations & Website Studio Admin Panel built with **React 19**, Vite, TypeScript, Tailwind CSS v3, Redux Toolkit + RTK Query, Formik + Yup, TanStack Table, Recharts, FullCalendar, TipTap, and React Dropzone.
- **`travelinkedd-platform/backend/`** — Modular Monolith API built with **.NET 10**, ASP.NET Core Web API, Entity Framework Core 10, PostgreSQL / In-Memory Dev Preview, FluentValidation, RBAC permissions, Hangfire background jobs, and xUnit unit/integration tests.
- **`travelinkedd-platform/infrastructure/`** — Docker Compose, Nginx reverse proxy, and deployment scripts.

---

## Quick Start (Local Development)

### 1. Backend API (`.NET 10`, port `5000`)
```powershell
cd travelinkedd-platform/backend
dotnet run --project src/Travelinkedd.API -c Release
```
Swagger UI is enabled in Development at `http://localhost:5000/swagger`.

### 2. Admin Panel (`React + Vite`, port `5173`)
```powershell
cd travelinkedd-platform/apps/admin
yarn install
yarn dev
```

### 3. Public Website (`Next.js 16`, port `3000`)
```powershell
cd travelinkedd-next
yarn install
yarn dev
```

---

## Verification Commands
```powershell
# Backend (.NET 10)
cd travelinkedd-platform/backend
dotnet build Travelinkedd.slnx -c Release
dotnet test Travelinkedd.slnx -c Release --no-build -m:1

# Admin Panel
cd travelinkedd-platform/apps/admin
yarn lint
yarn tsc --noEmit
yarn test
yarn build

# Public Website
cd travelinkedd-next
yarn test
yarn lint
yarn tsc --noEmit
yarn build
```
