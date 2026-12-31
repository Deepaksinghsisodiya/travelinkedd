using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Finance;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Finance;

public interface IPaymentAndRefundService
{
    Task<IReadOnlyCollection<PaymentDto>> GetPaymentsAsync(Guid? bookingId, CancellationToken ct);
    Task<PaymentDto> RecordManualPaymentAsync(RecordManualPaymentRequest req, CancellationToken ct);
    Task<GatewayOrderResult> InitiateGatewayPaymentAsync(InitiatePaymentRequest req, CancellationToken ct);
    Task ProcessWebhookAsync(string provider, string rawPayload, string signatureHeader, CancellationToken ct);

    Task<IReadOnlyCollection<RefundRequestDto>> GetRefundsAsync(Guid? bookingId, CancellationToken ct);
    Task<RefundRequestDto> CreateRefundRequestAsync(CreateRefundRequest req, CancellationToken ct);
    Task<RefundRequestDto> ApproveRefundAsync(Guid refundId, CancellationToken ct);
    Task<RefundRequestDto> InitiateRefundAsync(Guid refundId, CancellationToken ct);
    Task<RefundRequestDto> ReconcileRefundAsync(Guid refundId, ConfirmRefundSettlementRequest req, CancellationToken ct);

    Task<IReadOnlyCollection<InvoiceDto>> GetInvoicesAsync(Guid? bookingId, CancellationToken ct);
    Task<(byte[] Bytes, string FileName)> GenerateInvoicePdfAsync(Guid invoiceId, CancellationToken ct);
    Task<IReadOnlyCollection<CurrencyFinanceSummary>> GetFinanceSummaryAsync(CancellationToken ct);
}

