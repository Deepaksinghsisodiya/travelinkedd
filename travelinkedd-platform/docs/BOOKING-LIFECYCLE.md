# Booking Lifecycle & Concurrency Model

## 1. Booking Status State Machine (16 Statuses)
1. `Draft` -> `Pending`, `Cancelled`
2. `Pending` -> `AwaitingPayment`, `Confirmed`, `Cancelled`, `Failed`
3. `AwaitingPayment` -> `PartiallyPaid`, `Confirmed`, `Failed`, `Cancelled`
4. `PartiallyPaid` -> `Confirmed`, `DocumentsPending`, `CancellationRequested`, `Cancelled`
5. `Confirmed` -> `DocumentsPending`, `ReadyForExpedition`, `InProgress`, `CancellationRequested`, `Cancelled`, `NoShow`
6. `DocumentsPending` -> `ReadyForExpedition`, `CancellationRequested`, `Cancelled`
7. `ReadyForExpedition` -> `InProgress`, `CancellationRequested`, `Cancelled`, `NoShow`
8. `InProgress` -> `Completed`, `CancellationRequested`
9. `CancellationRequested` -> `Cancelled`, `RefundPending`, `Confirmed` (if request withdrawn)
10. `Cancelled` -> `RefundPending`, `Refunded`
11. `RefundPending` -> `PartiallyRefunded`, `Refunded`
12. Terminal States: `Completed`, `Refunded`, `Failed`, `NoShow`

## 2. Concurrency-Safe Seat Reservation Flow
1. Request enters `CreateBooking` inside an explicit PostgreSQL transaction (`IsolationLevel.Serializable` or `SELECT ... FOR UPDATE` on `departure_schedules`).
2. Backend checks: `confirmed_seats + reserved_seats + requested_seats <= max_capacity`.
3. If insufficient seats -> returns `409 Conflict` (`Insufficient departure capacity`).
4. If available -> increments `reserved_seats`, inserts `SeatReservation` (`expires_at_utc = now + ReservationExpiryMinutes`), logs `DepartureCapacityHistory`, and snapshots pricing on `Booking`.
5. When deposit/payment clears -> `SeatReservation` transitions to `Confirmed`, `reserved_seats -= seats`, `confirmed_seats += seats`.
6. Hangfire recurring job runs every 2 minutes to expire overdue `Active` `SeatReservation` rows, decrement `reserved_seats`, and mark unpaid bookings `Failed`/`Cancelled` cleanly.
