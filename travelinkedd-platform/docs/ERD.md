# Entity Relationship Diagram (ERD) — Travelinkedd Platform

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : mapped
    USERS ||--o{ REFRESH_TOKENS : owns

    DESTINATIONS ||--o{ EXPEDITIONS : hosts
    EXPEDITION_CATEGORIES ||--o{ EXPEDITIONS : classifies
    EXPEDITIONS ||--o{ ITINERARY_DAYS : defines
    EXPEDITIONS ||--o{ DEPARTURE_SCHEDULES : schedules
    EXPEDITIONS ||--o{ PRICING_RULES : prices

    CUSTOMERS ||--o{ ENQUIRIES : submits
    USERS ||--o{ ENQUIRIES : assigned_to
    ENQUIRIES ||--o{ ENQUIRY_ACTIVITIES : logs

    CUSTOMERS ||--o{ BOOKINGS : places
    EXPEDITIONS ||--o{ BOOKINGS : booked_for
    DEPARTURE_SCHEDULES ||--o{ BOOKINGS : reserves
    DEPARTURE_SCHEDULES ||--o{ SEAT_RESERVATIONS : locks
    BOOKINGS ||--o{ SEAT_RESERVATIONS : holds
    BOOKINGS ||--o{ BOOKING_PARTICIPANTS : includes
    BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : tracks
    BOOKINGS ||--o{ BOOKING_DOCUMENTS : requires

    COUPONS ||--o{ COUPON_USAGES : redeemed_in
    BOOKINGS ||--o{ COUPON_USAGES : applies
    BOOKINGS ||--o{ PAYMENTS : receives
    BOOKINGS ||--o{ INVOICES : generates
    BOOKINGS ||--o{ CANCELLATION_REQUESTS : requests
    BOOKINGS ||--o{ REFUND_REQUESTS : refunds
    PAYMENTS ||--o{ REFUND_REQUESTS : settles

    DEPARTURE_SCHEDULES ||--o{ EXPEDITION_ASSIGNMENTS : staffs
    EMPLOYEES ||--o{ EXPEDITION_ASSIGNMENTS : leads
    DEPARTURE_SCHEDULES ||--o{ OPERATIONAL_CHECKLISTS : verifies
    MEDIA_FOLDERS ||--o{ MEDIA_FILES : organizes
```
