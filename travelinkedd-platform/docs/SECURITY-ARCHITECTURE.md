# Security Architecture — Travelinkedd Platform

## 1. Authentication & Token Model
- **Password Hashing:** `PasswordHasher<User>` (PBKDF2-HMAC-SHA256 / Argon2id compatible). Minimum policy enforced via FluentValidation & configurable `SecuritySettings`.
- **Short-Lived Access Token:** JWT Bearer signed with HMAC-SHA256 (min 256-bit secret from environment/KeyVault), `15-minute` lifetime, kept strictly in Redux memory (never `localStorage`).
- **Refresh Token Rotation:** Cryptographically random 64-byte token, SHA-256 hashed in PostgreSQL `refresh_tokens`, transmitted via `HttpOnly`, `Secure`, `SameSite=Lax` cookie scoped to `/api/v1/auth`.
- **Reuse Detection:** If a revoked refresh token is presented again, the entire token family for that session is revoked immediately and logged to `AuditLogs`.
- **Account Lockout:** Configurable threshold (default 5 failed attempts -> 15-minute lockout) tracked in `failed_login_count` & `lockout_until_utc`.

## 2. Authorization & Defense in Depth
- **Backend Policy Enforcement:** Every protected endpoint uses `[Authorize(Policy = "Permission:<code >")]` resolved dynamically from JWT claims / cached role permissions.
- **Last Super Admin Guard:** Domain check forbids deactivating or removing the `Super Admin` role from the last active Super Admin account.
- **CORS & Security Headers:** Strict origin allowlist (`AdminOrigin`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, HSTS in production.
- **Rate Limiting:** .NET 10 built-in `RateLimiter` (`FixedWindow` / `SlidingWindow`) tightened on `/api/v1/auth/login`, `/forgot-password`, and public enquiry/webhook routes.
- **Private Document Vault:** Passports, visas, licences, and waivers are stored in a private bucket (`is_private = true`), never served on public URLs, and only accessible via short-lived (`5-minute`) signed URLs after RBAC authorization and `AuditLog` recording.
