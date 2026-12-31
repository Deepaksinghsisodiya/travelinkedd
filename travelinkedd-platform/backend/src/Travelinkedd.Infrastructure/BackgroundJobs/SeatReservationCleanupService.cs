using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Infrastructure.BackgroundJobs;

public sealed class SeatReservationCleanupService(
    IApplicationDbContext db,
    IDateTimeProvider clock) : ISeatReservationCleanupService
{
    public async Task<int> ExpireOverdueReservationsAsync(CancellationToken ct = default)
    {
        var now = clock.UtcNow;
        int released = 0;

        await db.ExecuteInTransactionAsync(async token =>
        {
            var overdue = await db.SeatReservations
                .Include(r => r.Departure)
                .Include(r => r.Booking)
                .Where(r => r.Status == SeatReservationStatus.Active && r.ExpiresAtUtc <= now)
                .ToListAsync(token);

            foreach (var res in overdue)
            {
                res.Status = SeatReservationStatus.Expired;
                res.Departure.ReservedSeats = Math.Max(0, res.Departure.ReservedSeats - res.SeatsCount);
                res.Departure.ConcurrencyStamp = Guid.NewGuid();
                if (res.Departure.Status == DepartureStatus.SoldOut && res.Departure.AvailableSeats > 0)
                    res.Departure.Status = DepartureStatus.Scheduled;

                db.DepartureCapacityHistories.Add(new DepartureCapacityHistory
                {
                    DepartureId = res.DepartureId,
                    DeltaReserved = -res.SeatsCount,
                    Reason = $"Expired unpaid seat hold for {res.Booking.BookingReference}",
                    BookingId = res.BookingId
                });

                if (res.Booking.Status == BookingStatus.AwaitingPayment && res.Booking.PaidAmount == 0m)
                {
                    res.Booking.Status = BookingStatus.Failed;
                    db.BookingStatusHistories.Add(new BookingStatusHistory
                    {
                        BookingId = res.BookingId,
                        FromStatus = BookingStatus.AwaitingPayment,
                        ToStatus = BookingStatus.Failed,
                        Reason = "Seat reservation expired without payment",
                        ChangedAtUtc = now
                    });
                }

                released += res.SeatsCount;
            }

            if (overdue.Count > 0)
            {
                await db.SaveChangesAsync(token);
            }
        }, ct);

        return released;
    }
}
