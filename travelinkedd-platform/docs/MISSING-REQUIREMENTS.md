# Missing Requirements & Pending Business Confirmations

**Date:** 2026-12-30  
All items below represent information either absent from `https://travelinkedd.com/`, conflicting across pages, or requiring business confirmation before production go-live. No values have been fabricated.

---

## 1. Pricing, Dates & Capacity (Pending Business Confirmation)
- **Expedition Base Prices & Currencies:** Live site displays `"ON REQUEST"` or `"Enquire Now"` without published base prices for all 12 expeditions (`Tibet`, `Ladakh`, `Spiti`, `Upper Mustang`, `Bhutan`, `Manang`, `Everest Base Camp`, `Mongolia`, `Kyrgyzstan`, `Zanskar`, `Sikkim`, `North Thailand`).
- **Single Supplement / Child Pricing / Group Tier Rules:** Not published on live site (`Pending Business Confirmation`).
- **Exact Departure Capacity:** Only Kyrgyzstan specifies `6 seats`; all other tours require configured `MaxCapacity` and `MinParticipants` (`Pending Business Confirmation`).
- **Inbound Packages (`Kerala`, `Rajasthan`, `Kashmir`, `Himachal`, `Ranthambore`, `IMOK Pajero`):** Dedicated pages 404 or lack structured itineraries on the live site (`Pending Business Confirmation`).

## 2. Policies & Financial Rules (Pending Business Confirmation)
- **Cancellation Slabs & Refund Percentages:** `/faq-working/` and `/terms-conditions/` reference refund rules (`30% deposit`, `100% advance`, `no cash`), while exact day-wise refund percentage slabs require business sign-off (`Pending Business Confirmation`).
- **Tax Rules (GST / TCS):** Company GST `07AAVFT4532H1ZR` is published; exact GST rate (5% tour operator vs 18% service) and international TCS rules per tour type require finance confirmation (`Pending Business Confirmation`).
- **Payment Gateway Provider:** Razorpay vs Stripe vs bank-transfer-only workflow (`Pending Business Confirmation`). Currently FAQ states bank transfer or check only.

## 3. Contact, Operations & External Integrations (Pending Business Confirmation)
- **Canonical Contact Email:** Live site uses `info@travelinkedd.com`, `contact@travelinkedd.com`, and `support@travelinkedd.com` inconsistently. Canonical sender/support address must be confirmed (`Pending Business Confirmation`).
- **Cloudflare R2 / Amazon S3 Credentials:** Required for private document storage and CMS media library (`Configurable Placeholder`).
- **SMTP / Email / WhatsApp Business API Keys:** Required for live notifications (`Configurable Placeholder`).
- **Environment Tooling Note (Local Dev Host):** `.NET 10.0.403`, `Node v24.16.0`, `Yarn 3.6.4`, and `PostgreSQL 17` are installed on the local Windows machine; `Docker` and `Redis` are not installed on the local host (Dockerfiles/Compose will be provided for staging/production, and Redis caching/Hangfire will support PostgreSQL fallback locally).
