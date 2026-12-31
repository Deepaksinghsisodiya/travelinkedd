using FluentValidation;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Application.Finance;

public sealed record PricingRuleDto(
    Guid Id,
    Guid ExpeditionId,
    string ExpeditionName,
    Guid? DepartureId,
    string RuleType,
    string Name,
    decimal Amount,
    bool IsPercentage,
    string Currency,
    DateTime? EffectiveFromUtc,
    DateTime? EffectiveToUtc,
    int? MinGroupSize,
    bool IsActive);

public sealed record UpsertPricingRuleRequest(
    Guid ExpeditionId,
    Guid? DepartureId,
    string RuleType,
    string Name,
    decimal Amount,
    bool IsPercentage,
    string Currency,
    DateTime? EffectiveFromUtc,
    DateTime? EffectiveToUtc,
    int? MinGroupSize,
    bool IsActive);

public sealed record QuoteCalculationRequest(
    Guid ExpeditionId,
    Guid? DepartureId,
    int ParticipantCount,
    string? CouponCode,
    Guid? CustomerId,
    decimal? CustomUnitPrice);

public sealed record QuoteCalculationResult(
    string Currency,
    decimal UnitPrice,
    decimal SubtotalAmount,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal TotalAmount,
    Guid? AppliedCouponId,
    string? AppliedCouponCode,
    string? Notes);

public sealed record CouponDto(
    Guid Id,
    string Code,
    DiscountType DiscountType,
    decimal DiscountValue,
    string Currency,
    decimal? MinBookingAmount,
    decimal? MaxDiscountAmount,
    int? TotalUsageLimit,
    int? PerCustomerLimit,
    int UsedCount,
    Guid? ExpeditionId,
    Guid? DepartureId,
    DateTime? ExpiresAtUtc,
    bool IsActive);

public sealed record UpsertCouponRequest(
    string Code,
    DiscountType DiscountType,
    decimal DiscountValue,
    string Currency,
    decimal? MinBookingAmount,
    decimal? MaxDiscountAmount,
    int? TotalUsageLimit,
    int? PerCustomerLimit,
    Guid? ExpeditionId,
    Guid? DepartureId,
    DateTime? ExpiresAtUtc,
    bool IsActive);

public sealed record ValidateCouponRequest(string Code, decimal SubtotalAmount, string Currency, Guid ExpeditionId, Guid? DepartureId, Guid? CustomerId);

public sealed record ValidateCouponResult(bool IsValid, string? RejectionReason, decimal DiscountAmount, Guid? CouponId);

public sealed record PaymentDto(
    Guid Id,
    Guid BookingId,
    string BookingReference,
    string PaymentMethod,
    string Provider,
    decimal Amount,
    string Currency,
    PaymentStatus Status,
    string? GatewayOrderId,
    string? GatewayPaymentId,
    string IdempotencyKey,
    decimal TransactionFee,
    DateTime? PaidAtUtc,
    string? Notes);

public sealed record RecordManualPaymentRequest(
    Guid BookingId,
    string PaymentMethod,
    decimal Amount,
    string Currency,
    string IdempotencyKey,
    string? ReferenceNumber,
    string? Notes);

public sealed record InitiatePaymentRequest(Guid BookingId, decimal Amount, string Currency, string IdempotencyKey);

public sealed record RefundRequestDto(
    Guid Id,
    Guid BookingId,
    string BookingReference,
    Guid? PaymentId,
    bool EligibilityChecked,
    decimal CancellationCharge,
    decimal RefundAmount,
    string Currency,
    RefundStatus Status,
    string? GatewayRefundId,
    string Reason,
    DateTime CreatedAtUtc,
    DateTime? InitiatedAtUtc,
    DateTime? ConfirmedAtUtc,
    DateTime? ReconciledAtUtc);

public sealed record CreateRefundRequest(Guid BookingId, Guid? PaymentId, decimal CancellationCharge, decimal RequestedRefundAmount, string Reason, string IdempotencyKey);
public sealed record ConfirmRefundSettlementRequest(string GatewayRefundId);

public sealed record InvoiceDto(
    Guid Id,
    string InvoiceNumber,
    Guid BookingId,
    string BookingReference,
    string Currency,
    decimal SubtotalAmount,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal TotalAmount,
    decimal PaidAmount,
    DateTime IssuedAtUtc);

public sealed record CurrencyFinanceSummary(
    string Currency,
    decimal BookedValue,
    decimal CollectedRevenue,
    decimal OutstandingBalance,
    decimal RefundedAmount);

public sealed class UpsertPricingRuleValidator : AbstractValidator<UpsertPricingRuleRequest>
{
    public UpsertPricingRuleValidator()
    {
        RuleFor(x => x.ExpeditionId).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(160);
        RuleFor(x => x.RuleType).NotEmpty().MaximumLength(60);
        RuleFor(x => x.Amount).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Currency).NotEmpty().Length(3);
    }
}

public sealed class UpsertCouponValidator : AbstractValidator<UpsertCouponRequest>
{
    public UpsertCouponValidator()
    {
        RuleFor(x => x.Code).NotEmpty().MaximumLength(60);
        RuleFor(x => x.DiscountValue).GreaterThan(0);
        RuleFor(x => x.Currency).NotEmpty().Length(3);
    }
}

public sealed class RecordManualPaymentValidator : AbstractValidator<RecordManualPaymentRequest>
{
    public RecordManualPaymentValidator()
    {
        RuleFor(x => x.BookingId).NotEmpty();
        RuleFor(x => x.Amount).GreaterThan(0);
        RuleFor(x => x.Currency).NotEmpty().Length(3);
        RuleFor(x => x.IdempotencyKey).NotEmpty().MaximumLength(120);
    }
}

public sealed class CreateRefundValidator : AbstractValidator<CreateRefundRequest>
{
    public CreateRefundValidator()
    {
        RuleFor(x => x.BookingId).NotEmpty();
        RuleFor(x => x.CancellationCharge).GreaterThanOrEqualTo(0);
        RuleFor(x => x.RequestedRefundAmount).GreaterThan(0);
        RuleFor(x => x.Reason).NotEmpty().MaximumLength(500);
        RuleFor(x => x.IdempotencyKey).NotEmpty().MaximumLength(120);
    }
}
