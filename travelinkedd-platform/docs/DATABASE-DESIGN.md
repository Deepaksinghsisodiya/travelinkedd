# Database Design — Travelinkedd Platform (PostgreSQL 17)

## 1. Global Conventions
- **Primary Keys:** `uuid` (`Guid.NewGuid()` / `gen_random_uuid()`).
- **Timestamps:** All timestamps stored in UTC (`timestamptz`): `created_at`, `updated_at`, `deleted_at` (for soft-deleted records).
- **Concurrency:** Optimistic concurrency via PostgreSQL `xmin` (`IsRowVersion()`) on critical entities (`DepartureSchedule`, `Booking`, `SeatReservation`, `Payment`, `Coupon`).
- **Monetary Amounts:** Always `numeric(18,2)` (`decimal(18,2)`) paired with 3-letter ISO 4217 `currency` (`varchar(3)`).
- **Naming:** Snake-case table and column names via EF Core configuration (`users`, `departure_schedules`, `booking_status_history`).

---

## 2. Core Entity Groups & Normalized Relationships

### A. Identity & RBAC
- `users`: `id`, `full_name`, `email` (unique), `phone`, `password_hash`, `is_active`, `must_change_password`, `failed_login_count`, `lockout_until_utc`, `last_login_at_utc`.
- `roles`: `id`, `name` (unique), `description`, `is_system_role`.
- `permissions`: `id`, `code` (unique, e.g., `bookings.cancel`), `module`, `description`.
- `user_roles` (`user_id`, `role_id` composite PK).
- `role_permissions` (`role_id`, `permission_id` composite PK).
- `refresh_tokens`: `id`, `user_id` FK, `token_hash`, `expires_at_utc`, `revoked_at_utc`, `replaced_by_token_id`, `created_by_ip`, `user_agent`.
- `user_sessions` & `login_history`: Session tracking and failed/successful login audit.

### B. Travel Catalog & Schedules
- `destinations`: `id`, `name`, `slug` (unique), `country`, `region`, `short_description`, `full_description`, `featured_image_id` FK, `highlights_json`, `best_season`, `difficulty`, `elevation`, `duration`, `climate_info`, `seo_title`, `seo_description`, `status`, `is_featured`.
- `expedition_categories`: `id`, `name`, `slug` (unique), `description`, `featured_image_id` FK, `display_order`, `is_active`, `seo_title`, `seo_description`.
- `expeditions`: `id`, `name`, `slug` (unique), `category_id` FK, `destination_id` FK, `short_description`, `detailed_description`, `hero_image_id` FK, `video_url`, `duration_days`, `duration_nights`, `distance_km`, `difficulty`, `starting_location`, `ending_location`, `best_season`, `min_participants`, `max_participants`, `base_price` (`decimal(18,2)` nullable when `OnRequest`), `currency`, `is_price_on_request`, `accommodation_info`, `transportation_info`, `inclusions_json`, `exclusions_json`, `important_info`, `preparation_guide`, `required_docs_json`, `faqs_json`, `seo_title`, `seo_description`, `status`, `version_number`.
- `expedition_images`: `id`, `expedition_id` FK, `media_file_id` FK, `alt_text`, `display_order`.
- `itinerary_days`: `id`, `expedition_id` FK, `day_number`, `title`, `description`, `starting_point`, `ending_point`, `distance_km`, `travel_duration`, `elevation`, `accommodation`, `meals`, `activities_json`, `important_notes`.
- `departure_schedules`: `id`, `expedition_id` FK, `departure_name`, `start_date`, `end_date`, `booking_deadline_utc`, `max_capacity`, `min_participants`, `confirmed_seats`, `reserved_seats`, `waitlist_count`, `base_price_override` (`decimal(18,2)` nullable), `currency`, `status`, `operational_notes`.
- `departure_capacity_history`: Immutable audit of seat deltas (`delta`, `reason`, `booking_id`, `created_at_utc`).

