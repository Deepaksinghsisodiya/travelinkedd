using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Finance;

namespace Travelinkedd.Persistence.Configurations;

public sealed class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.ToTable("customers");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.FullName).HasMaxLength(160).IsRequired();
        builder.Property(c => c.Email).HasMaxLength(256).IsRequired();
        builder.Property(c => c.PreferredLanguage).HasMaxLength(12).IsRequired();
        builder.Property(c => c.PreferredCurrency).HasMaxLength(3).IsRequired();
        builder.HasIndex(c => c.Email).IsUnique();
    }
}

public sealed class EnquiryConfiguration : IEntityTypeConfiguration<Enquiry>
{
    public void Configure(EntityTypeBuilder<Enquiry> builder)
    {
        builder.ToTable("enquiries");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.EnquiryCode).HasMaxLength(40).IsRequired();
        builder.Property(e => e.FullName).HasMaxLength(160).IsRequired();
        builder.Property(e => e.Email).HasMaxLength(256).IsRequired();
        builder.Property(e => e.EstimatedBudget).HasColumnType("numeric(18,2)");
        builder.Property(e => e.Currency).HasMaxLength(3).IsRequired();
        builder.HasIndex(e => e.EnquiryCode).IsUnique();
        builder.HasIndex(e => new { e.Stage, e.NextFollowUpUtc });
    }
}

