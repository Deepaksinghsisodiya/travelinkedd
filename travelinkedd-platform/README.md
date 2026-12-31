# Travelinkedd Platform

Centralized Travel Management System for **Travelinkedd Expeditions** (`Travelinkedd Odysseys LLP`), built as a Modular Monolith:

- `apps/admin` — React 19 + TypeScript + Vite + Tailwind CSS v3 + Redux Toolkit + RTK Query + Formik + Yup Admin Panel (Package Manager: Yarn)
- `backend/` — .NET 10 LTS ASP.NET Core Web API + EF Core 10 + PostgreSQL + Hangfire + Serilog + FluentValidation + Mapster
- `infrastructure/` — Docker, Docker Compose, Nginx, deployment, and monitoring configurations
- `docs/` — Architecture, research, database design, API contracts, security, testing, and implementation status

> **Note:** Current phase scope covers ONLY the React Admin Panel, .NET Backend API, PostgreSQL Database, supporting infrastructure, documentation, and testing. Public Next.js / React Native apps will consume `/api/v1` in a subsequent phase.