### C. CRM, Customers, Bookings & Capacity
- `customers`: `id`, `full_name`, `email` (unique normalized lowercase), `phone`, `country`, `address`, `preferred_language`, `preferred_currency`, `source`, `notes`, `emergency_contact_name`, `emergency_contact_phone`, `tags_json`, `consent_recorded_at_utc`.
- `enquiries`: `id`, `enquiry_code` (unique), `customer_id` FK (nullable until matched/created), `full_name`, `email`, `phone`, `country`, `expedition_id` FK nullable, `destination_id` FK nullable, `expected_travel_date`, `estimated_budget`, `currency`, `stage`, `source`, `assigned_user_id` FK nullable, `next_follow_up_utc`, `lost_reason`, `converted_booking_id` FK nullable.
- `enquiry_activities`: Follow-up calls, WhatsApp/email notes (`enquiry_id`, `user_id`, `activity_type`, `summary`, `occurred_at_utc`).
- `bookings`: `id`, `booking_reference` (unique e.g. `TLK-2027-0001`), `customer_id` FK, `expedition_id` FK, `departure_id` FK, `status`, `currency`, `unit_price_snapshot`, `subtotal_amount`, `discount_amount`, `tax_amount`, `total_amount`, `paid_amount`, `refunded_amount`, `coupon_id` FK nullable, `coupon_code_snapshot`, `room_preference`, `vehicle_preference`, `special_requirements`, `internal_remarks`, `created_by_user_id` FK nullable.
- `booking_participants`: `id`, `booking_id` FK, `full_name`, `email`, `phone`, `age_group`, `nationality`, `passport_number_masked`, `emergency_contact_name`, `emergency_contact_phone`, `dietary_medical_notes`.
- `seat_reservations`: `id`, `departure_id` FK, `booking_id` FK, `seats_count`, `status` (`Active`, `Confirmed`, `Expired`, `Released`), `expires_at_utc`.
- `booking_status_history`: `id`, `booking_id` FK, `from_status`, `to_status`, `changed_by_user_id` FK, `reason`, `changed_at_utc`.
- `booking_documents`: `id`, `booking_id` FK, `participant_id` FK nullable, `document_type`, `media_file_id` FK (private bucket), `expiry_date`, `verification_status`, `verified_by_user_id` FK nullable, `admin_remarks`.

### D. Pricing, Coupons, Payments & Refunds
- `pricing_rules`: `id`, `expedition_id` FK, `departure_id` FK nullable, `rule_type`, `amount`, `currency`, `effective_from_utc`, `effective_to_utc`, `min_group_size`, `conditions_json`, `is_active`.
- `coupons`: `id`, `code` (unique uppercase), `discount_type`, `discount_value`, `currency`, `min_booking_amount`, `max_discount_amount`, `total_usage_limit`, `per_customer_limit`, `used_count`, `expedition_id` FK nullable, `departure_id` FK nullable, `expires_at_utc`, `is_active`.
- `coupon_usages`: `id`, `coupon_id` FK, `booking_id` FK, `customer_id` FK, `discount_applied`, `used_at_utc`.
- `payments`: `id`, `booking_id` FK, `payment_method`, `provider`, `amount`, `currency`, `status`, `gateway_order_id`, `gateway_payment_id` (unique nullable), `idempotency_key` (unique), `transaction_fee`, `recorded_by_user_id` FK nullable, `paid_at_utc`.
- `payment_attempts` & `webhook_events`: Raw provider event log with `provider_event_id` unique index for duplicate webhook protection.
- `cancellation_requests` & `refund_requests`: `id`, `booking_id` FK, `payment_id` FK nullable, `requested_by_user_id` FK, `approved_by_user_id` FK nullable, `cancellation_charge`, `refund_amount`, `currency`, `status`, `gateway_refund_id`, `reason`, `reconciled_at_utc`.
- `invoices` & `invoice_items`: Sequential invoice numbering, tax breakdown, PDF storage key.

### E. Operations, CMS, Media & System
- `employees`, `expedition_assignments`, `vehicles`, `suppliers`, `operational_checklists`, `operational_notes`.
- `media_folders`, `media_files` (stores S3/R2 object key, MIME type, byte size, width/height, `is_private`, alt text, caption, SHA-256 hash for duplicate check), `media_usage_references`.
- `cms_pages`, `cms_sections`, `cms_blogs`, `cms_testimonials`, `cms_faqs`, `cms_navigation_items`, `cms_redirects`, `cms_content_versions`.
- `notification_templates`, `notifications`, `audit_logs`, `system_settings`.

---

## 3. Critical Constraints & Indexes
- Unique indexes: `users.email`, `customers.email`, `destinations.slug`, `expeditions.slug`, `bookings.booking_reference`, `coupons.code`, `payments.idempotency_key`, `webhook_events(provider, provider_event_id)`.
- Composite indexes: `departure_schedules(expedition_id, start_date, status)`, `bookings(status, created_at_utc)`, `audit_logs(module, entity_id, created_at_utc)`, `seat_reservations(status, expires_at_utc)` for Hangfire sweep job.
- Database check constraint on `departure_schedules`: `confirmed_seats + reserved_seats <= max_capacity` (enforced inside `Serializable` / row-locked EF Core transaction).
