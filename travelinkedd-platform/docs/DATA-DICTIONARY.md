# Data Dictionary — Core Tables

| Table | Column | Type | Nullable | Description |
|---|---|---|---|---|
| `users` | `id` | `uuid` | No | Primary key |
| `users` | `email` | `varchar(256)` | No | Unique lowercase staff login email |
| `users` | `must_change_password` | `boolean` | No | Forces password reset on first login |
| `users` | `failed_login_count` | `int` | No | Tracks consecutive failed login attempts |
| `users` | `lockout_until_utc` | `timestamptz` | Yes | Lockout expiration timestamp |
| `expeditions` | `id` | `uuid` | No | Primary key |
| `expeditions` | `slug` | `varchar(180)` | No | Unique URL identifier |
| `expeditions` | `base_price` | `numeric(18,2)` | Yes | Base price; null when `is_price_on_request = true` |
| `expeditions` | `currency` | `varchar(3)` | No | ISO 4217 currency code (`INR`, `USD`, etc.) |
| `departure_schedules` | `max_capacity` | `int` | No | Maximum allowed seats |
| `departure_schedules` | `confirmed_seats` | `int` | No | Confirmed paid/committed seats |
| `departure_schedules` | `reserved_seats` | `int` | No | Temporary locked seats awaiting payment |
| `bookings` | `booking_reference` | `varchar(32)` | No | Human-readable unique reference (`TLK-YYYY-NNNN`) |
| `bookings` | `status` | `varchar(40)` | No | State-machine status enum |
| `bookings` | `unit_price_snapshot` | `numeric(18,2)` | No | Frozen price at booking creation |
| `bookings` | `total_amount` | `numeric(18,2)` | No | Final payable total (`subtotal - discount + tax`) |
| `bookings` | `paid_amount` | `numeric(18,2)` | No | Verified collected revenue |
| `payments` | `idempotency_key` | `varchar(128)` | No | Prevents duplicate payment records |
| `payments` | `gateway_payment_id` | `varchar(128)` | Yes | Unique gateway transaction reference |
| `media_files` | `storage_key` | `varchar(512)` | No | Object key in Cloudflare R2 / Amazon S3 |
| `media_files` | `is_private` | `boolean` | No | True for passport/visa/ID documents (signed URLs only) |
| `audit_logs` | `correlation_id` | `varchar(64)` | No | Request trace identifier across HTTP/Hangfire |
