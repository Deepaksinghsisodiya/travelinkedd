using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Finance;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;
using Travelinkedd.Domain.Rules;
using Travelinkedd.Infrastructure.BackgroundJobs;
using Travelinkedd.Infrastructure.Payments;
using Travelinkedd.Infrastructure.Security;
using Travelinkedd.Infrastructure.Services;
using Travelinkedd.Persistence;
using Travelinkedd.Persistence.Seed;

namespace Travelinkedd.UnitTests;

public sealed class BookingAndFinanceUnitTests
{
    private sealed class StubCurrentUser : ICurrentUserService
    {
        public Guid? UserId { get; set; } = Guid.NewGuid();
        public string? Email => "ops@travelinkedd.com";
        public string? IpAddress => "127.0.0.1";
        public string? UserAgent => "xUnit";
        public string? CorrelationId => "corr-p56";
        public bool IsAuthenticated => true;
        public IReadOnlyCollection<string> Permissions => [];
    }

    private sealed class StubClock : IDateTimeProvider
    {
        public DateTime UtcNow { get; set; } = new(2026, 12, 30, 12, 0, 0, DateTimeKind.Utc);
    }

    private static async Task<(AppDbContext Db, StubClock Clock, CustomerAndCrmService Crm, BookingService Bookings, PricingAndCouponService Pricing, PaymentAndRefundService Payments, SeatReservationCleanupService Cleanup)> CreateSeededAsync()
    {
        var opts = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase($"tlk-p56-{Guid.NewGuid()}")
            .Options;
        var db = new AppDbContext(opts);
        var hasher = new Pbkdf2PasswordHasher();
        var clock = new StubClock();
        var user = new StubCurrentUser();
        var audit = new AuditLogger(db, user, clock);
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Payments:WebhookSecret"] = "UNIT_TEST_HMAC_SECRET_KEY_32_CHARS"
            })
            .Build();

        await DatabaseSeeder.SeedAsync(db, hasher, config);
        var pricing = new PricingAndCouponService(db, clock, audit);
        var bookings = new BookingService(db, user, clock, audit, pricing);
        var crm = new CustomerAndCrmService(db, user, clock, audit, bookings);
        var provider = new HmacPaymentProvider(config);
        var payments = new PaymentAndRefundService(db, user, clock, audit, provider);
        var cleanup = new SeatReservationCleanupService(db, clock);
        return (db, clock, crm, bookings, pricing, payments, cleanup);
    }

    [Fact]
    public async Task CreateBooking_PreventsOverbooking_AndReleasesSeatsOnCancellation()
    {
        var (db, _, _, bookingSvc, _, _, _) = await CreateSeededAsync();
        var kyrgyzDep = await db.DepartureSchedules.FirstAsync(d => d.MaxCapacity == 6);

        var b1 = await bookingSvc.CreateBookingAsync(new CreateBookingRequest(
            null, "Rider One", "rider1@example.com", "+919999999991", "India",
            kyrgyzDep.Id, 4, null, null, null, null, null, 2500m, null), CancellationToken.None);

        Assert.Equal(BookingStatus.AwaitingPayment, b1.Status);
        Assert.Equal(10000m, b1.TotalAmount);

        await Assert.ThrowsAsync<ConflictException>(() => bookingSvc.CreateBookingAsync(new CreateBookingRequest(
            null, "Rider Two", "rider2@example.com", null, "India",
            kyrgyzDep.Id, 3, null, null, null, null, null, 2500m, null), CancellationToken.None));

        Assert.False(BookingStateMachine.CanTransition(BookingStatus.AwaitingPayment, BookingStatus.Refunded));

        var cancelled = await bookingSvc.TransitionStatusAsync(b1.Id, new TransitionBookingStatusRequest(BookingStatus.Cancelled, "Rider withdrew"), CancellationToken.None);
        Assert.Equal(BookingStatus.Cancelled, cancelled.Status);

        var reloaded = await db.DepartureSchedules.FirstAsync(d => d.Id == kyrgyzDep.Id);
        Assert.Equal(0, reloaded.ReservedSeats);
        Assert.Equal(6, reloaded.AvailableSeats);
    }

    [Fact]
    public async Task SeatReservationCleanup_ReleasesOverdueHolds_AndFailsUnpaidBooking()
    {
        var (db, clock, _, bookingSvc, _, _, cleanup) = await CreateSeededAsync();
        var kyrgyzDep = await db.DepartureSchedules.FirstAsync(d => d.MaxCapacity == 6);

        var b = await bookingSvc.CreateBookingAsync(new CreateBookingRequest(
            null, "Rider Timeout", "timeout@example.com", null, null,
            kyrgyzDep.Id, 2, null, null, null, null, null, 2500m, null), CancellationToken.None);

        clock.UtcNow = clock.UtcNow.AddMinutes(35);
        var released = await cleanup.ExpireOverdueReservationsAsync(CancellationToken.None);
        Assert.Equal(2, released);

        var reloadedBooking = await db.Bookings.FirstAsync(x => x.Id == b.Id);
        Assert.Equal(BookingStatus.Failed, reloadedBooking.Status);
    }

    [Fact]
    public async Task PricingCouponAndRefundSteps_EnforceBusinessRules()
    {
        var (db, clock, _, bookingSvc, pricingSvc, paymentSvc, _) = await CreateSeededAsync();
        var kyrgyzDep = await db.DepartureSchedules.FirstAsync(d => d.MaxCapacity == 6);

        await pricingSvc.CreateCouponAsync(new UpsertCouponRequest(
            "WINTER10", DiscountType.Percentage, 10m, "USD",
            1000m, 500m, 5, 1, kyrgyzDep.ExpeditionId, null, clock.UtcNow.AddDays(30), true), CancellationToken.None);

        var booking = await bookingSvc.CreateBookingAsync(new CreateBookingRequest(
            null, "Coupon Rider", "coupon@example.com", null, "UK",
            kyrgyzDep.Id, 2, null, null, null, null, "WINTER10", 3000m, null), CancellationToken.None);

        Assert.Equal(6000m, booking.SubtotalAmount);
        Assert.Equal(500m, booking.DiscountAmount); // capped at MaxDiscountAmount = 500
        Assert.Equal(5500m, booking.TotalAmount);

        var pay = await paymentSvc.RecordManualPaymentAsync(new RecordManualPaymentRequest(
            booking.Id, "BankTransfer", 5500m, "USD", "idem-p1", "UTR12345", "Full advance"), CancellationToken.None);
        Assert.Equal(PaymentStatus.Succeeded, pay.Status);

        var refReq = await paymentSvc.CreateRefundRequestAsync(new CreateRefundRequest(
            booking.Id, pay.Id, 500m, 5000m, "Medical postponement", "ref-idem-1"), CancellationToken.None);
        Assert.Equal(RefundStatus.Requested, refReq.Status);

        // Cannot initiate before approval
        await Assert.ThrowsAsync<DomainException>(() => paymentSvc.InitiateRefundAsync(refReq.Id, CancellationToken.None));

        var approved = await paymentSvc.ApproveRefundAsync(refReq.Id, CancellationToken.None);
        Assert.Equal(RefundStatus.Approved, approved.Status);

        var initiated = await paymentSvc.InitiateRefundAsync(refReq.Id, CancellationToken.None);
        Assert.Equal(RefundStatus.Initiated, initiated.Status);

        var reconciled = await paymentSvc.ReconcileRefundAsync(refReq.Id, new ConfirmRefundSettlementRequest("BANK-REF-8899"), CancellationToken.None);
        Assert.Equal(RefundStatus.Reconciled, reconciled.Status);
    }
}
