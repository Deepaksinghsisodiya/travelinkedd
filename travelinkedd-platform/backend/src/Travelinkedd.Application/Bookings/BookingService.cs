using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Finance;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Finance;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;
using Travelinkedd.Domain.Rules;

namespace Travelinkedd.Application.Bookings;

public interface IBookingService
{
    Task<(IReadOnlyCollection<BookingDto> Items, PaginationMeta Meta)> GetBookingsAsync(int page, int pageSize, BookingStatus? status, string? search, CancellationToken ct);
    Task<BookingDto> GetBookingAsync(Guid id, CancellationToken ct);
    Task<BookingDto> CreateBookingAsync(CreateBookingRequest req, CancellationToken ct);
    Task<BookingDto> TransitionStatusAsync(Guid id, TransitionBookingStatusRequest req, CancellationToken ct);
    Task<BookingDto> AddParticipantAsync(Guid bookingId, UpsertParticipantRequest req, CancellationToken ct);
    Task<IReadOnlyCollection<BookingStatusHistoryDto>> GetTimelineAsync(Guid bookingId, CancellationToken ct);
}

public sealed class BookingService(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit,
    IPricingAndCouponService pricing) : IBookingService
{
    public async Task<(IReadOnlyCollection<BookingDto> Items, PaginationMeta Meta)> GetBookingsAsync(
        int page, int pageSize, BookingStatus? status, string? search, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.Bookings.AsNoTracking()
            .Include(b => b.Customer)
            .Include(b => b.Expedition)
            .Include(b => b.Departure)
            .Include(b => b.Participants)
            .AsQueryable();

        if (status.HasValue) query = query.Where(b => b.Status == status.Value);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            query = query.Where(b =>
                b.BookingReference.ToLower().Contains(q) ||
                b.Customer.FullName.ToLower().Contains(q) ||
                b.Customer.Email.Contains(q));
        }

        var total = await query.CountAsync(ct);
        var entities = await query.OrderByDescending(b => b.CreatedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);

        return (entities.Select(MapBooking).ToList(), new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<BookingDto> GetBookingAsync(Guid id, CancellationToken ct)
    {
        var booking = await db.Bookings.AsNoTracking()
            .Include(b => b.Customer)
            .Include(b => b.Expedition)
            .Include(b => b.Departure)
            .Include(b => b.Participants)
            .FirstOrDefaultAsync(b => b.Id == id, ct)
            ?? throw new NotFoundException(nameof(Booking), id);
        return MapBooking(booking);
    }

    public async Task<BookingDto> CreateBookingAsync(CreateBookingRequest req, CancellationToken ct)
    {
        Guid createdBookingId = Guid.Empty;

        await db.ExecuteInTransactionAsync(async token =>
        {
            var dep = await db.DepartureSchedules
                .Include(d => d.Expedition)
                .FirstOrDefaultAsync(d => d.Id == req.DepartureId, token)
                ?? throw new NotFoundException(nameof(DepartureSchedule), req.DepartureId);

            if (dep.Status is DepartureStatus.Cancelled or DepartureStatus.Completed)
                throw new DomainException("Cannot create booking for a cancelled or completed departure.");

            if (dep.ConfirmedSeats + dep.ReservedSeats + req.ParticipantCount > dep.MaxCapacity)
                throw new ConflictException($"Insufficient departure capacity. Requested {req.ParticipantCount}, available {dep.AvailableSeats}.");

            Customer? customer = req.CustomerId.HasValue
                ? await db.Customers.FirstOrDefaultAsync(c => c.Id == req.CustomerId.Value, token)
                : null;

            var normalizedEmail = req.Email.Trim().ToLowerInvariant();
            customer ??= await db.Customers.FirstOrDefaultAsync(c => c.Email == normalizedEmail, token);
            if (customer is null)
            {
                customer = new Customer
                {
                    FullName = req.FullName.Trim(),
                    Email = normalizedEmail,
                    Phone = req.Phone?.Trim(),
                    Country = req.Country?.Trim(),
                    PreferredCurrency = dep.Currency,
                    Source = "Booking"
                };
                db.Customers.Add(customer);
                await db.SaveChangesAsync(token);
            }

            var quote = await pricing.CalculateQuoteAsync(
                new QuoteCalculationRequest(dep.ExpeditionId, dep.Id, req.ParticipantCount, req.CouponCode, customer.Id, req.CustomUnitPrice),
                token);

            var reference = $"TLK-{clock.UtcNow:yyyy}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
            var booking = new Booking
            {
                BookingReference = reference,
                CustomerId = customer.Id,
                ExpeditionId = dep.ExpeditionId,
                DepartureId = dep.Id,
                Status = BookingStatus.AwaitingPayment,
                Currency = quote.Currency,
                ParticipantCount = req.ParticipantCount,
                UnitPriceSnapshot = quote.UnitPrice,
                SubtotalAmount = quote.SubtotalAmount,
                DiscountAmount = quote.DiscountAmount,
                TaxAmount = quote.TaxAmount,
                TotalAmount = quote.TotalAmount,
                CouponId = quote.AppliedCouponId,
                CouponCodeSnapshot = quote.AppliedCouponCode,
                RoomPreference = req.RoomPreference?.Trim(),
                VehiclePreference = req.VehiclePreference?.Trim(),
                SpecialRequirements = req.SpecialRequirements?.Trim(),
                InternalRemarks = req.InternalRemarks?.Trim(),
                CreatedByUserId = currentUser.UserId
            };

            dep.ReservedSeats += req.ParticipantCount;
            dep.ConcurrencyStamp = Guid.NewGuid();
            if (dep.AvailableSeats == 0) dep.Status = DepartureStatus.SoldOut;

            db.Bookings.Add(booking);
            db.SeatReservations.Add(new SeatReservation
            {
                DepartureId = dep.Id,
                Booking = booking,
                SeatsCount = req.ParticipantCount,
                Status = SeatReservationStatus.Active,
                ExpiresAtUtc = clock.UtcNow.AddMinutes(30)
            });
            db.DepartureCapacityHistories.Add(new DepartureCapacityHistory
            {
                DepartureId = dep.Id,
                DeltaReserved = req.ParticipantCount,
                Reason = $"Booking reservation {reference}",
                BookingId = booking.Id
            });
            db.BookingStatusHistories.Add(new BookingStatusHistory
            {
                Booking = booking,
                FromStatus = BookingStatus.Draft,
                ToStatus = BookingStatus.AwaitingPayment,
                ChangedByUserId = currentUser.UserId,
                Reason = "Booking created with 30-minute seat hold",
                ChangedAtUtc = clock.UtcNow
            });

            if (req.Participants is not null)
            {
                foreach (var p in req.Participants)
                {
                    booking.Participants.Add(new BookingParticipant
                    {
                        FullName = p.FullName.Trim(),
                        Email = p.Email?.Trim().ToLowerInvariant(),
                        Phone = p.Phone?.Trim(),
                        AgeGroup = p.AgeGroup?.Trim(),
                        Nationality = p.Nationality?.Trim(),
                        PassportNumberMasked = p.PassportNumberMasked?.Trim(),
                        EmergencyContactName = p.EmergencyContactName?.Trim(),
                        EmergencyContactPhone = p.EmergencyContactPhone?.Trim(),
                        DietaryMedicalNotes = p.DietaryMedicalNotes?.Trim()
                    });
                }
            }

            if (quote.AppliedCouponId.HasValue)
            {
                var coupon = await db.Coupons.FirstAsync(c => c.Id == quote.AppliedCouponId.Value, token);
                coupon.UsedCount++;
                coupon.ConcurrencyStamp = Guid.NewGuid();
                db.CouponUsages.Add(new CouponUsage
                {
                    CouponId = coupon.Id,
                    BookingId = booking.Id,
                    CustomerId = customer.Id,
                    DiscountApplied = quote.DiscountAmount,
                    UsedAtUtc = clock.UtcNow
                });
            }

            await db.SaveChangesAsync(token);
            createdBookingId = booking.Id;
        }, ct);

        await audit.LogAsync("BookingCreated", "Bookings", nameof(Booking), createdBookingId.ToString(), cancellationToken: ct);
        return await GetBookingAsync(createdBookingId, ct);
    }

    public async Task<BookingDto> TransitionStatusAsync(Guid id, TransitionBookingStatusRequest req, CancellationToken ct)
    {
        await db.ExecuteInTransactionAsync(async token =>
        {
            var booking = await db.Bookings
                .Include(b => b.Departure)
                .Include(b => b.SeatReservations)
                .FirstOrDefaultAsync(b => b.Id == id, token)
                ?? throw new NotFoundException(nameof(Booking), id);

            if (!BookingStateMachine.CanTransition(booking.Status, req.TargetStatus))
            {
                throw new DomainException($"Invalid booking status transition from {booking.Status} to {req.TargetStatus}.");
            }

            var prev = booking.Status;
            booking.Status = req.TargetStatus;
            booking.ConcurrencyStamp = Guid.NewGuid();

            db.BookingStatusHistories.Add(new BookingStatusHistory
            {
                BookingId = booking.Id,
                FromStatus = prev,
                ToStatus = req.TargetStatus,
                ChangedByUserId = currentUser.UserId,
                Reason = req.Reason?.Trim() ?? "Manual status update",
                ChangedAtUtc = clock.UtcNow
            });

            if (BookingStateMachine.ReleasesSeats(req.TargetStatus))
            {
                foreach (var res in booking.SeatReservations.Where(r => r.Status is SeatReservationStatus.Active or SeatReservationStatus.Confirmed))
                {
                    if (res.Status == SeatReservationStatus.Active)
                    {
                        booking.Departure.ReservedSeats = Math.Max(0, booking.Departure.ReservedSeats - res.SeatsCount);
                        db.DepartureCapacityHistories.Add(new DepartureCapacityHistory
                        {
                            DepartureId = booking.DepartureId,
                            DeltaReserved = -res.SeatsCount,
                            Reason = $"Released reserved seats ({req.TargetStatus}) for {booking.BookingReference}",
                            BookingId = booking.Id
                        });
                    }
                    else
                    {
                        booking.Departure.ConfirmedSeats = Math.Max(0, booking.Departure.ConfirmedSeats - res.SeatsCount);
                        db.DepartureCapacityHistories.Add(new DepartureCapacityHistory
                        {
                            DepartureId = booking.DepartureId,
                            DeltaConfirmed = -res.SeatsCount,
                            Reason = $"Released confirmed seats ({req.TargetStatus}) for {booking.BookingReference}",
                            BookingId = booking.Id
                        });
                    }
                    res.Status = SeatReservationStatus.Released;
                    booking.Departure.ConcurrencyStamp = Guid.NewGuid();
                }

                if (booking.Departure.Status == DepartureStatus.SoldOut && booking.Departure.AvailableSeats > 0)
                {
                    booking.Departure.Status = DepartureStatus.Scheduled;
                }
            }

            await db.SaveChangesAsync(token);
        }, ct);

        await audit.LogAsync("BookingStatusChanged", "Bookings", nameof(Booking), id.ToString(), after: new { req.TargetStatus, req.Reason }, cancellationToken: ct);
        return await GetBookingAsync(id, ct);
    }

    public async Task<BookingDto> AddParticipantAsync(Guid bookingId, UpsertParticipantRequest req, CancellationToken ct)
    {
        if (!await db.Bookings.AnyAsync(b => b.Id == bookingId, ct))
            throw new NotFoundException(nameof(Booking), bookingId);

        db.BookingParticipants.Add(new BookingParticipant
        {
            BookingId = bookingId,
            FullName = req.FullName.Trim(),
            Email = req.Email?.Trim().ToLowerInvariant(),
            Phone = req.Phone?.Trim(),
            AgeGroup = req.AgeGroup?.Trim(),
            Nationality = req.Nationality?.Trim(),
            PassportNumberMasked = req.PassportNumberMasked?.Trim(),
            EmergencyContactName = req.EmergencyContactName?.Trim(),
            EmergencyContactPhone = req.EmergencyContactPhone?.Trim(),
            DietaryMedicalNotes = req.DietaryMedicalNotes?.Trim()
        });
        await db.SaveChangesAsync(ct);
        return await GetBookingAsync(bookingId, ct);
    }

    public async Task<IReadOnlyCollection<BookingStatusHistoryDto>> GetTimelineAsync(Guid bookingId, CancellationToken ct)
    {
        if (!await db.Bookings.AnyAsync(b => b.Id == bookingId, ct))
            throw new NotFoundException(nameof(Booking), bookingId);

        return await db.BookingStatusHistories.AsNoTracking()
            .Where(h => h.BookingId == bookingId)
            .OrderByDescending(h => h.ChangedAtUtc)
            .Select(h => new BookingStatusHistoryDto(h.Id, h.FromStatus, h.ToStatus, h.ChangedByUserId, h.Reason, h.ChangedAtUtc))
            .ToListAsync(ct);
    }

    private static BookingDto MapBooking(Booking b) => new(
        b.Id, b.BookingReference, b.CustomerId, b.Customer?.FullName ?? "—", b.Customer?.Email ?? "—",
        b.ExpeditionId, b.Expedition?.Name ?? "Removed Expedition", b.DepartureId, b.Departure?.DepartureName ?? "Removed Departure",
        b.Status, b.Currency, b.ParticipantCount, b.UnitPriceSnapshot,
        b.SubtotalAmount, b.DiscountAmount, b.TaxAmount, b.TotalAmount,
        b.PaidAmount, b.RefundedAmount, Math.Max(0m, b.TotalAmount - b.PaidAmount),
        b.CouponCodeSnapshot, b.RoomPreference, b.VehiclePreference,
        b.SpecialRequirements, b.InternalRemarks, b.CreatedAtUtc,
        b.Participants.Select(p => new BookingParticipantDto(
            p.Id, p.FullName, p.Email, p.Phone, p.AgeGroup, p.Nationality,
            p.PassportNumberMasked, p.EmergencyContactName, p.EmergencyContactPhone, p.DietaryMedicalNotes)).ToList());
}