public sealed class EnquiryActivityConfiguration : IEntityTypeConfiguration<EnquiryActivity>
{
    public void Configure(EntityTypeBuilder<EnquiryActivity> builder)
    {
        builder.ToTable("enquiry_activities");
        builder.HasKey(a => a.Id);
        builder.Property(a => a.ActivityType).HasMaxLength(60).IsRequired();
        builder.HasOne(a => a.Enquiry).WithMany(e => e.Activities).HasForeignKey(a => a.EnquiryId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.ToTable("bookings");
        builder.HasKey(b => b.Id);
        builder.Property(b => b.BookingReference).HasMaxLength(40).IsRequired();
        builder.Property(b => b.Currency).HasMaxLength(3).IsRequired();
        builder.Property(b => b.UnitPriceSnapshot).HasColumnType("numeric(18,2)");
        builder.Property(b => b.SubtotalAmount).HasColumnType("numeric(18,2)");
        builder.Property(b => b.DiscountAmount).HasColumnType("numeric(18,2)");
        builder.Property(b => b.TaxAmount).HasColumnType("numeric(18,2)");
        builder.Property(b => b.TotalAmount).HasColumnType("numeric(18,2)");
        builder.Property(b => b.PaidAmount).HasColumnType("numeric(18,2)");
        builder.Property(b => b.RefundedAmount).HasColumnType("numeric(18,2)");
        builder.Property(b => b.ConcurrencyStamp).IsConcurrencyToken();
        builder.HasIndex(b => b.BookingReference).IsUnique();
        builder.HasIndex(b => new { b.Status, b.CreatedAtUtc });
        builder.HasOne(b => b.Customer).WithMany(c => c.Bookings).HasForeignKey(b => b.CustomerId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(b => b.Expedition).WithMany().HasForeignKey(b => b.ExpeditionId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(b => b.Departure).WithMany().HasForeignKey(b => b.DepartureId).OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class BookingParticipantConfiguration : IEntityTypeConfiguration<BookingParticipant>
{
    public void Configure(EntityTypeBuilder<BookingParticipant> builder)
    {
        builder.ToTable("booking_participants");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.FullName).HasMaxLength(160).IsRequired();
        builder.HasOne(p => p.Booking).WithMany(b => b.Participants).HasForeignKey(p => p.BookingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class SeatReservationConfiguration : IEntityTypeConfiguration<SeatReservation>
{
    public void Configure(EntityTypeBuilder<SeatReservation> builder)
    {
        builder.ToTable("seat_reservations");
        builder.HasKey(r => r.Id);
        builder.HasIndex(r => new { r.Status, r.ExpiresAtUtc });
        builder.HasOne(r => r.Booking).WithMany(b => b.SeatReservations).HasForeignKey(r => r.BookingId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(r => r.Departure).WithMany().HasForeignKey(r => r.DepartureId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class BookingStatusHistoryConfiguration : IEntityTypeConfiguration<BookingStatusHistory>
{
    public void Configure(EntityTypeBuilder<BookingStatusHistory> builder)
    {
        builder.ToTable("booking_status_history");
        builder.HasKey(h => h.Id);
        builder.HasOne(h => h.Booking).WithMany(b => b.StatusHistories).HasForeignKey(h => h.BookingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class CancellationRequestConfiguration : IEntityTypeConfiguration<CancellationRequest>
{
    public void Configure(EntityTypeBuilder<CancellationRequest> builder)
    {
        builder.ToTable("cancellation_requests");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.CancellationCharge).HasColumnType("numeric(18,2)");
        builder.Property(c => c.EligibleRefundAmount).HasColumnType("numeric(18,2)");
        builder.Property(c => c.Currency).HasMaxLength(3).IsRequired();
        builder.HasOne(c => c.Booking).WithMany().HasForeignKey(c => c.BookingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class PricingRuleConfiguration : IEntityTypeConfiguration<PricingRule>
{
    public void Configure(EntityTypeBuilder<PricingRule> builder)
    {
        builder.ToTable("pricing_rules");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Name).HasMaxLength(160).IsRequired();
        builder.Property(p => p.RuleType).HasMaxLength(60).IsRequired();
        builder.Property(p => p.Amount).HasColumnType("numeric(18,2)");
        builder.Property(p => p.Currency).HasMaxLength(3).IsRequired();
        builder.HasOne(p => p.Expedition).WithMany().HasForeignKey(p => p.ExpeditionId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class CouponConfiguration : IEntityTypeConfiguration<Coupon>
{
    public void Configure(EntityTypeBuilder<Coupon> builder)
    {
        builder.ToTable("coupons");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Code).HasMaxLength(60).IsRequired();
        builder.Property(c => c.DiscountValue).HasColumnType("numeric(18,2)");
        builder.Property(c => c.MinBookingAmount).HasColumnType("numeric(18,2)");
        builder.Property(c => c.MaxDiscountAmount).HasColumnType("numeric(18,2)");
        builder.Property(c => c.Currency).HasMaxLength(3).IsRequired();
        builder.Property(c => c.ConcurrencyStamp).IsConcurrencyToken();
        builder.HasIndex(c => c.Code).IsUnique();
    }
}

public sealed class CouponUsageConfiguration : IEntityTypeConfiguration<CouponUsage>
{
    public void Configure(EntityTypeBuilder<CouponUsage> builder)
    {
        builder.ToTable("coupon_usages");
        builder.HasKey(u => u.Id);
        builder.Property(u => u.DiscountApplied).HasColumnType("numeric(18,2)");
        builder.HasOne(u => u.Coupon).WithMany(c => c.Usages).HasForeignKey(u => u.CouponId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("payments");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.PaymentMethod).HasMaxLength(60).IsRequired();
        builder.Property(p => p.Provider).HasMaxLength(60).IsRequired();
        builder.Property(p => p.Amount).HasColumnType("numeric(18,2)");
        builder.Property(p => p.TransactionFee).HasColumnType("numeric(18,2)");
        builder.Property(p => p.Currency).HasMaxLength(3).IsRequired();
        builder.Property(p => p.IdempotencyKey).HasMaxLength(120).IsRequired();
        builder.HasIndex(p => p.IdempotencyKey).IsUnique();
        builder.HasIndex(p => p.GatewayPaymentId).IsUnique();
        builder.HasOne(p => p.Booking).WithMany().HasForeignKey(p => p.BookingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class PaymentAttemptConfiguration : IEntityTypeConfiguration<PaymentAttempt>
{
    public void Configure(EntityTypeBuilder<PaymentAttempt> builder)
    {
        builder.ToTable("payment_attempts");
        builder.HasKey(a => a.Id);
        builder.Property(a => a.Amount).HasColumnType("numeric(18,2)");
        builder.Property(a => a.Currency).HasMaxLength(3).IsRequired();
        builder.Property(a => a.IdempotencyKey).HasMaxLength(120).IsRequired();
        builder.HasIndex(a => a.IdempotencyKey).IsUnique();
    }
}

public sealed class WebhookEventConfiguration : IEntityTypeConfiguration<WebhookEvent>
{
    public void Configure(EntityTypeBuilder<WebhookEvent> builder)
    {
        builder.ToTable("webhook_events");
        builder.HasKey(w => w.Id);
        builder.Property(w => w.Provider).HasMaxLength(60).IsRequired();
        builder.Property(w => w.ProviderEventId).HasMaxLength(160).IsRequired();
        builder.HasIndex(w => new { w.Provider, w.ProviderEventId }).IsUnique();
    }
}

public sealed class RefundRequestConfiguration : IEntityTypeConfiguration<RefundRequest>
{
    public void Configure(EntityTypeBuilder<RefundRequest> builder)
    {
        builder.ToTable("refund_requests");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.CancellationCharge).HasColumnType("numeric(18,2)");
        builder.Property(r => r.RefundAmount).HasColumnType("numeric(18,2)");
        builder.Property(r => r.Currency).HasMaxLength(3).IsRequired();
        builder.Property(r => r.IdempotencyKey).HasMaxLength(120).IsRequired();
        builder.HasIndex(r => r.IdempotencyKey).IsUnique();
        builder.HasOne(r => r.Booking).WithMany().HasForeignKey(r => r.BookingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class InvoiceConfiguration : IEntityTypeConfiguration<Invoice>
{
    public void Configure(EntityTypeBuilder<Invoice> builder)
    {
        builder.ToTable("invoices");
        builder.HasKey(i => i.Id);
        builder.Property(i => i.InvoiceNumber).HasMaxLength(50).IsRequired();
        builder.Property(i => i.Currency).HasMaxLength(3).IsRequired();
        builder.Property(i => i.SubtotalAmount).HasColumnType("numeric(18,2)");
        builder.Property(i => i.DiscountAmount).HasColumnType("numeric(18,2)");
        builder.Property(i => i.TaxAmount).HasColumnType("numeric(18,2)");
        builder.Property(i => i.TotalAmount).HasColumnType("numeric(18,2)");
        builder.Property(i => i.PaidAmount).HasColumnType("numeric(18,2)");
        builder.HasIndex(i => i.InvoiceNumber).IsUnique();
        builder.HasOne(i => i.Booking).WithMany().HasForeignKey(i => i.BookingId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class InvoiceItemConfiguration : IEntityTypeConfiguration<InvoiceItem>
{
    public void Configure(EntityTypeBuilder<InvoiceItem> builder)
    {
        builder.ToTable("invoice_items");
        builder.HasKey(ii => ii.Id);
        builder.Property(ii => ii.UnitPrice).HasColumnType("numeric(18,2)");
        builder.Property(ii => ii.LineTotal).HasColumnType("numeric(18,2)");
        builder.HasOne(ii => ii.Invoice).WithMany(i => i.Items).HasForeignKey(ii => ii.InvoiceId).OnDelete(DeleteBehavior.Cascade);
    }
}