public sealed class PaymentAndRefundService(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit,
    IPaymentProvider paymentProvider) : IPaymentAndRefundService
{
    public async Task<IReadOnlyCollection<PaymentDto>> GetPaymentsAsync(Guid? bookingId, CancellationToken ct)
    {
        var query = db.Payments.AsNoTracking().Include(p => p.Booking).AsQueryable();
        if (bookingId.HasValue) query = query.Where(p => p.BookingId == bookingId.Value);
        var items = await query.OrderByDescending(p => p.CreatedAtUtc).ToListAsync(ct);
        return items.Select(MapPayment).ToList();
    }

    public async Task<PaymentDto> RecordManualPaymentAsync(RecordManualPaymentRequest req, CancellationToken ct)
    {
        var existing = await db.Payments.AsNoTracking().Include(p => p.Booking)
            .FirstOrDefaultAsync(p => p.IdempotencyKey == req.IdempotencyKey, ct);
        if (existing is not null)
            return MapPayment(existing);

        Payment saved = null!;
        await db.ExecuteInTransactionAsync(async token =>
        {
            var booking = await db.Bookings
                .Include(b => b.Departure)
                .Include(b => b.SeatReservations)
                .Include(b => b.Expedition)
                .FirstOrDefaultAsync(b => b.Id == req.BookingId, token)
                ?? throw new NotFoundException(nameof(Booking), req.BookingId);

            if (!string.Equals(booking.Currency, req.Currency, StringComparison.OrdinalIgnoreCase))
                throw new DomainException($"Payment currency ({req.Currency}) must match booking currency ({booking.Currency}).");

            var payment = new Payment
            {
                BookingId = booking.Id,
                PaymentMethod = req.PaymentMethod.Trim(),
                Provider = "Manual",
                Amount = decimal.Round(req.Amount, 2),
                Currency = req.Currency.ToUpperInvariant(),
                Status = PaymentStatus.Succeeded,
                GatewayPaymentId = req.ReferenceNumber?.Trim(),
                IdempotencyKey = req.IdempotencyKey.Trim(),
                RecordedByUserId = currentUser.UserId,
                PaidAtUtc = clock.UtcNow,
                Notes = req.Notes?.Trim()
            };
            db.Payments.Add(payment);

            await ApplySuccessfulPaymentToBookingAsync(booking, payment, token);
            await db.SaveChangesAsync(token);
            saved = payment;
            saved.Booking = booking;
        }, ct);

        await audit.LogAsync("ManualPaymentRecorded", "Finance", nameof(Payment), saved.Id.ToString(), after: new { saved.Amount, saved.Currency, saved.BookingId }, cancellationToken: ct);
        return MapPayment(saved);
    }

    public async Task<GatewayOrderResult> InitiateGatewayPaymentAsync(InitiatePaymentRequest req, CancellationToken ct)
    {
        var booking = await db.Bookings.FirstOrDefaultAsync(b => b.Id == req.BookingId, ct)
            ?? throw new NotFoundException(nameof(Booking), req.BookingId);

        var existingAttempt = await db.PaymentAttempts.FirstOrDefaultAsync(a => a.IdempotencyKey == req.IdempotencyKey, ct);
        if (existingAttempt is not null)
        {
            return new GatewayOrderResult(existingAttempt.GatewayOrderId, null);
        }

        var result = await paymentProvider.InitiatePaymentAsync(booking.Id, req.Amount, req.Currency.ToUpperInvariant(), req.IdempotencyKey, ct);
        db.PaymentAttempts.Add(new PaymentAttempt
        {
            BookingId = booking.Id,
            Provider = paymentProvider.ProviderName,
            IdempotencyKey = req.IdempotencyKey.Trim(),
            GatewayOrderId = result.GatewayOrderId,
            Amount = decimal.Round(req.Amount, 2),
            Currency = req.Currency.ToUpperInvariant(),
            Status = PaymentStatus.Pending
        });
        await db.SaveChangesAsync(ct);
        return result;
    }

    public async Task ProcessWebhookAsync(string provider, string rawPayload, string signatureHeader, CancellationToken ct)
    {
        if (!paymentProvider.VerifyWebhookSignature(rawPayload, signatureHeader))
        {
            throw new UnauthorizedDomainException("Invalid webhook signature.");
        }

        using var doc = JsonDocument.Parse(rawPayload);
        var root = doc.RootElement;
        var eventId = root.GetProperty("eventId").GetString()
            ?? throw new DomainException("Webhook payload missing eventId.");
        var eventType = root.GetProperty("eventType").GetString() ?? string.Empty;

        // Idempotency guard against duplicate webhook delivery
        if (await db.WebhookEvents.AnyAsync(w => w.Provider == provider && w.ProviderEventId == eventId, ct))
        {
            return;
        }

        var payloadHash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawPayload)));
        await db.ExecuteInTransactionAsync(async token =>
        {
            db.WebhookEvents.Add(new WebhookEvent
            {
                Provider = provider,
                ProviderEventId = eventId,
                EventType = eventType,
                PayloadHash = payloadHash,
                ProcessedAtUtc = clock.UtcNow
            });

            if (eventType == "payment.captured")
            {
                var bookingId = root.GetProperty("bookingId").GetGuid();
                var amount = root.GetProperty("amount").GetDecimal();
                var currency = root.GetProperty("currency").GetString() ?? "INR";
                var gatewayPaymentId = root.GetProperty("gatewayPaymentId").GetString();
                var idempotencyKey = root.TryGetProperty("idempotencyKey", out var ik) ? ik.GetString() : $"wh-{eventId}";

                if (!await db.Payments.AnyAsync(p => p.IdempotencyKey == idempotencyKey || (gatewayPaymentId != null && p.GatewayPaymentId == gatewayPaymentId), token))
                {
                    var booking = await db.Bookings
                        .Include(b => b.Departure)
                        .Include(b => b.SeatReservations)
                        .Include(b => b.Expedition)
                        .FirstOrDefaultAsync(b => b.Id == bookingId, token)
                        ?? throw new NotFoundException(nameof(Booking), bookingId);

                    var payment = new Payment
                    {
                        BookingId = booking.Id,
                        PaymentMethod = "Gateway",
                        Provider = provider,
                        Amount = decimal.Round(amount, 2),
                        Currency = currency.ToUpperInvariant(),
                        Status = PaymentStatus.Succeeded,
                        GatewayPaymentId = gatewayPaymentId,
                        IdempotencyKey = idempotencyKey!,
                        PaidAtUtc = clock.UtcNow
                    };
                    db.Payments.Add(payment);
                    await ApplySuccessfulPaymentToBookingAsync(booking, payment, token);
                }
            }
            else if (eventType == "refund.settled")
            {
                var refundId = root.GetProperty("refundRequestId").GetGuid();
                var gatewayRefundId = root.GetProperty("gatewayRefundId").GetString() ?? $"gw-ref-{eventId}";
                var refund = await db.RefundRequests.Include(r => r.Booking).ThenInclude(b => b.Departure).Include(r => r.Booking).ThenInclude(b => b.SeatReservations)
                    .FirstOrDefaultAsync(r => r.Id == refundId, token);
                if (refund is not null && refund.Status != RefundStatus.Reconciled)
                {
                    await FinalizeRefundReconciliationAsync(refund, gatewayRefundId, token);
                }
            }

            await db.SaveChangesAsync(token);
        }, ct);
    }

    public async Task<IReadOnlyCollection<RefundRequestDto>> GetRefundsAsync(Guid? bookingId, CancellationToken ct)
    {
        var query = db.RefundRequests.AsNoTracking().Include(r => r.Booking).AsQueryable();
        if (bookingId.HasValue) query = query.Where(r => r.BookingId == bookingId.Value);
        var items = await query.OrderByDescending(r => r.CreatedAtUtc).ToListAsync(ct);
        return items.Select(MapRefund).ToList();
    }

    public async Task<RefundRequestDto> CreateRefundRequestAsync(CreateRefundRequest req, CancellationToken ct)
    {
        var booking = await db.Bookings.FirstOrDefaultAsync(b => b.Id == req.BookingId, ct)
            ?? throw new NotFoundException(nameof(Booking), req.BookingId);

        var maxEligible = Math.Max(0m, booking.PaidAmount - booking.RefundedAmount - req.CancellationCharge);
        if (req.RequestedRefundAmount > maxEligible)
        {
            throw new DomainException($"Requested refund ({booking.Currency} {req.RequestedRefundAmount:N2}) exceeds eligible net refundable balance ({booking.Currency} {maxEligible:N2}).");
        }

        var refund = new RefundRequest
        {
            BookingId = booking.Id,
            PaymentId = req.PaymentId,
            RequestedByUserId = currentUser.UserId,
            EligibilityChecked = true,
            CancellationCharge = decimal.Round(req.CancellationCharge, 2),
            RefundAmount = decimal.Round(req.RequestedRefundAmount, 2),
            Currency = booking.Currency,
            Status = RefundStatus.Requested,
            IdempotencyKey = req.IdempotencyKey.Trim(),
            Reason = req.Reason.Trim()
        };
        db.RefundRequests.Add(refund);

        if (booking.Status != BookingStatus.RefundPending && booking.Status != BookingStatus.Refunded)
        {
            var prev = booking.Status;
            booking.Status = BookingStatus.RefundPending;
            db.BookingStatusHistories.Add(new BookingStatusHistory
            {
                BookingId = booking.Id,
                FromStatus = prev,
                ToStatus = BookingStatus.RefundPending,
                ChangedByUserId = currentUser.UserId,
                Reason = $"Refund requested: {req.Reason}",
                ChangedAtUtc = clock.UtcNow
            });
        }

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RefundRequested", "Finance", nameof(RefundRequest), refund.Id.ToString(), cancellationToken: ct);
        refund.Booking = booking;
        return MapRefund(refund);
    }

    public async Task<RefundRequestDto> ApproveRefundAsync(Guid refundId, CancellationToken ct)
    {
        var refund = await db.RefundRequests.Include(r => r.Booking).FirstOrDefaultAsync(r => r.Id == refundId, ct)
            ?? throw new NotFoundException(nameof(RefundRequest), refundId);
        if (refund.Status != RefundStatus.Requested)
            throw new DomainException("Only Requested refunds can be approved.");

        refund.Status = RefundStatus.Approved;
        refund.ApprovedByUserId = currentUser.UserId;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RefundApproved", "Finance", nameof(RefundRequest), refund.Id.ToString(), cancellationToken: ct);
        return MapRefund(refund);
    }

    public async Task<RefundRequestDto> InitiateRefundAsync(Guid refundId, CancellationToken ct)
    {
        var refund = await db.RefundRequests.Include(r => r.Booking).FirstOrDefaultAsync(r => r.Id == refundId, ct)
            ?? throw new NotFoundException(nameof(RefundRequest), refundId);
        if (refund.Status != RefundStatus.Approved)
            throw new DomainException("Refund must be approved before initiation.");

        string gatewayPaymentRef = "manual-bank-transfer";
        if (refund.PaymentId.HasValue)
        {
            var pay = await db.Payments.FirstOrDefaultAsync(p => p.Id == refund.PaymentId.Value, ct);
            if (pay?.GatewayPaymentId is not null) gatewayPaymentRef = pay.GatewayPaymentId;
        }

        var gwRes = await paymentProvider.InitiateRefundAsync(gatewayPaymentRef, refund.RefundAmount, refund.Currency, refund.IdempotencyKey, ct);
        refund.Status = RefundStatus.Initiated;
        refund.GatewayRefundId = gwRes.GatewayRefundId;
        refund.InitiatedAtUtc = clock.UtcNow;

        if (gwRes.ImmediateConfirmed)
        {
            await FinalizeRefundReconciliationAsync(refund, gwRes.GatewayRefundId, ct);
        }

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RefundInitiated", "Finance", nameof(RefundRequest), refund.Id.ToString(), cancellationToken: ct);
        return MapRefund(refund);
    }

    public async Task<RefundRequestDto> ReconcileRefundAsync(Guid refundId, ConfirmRefundSettlementRequest req, CancellationToken ct)
    {
        var refund = await db.RefundRequests
            .Include(r => r.Booking).ThenInclude(b => b.Departure)
            .Include(r => r.Booking).ThenInclude(b => b.SeatReservations)
            .FirstOrDefaultAsync(r => r.Id == refundId, ct)
            ?? throw new NotFoundException(nameof(RefundRequest), refundId);

        if (refund.Status != RefundStatus.Initiated)
            throw new DomainException("Refund must be Initiated (gateway/bank dispatched) before reconciliation.");

        await FinalizeRefundReconciliationAsync(refund, req.GatewayRefundId, ct);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("RefundReconciled", "Finance", nameof(RefundRequest), refund.Id.ToString(), cancellationToken: ct);
        return MapRefund(refund);
    }

    public async Task<IReadOnlyCollection<InvoiceDto>> GetInvoicesAsync(Guid? bookingId, CancellationToken ct)
    {
        var query = db.Invoices.AsNoTracking().Include(i => i.Booking).AsQueryable();
        if (bookingId.HasValue) query = query.Where(i => i.BookingId == bookingId.Value);
        return await query.OrderByDescending(i => i.IssuedAtUtc)
            .Select(i => new InvoiceDto(i.Id, i.InvoiceNumber, i.BookingId, i.Booking != null ? i.Booking.BookingReference : "Removed", i.Currency, i.SubtotalAmount, i.DiscountAmount, i.TaxAmount, i.TotalAmount, i.PaidAmount, i.IssuedAtUtc))
            .ToListAsync(ct);
    }

    public async Task<(byte[] Bytes, string FileName)> GenerateInvoicePdfAsync(Guid invoiceId, CancellationToken ct)
    {
        var inv = await db.Invoices.AsNoTracking()
            .Include(i => i.Items)
            .Include(i => i.Booking).ThenInclude(b => b.Customer)
            .FirstOrDefaultAsync(i => i.Id == invoiceId, ct)
            ?? throw new NotFoundException(nameof(Invoice), invoiceId);

        var lines = new List<string>
        {
            "TRAVELINKEDD ODYSSEYS LLP - OFFICIAL TAX INVOICE",
            "GSTIN: 07AAVFT4532H1ZR | Dwarka Sector 14, New Delhi | info@travelinkedd.com",
            "------------------------------------------------------------------------",
            $"Invoice Number: {inv.InvoiceNumber}",
            $"Booking Reference: {inv.Booking?.BookingReference ?? "Removed"}",
            $"Issued Date (UTC): {inv.IssuedAtUtc:yyyy-MM-dd HH:mm}",
            $"Customer: {inv.Booking?.Customer?.FullName ?? "Customer"} ({inv.Booking?.Customer?.Email ?? "—"})",
            "------------------------------------------------------------------------",
            "LINE ITEMS:"
        };

        foreach (var item in inv.Items)
        {
            lines.Add($"- {item.Description} x{item.Quantity} @ {inv.Currency} {item.UnitPrice:N2} = {inv.Currency} {item.LineTotal:N2}");
        }

        lines.Add("------------------------------------------------------------------------");
        lines.Add($"Subtotal: {inv.Currency} {inv.SubtotalAmount:N2}");
        lines.Add($"Discount: -{inv.Currency} {inv.DiscountAmount:N2}");
        lines.Add($"Tax: {inv.Currency} {inv.TaxAmount:N2}");
        lines.Add($"Total Invoice Amount: {inv.Currency} {inv.TotalAmount:N2}");
        lines.Add($"Paid to Date: {inv.Currency} {inv.PaidAmount:N2}");
        lines.Add($"Balance Due: {inv.Currency} {Math.Max(0m, inv.TotalAmount - inv.PaidAmount):N2}");

        return (Travelinkedd.Application.Common.PdfBuilder.BuildTextPdf(lines), $"{inv.InvoiceNumber}.pdf");
    }

    public async Task<IReadOnlyCollection<CurrencyFinanceSummary>> GetFinanceSummaryAsync(CancellationToken ct)
    {
        var bookings = await db.Bookings.AsNoTracking()
            .Where(b => b.Status != BookingStatus.Cancelled && b.Status != BookingStatus.Failed)
            .ToListAsync(ct);

        return bookings.GroupBy(b => b.Currency)
            .Select(g => new CurrencyFinanceSummary(
                g.Key,
                g.Sum(x => x.TotalAmount),
                g.Sum(x => x.PaidAmount),
                g.Sum(x => Math.Max(0m, x.TotalAmount - x.PaidAmount)),
                g.Sum(x => x.RefundedAmount)))
            .OrderBy(s => s.Currency)
            .ToList();
    }

    private async Task ApplySuccessfulPaymentToBookingAsync(Booking booking, Payment payment, CancellationToken ct)
    {
        booking.PaidAmount += payment.Amount;
        booking.ConcurrencyStamp = Guid.NewGuid();

        foreach (var res in booking.SeatReservations.Where(r => r.Status == SeatReservationStatus.Active))
        {
            res.Status = SeatReservationStatus.Confirmed;
            booking.Departure.ReservedSeats = Math.Max(0, booking.Departure.ReservedSeats - res.SeatsCount);
            booking.Departure.ConfirmedSeats += res.SeatsCount;
            booking.Departure.ConcurrencyStamp = Guid.NewGuid();
            db.DepartureCapacityHistories.Add(new DepartureCapacityHistory
            {
                DepartureId = booking.DepartureId,
                DeltaReserved = -res.SeatsCount,
                DeltaConfirmed = res.SeatsCount,
                Reason = $"Confirmed seats via payment for {booking.BookingReference}",
                BookingId = booking.Id
            });
        }

        var prev = booking.Status;
        var next = (booking.TotalAmount == 0m || booking.PaidAmount >= booking.TotalAmount)
            ? BookingStatus.Confirmed
            : BookingStatus.PartiallyPaid;

        if (prev != next)
        {
            booking.Status = next;
            db.BookingStatusHistories.Add(new BookingStatusHistory
            {
                BookingId = booking.Id,
                FromStatus = prev,
                ToStatus = next,
                ChangedByUserId = currentUser.UserId,
                Reason = $"Payment recorded ({payment.Provider} {payment.Currency} {payment.Amount:N2})",
                ChangedAtUtc = clock.UtcNow
            });
        }

        var inv = await db.Invoices.FirstOrDefaultAsync(i => i.BookingId == booking.Id, ct);
        if (inv is null)
        {
            inv = new Invoice
            {
                InvoiceNumber = $"INV-{clock.UtcNow:yyyy}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}",
                BookingId = booking.Id,
                CustomerId = booking.CustomerId,
                Currency = booking.Currency,
                SubtotalAmount = booking.SubtotalAmount,
                DiscountAmount = booking.DiscountAmount,
                TaxAmount = booking.TaxAmount,
                TotalAmount = booking.TotalAmount,
                PaidAmount = booking.PaidAmount,
                IssuedAtUtc = clock.UtcNow
            };
            inv.Items.Add(new InvoiceItem
            {
                Description = $"{booking.Expedition.Name} ({booking.ParticipantCount} participants)",
                Quantity = booking.ParticipantCount,
                UnitPrice = booking.UnitPriceSnapshot,
                LineTotal = booking.SubtotalAmount
            });
            db.Invoices.Add(inv);
        }
        else
        {
            inv.PaidAmount = booking.PaidAmount;
        }
    }

    private Task FinalizeRefundReconciliationAsync(RefundRequest refund, string gatewayRefundId, CancellationToken ct)
    {
        refund.GatewayRefundId = gatewayRefundId.Trim();
        refund.ConfirmedAtUtc ??= clock.UtcNow;
        refund.ReconciledAtUtc = clock.UtcNow;
        refund.Status = RefundStatus.Reconciled;

        var booking = refund.Booking;
        booking.RefundedAmount += refund.RefundAmount;
        booking.ConcurrencyStamp = Guid.NewGuid();

        var prev = booking.Status;
        var next = booking.RefundedAmount >= booking.PaidAmount
            ? BookingStatus.Refunded
            : BookingStatus.PartiallyRefunded;

        booking.Status = next;
        db.BookingStatusHistories.Add(new BookingStatusHistory
        {
            BookingId = booking.Id,
            FromStatus = prev,
            ToStatus = next,
            ChangedByUserId = currentUser.UserId,
            Reason = $"Refund reconciled ({gatewayRefundId})",
            ChangedAtUtc = clock.UtcNow
        });

        if (next == BookingStatus.Refunded)
        {
            foreach (var res in booking.SeatReservations.Where(r => r.Status is SeatReservationStatus.Active or SeatReservationStatus.Confirmed))
            {
                var wasConfirmed = res.Status == SeatReservationStatus.Confirmed;
                if (wasConfirmed)
                    booking.Departure.ConfirmedSeats = Math.Max(0, booking.Departure.ConfirmedSeats - res.SeatsCount);
                else
                    booking.Departure.ReservedSeats = Math.Max(0, booking.Departure.ReservedSeats - res.SeatsCount);

                res.Status = SeatReservationStatus.Released;
                db.DepartureCapacityHistories.Add(new DepartureCapacityHistory
                {
                    DepartureId = booking.DepartureId,
                    DeltaConfirmed = wasConfirmed ? -res.SeatsCount : 0,
                    DeltaReserved = wasConfirmed ? 0 : -res.SeatsCount,
                    Reason = $"Seats released upon full refund reconciliation {booking.BookingReference}",
                    BookingId = booking.Id
                });
            }
        }

        return Task.CompletedTask;
    }

    private static PaymentDto MapPayment(Payment p) => new(
        p.Id, p.BookingId, p.Booking?.BookingReference ?? "Removed Booking", p.PaymentMethod, p.Provider,
        p.Amount, p.Currency, p.Status, p.GatewayOrderId, p.GatewayPaymentId,
        p.IdempotencyKey, p.TransactionFee, p.PaidAtUtc, p.Notes);

    private static RefundRequestDto MapRefund(RefundRequest r) => new(
        r.Id, r.BookingId, r.Booking?.BookingReference ?? "Removed Booking", r.PaymentId, r.EligibilityChecked,
        r.CancellationCharge, r.RefundAmount, r.Currency, r.Status, r.GatewayRefundId,
        r.Reason, r.CreatedAtUtc, r.InitiatedAtUtc, r.ConfirmedAtUtc, r.ReconciledAtUtc);
}
