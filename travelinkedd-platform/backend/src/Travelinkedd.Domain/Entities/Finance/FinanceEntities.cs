using Travelinkedd.Domain.Common;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Domain.Entities.Finance;

public class PricingRule : BaseEntity
{
    public Guid ExpeditionId { get; set; }
    public Expedition Expedition { get; set; } = null!;
    public Guid? DepartureId { get; set; }
    public string RuleType { get; set; } = "Base";
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public bool IsPercentage { get; set; }
    public string Currency { get; set; } = "INR";
    public DateTime? EffectiveFromUtc { get; set; }
    public DateTime? EffectiveToUtc { get; set; }
    public int? MinGroupSize { get; set; }
    public string? ConditionsJson { get; set; }
    public bool IsActive { get; set; } = true;
}

public class Coupon : BaseEntity
{
    public string Code { get; set; } = string.Empty;
    public DiscountType DiscountType { get; set; } = DiscountType.Percentage;
    public decimal DiscountValue { get; set; }
    public string Currency { get; set; } = "INR";
    public decimal? MinBookingAmount { get; set; }
    public decimal? MaxDiscountAmount { get; set; }
    public int? TotalUsageLimit { get; set; }
    public int? PerCustomerLimit { get; set; }
    public int UsedCount { get; set; }
    public Guid? ExpeditionId { get; set; }
    public Guid? DepartureId { get; set; }
    public DateTime? ExpiresAtUtc { get; set; }
    public bool IsActive { get; set; } = true;
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();

    public ICollection<CouponUsage> Usages { get; set; } = [];
}

public class CouponUsage : BaseEntity
{
    public Guid CouponId { get; set; }
    public Coupon Coupon { get; set; } = null!;
    public Guid BookingId { get; set; }
    public Guid CustomerId { get; set; }
    public decimal DiscountApplied { get; set; }
    public DateTime UsedAtUtc { get; set; } = DateTime.UtcNow;
}

public class Payment : BaseEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public string PaymentMethod { get; set; } = "BankTransfer";
    public string Provider { get; set; } = "Manual";
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public string? GatewayOrderId { get; set; }
    public string? GatewayPaymentId { get; set; }
    public string IdempotencyKey { get; set; } = string.Empty;
    public decimal TransactionFee { get; set; }
    public Guid? RecordedByUserId { get; set; }
    public DateTime? PaidAtUtc { get; set; }
    public string? Notes { get; set; }
}

public class PaymentAttempt : BaseEntity
{
    public Guid BookingId { get; set; }
    public string Provider { get; set; } = string.Empty;
    public string IdempotencyKey { get; set; } = string.Empty;
    public string GatewayOrderId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public string? RawMetadataJson { get; set; }
}

public class WebhookEvent : BaseEntity
{
    public string Provider { get; set; } = string.Empty;
    public string ProviderEventId { get; set; } = string.Empty;
    public string EventType { get; set; } = string.Empty;
    public string PayloadHash { get; set; } = string.Empty;
    public DateTime ProcessedAtUtc { get; set; } = DateTime.UtcNow;
}

public class RefundRequest : BaseEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid? PaymentId { get; set; }
    public Guid? RequestedByUserId { get; set; }
    public Guid? ApprovedByUserId { get; set; }
    public bool EligibilityChecked { get; set; }
    public decimal CancellationCharge { get; set; }
    public decimal RefundAmount { get; set; }
    public string Currency { get; set; } = "INR";
    public RefundStatus Status { get; set; } = RefundStatus.Requested;
    public string? GatewayRefundId { get; set; }
    public string IdempotencyKey { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public DateTime? InitiatedAtUtc { get; set; }
    public DateTime? ConfirmedAtUtc { get; set; }
    public DateTime? ReconciledAtUtc { get; set; }
}

public class Invoice : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty;
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid CustomerId { get; set; }
    public string Currency { get; set; } = "INR";
    public decimal SubtotalAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public DateTime IssuedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? DueAtUtc { get; set; }

    public ICollection<InvoiceItem> Items { get; set; } = [];
}

public class InvoiceItem : BaseEntity
{
    public Guid InvoiceId { get; set; }
    public Invoice Invoice { get; set; } = null!;
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
}
