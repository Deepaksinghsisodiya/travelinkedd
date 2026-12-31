using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Finance;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Finance;

public interface IPricingAndCouponService
{
    Task<IReadOnlyCollection<PricingRuleDto>> GetPricingRulesAsync(Guid? expeditionId, CancellationToken ct);
    Task<PricingRuleDto> CreatePricingRuleAsync(UpsertPricingRuleRequest req, CancellationToken ct);
    Task<PricingRuleDto> UpdatePricingRuleAsync(Guid id, UpsertPricingRuleRequest req, CancellationToken ct);
    Task DeletePricingRuleAsync(Guid id, CancellationToken ct);

    Task<IReadOnlyCollection<CouponDto>> GetCouponsAsync(CancellationToken ct);
    Task<CouponDto> CreateCouponAsync(UpsertCouponRequest req, CancellationToken ct);
    Task<CouponDto> UpdateCouponAsync(Guid id, UpsertCouponRequest req, CancellationToken ct);
    Task DeleteCouponAsync(Guid id, CancellationToken ct);
    Task<ValidateCouponResult> ValidateCouponAsync(ValidateCouponRequest req, CancellationToken ct);

    Task<QuoteCalculationResult> CalculateQuoteAsync(QuoteCalculationRequest req, CancellationToken ct);
}

public sealed class PricingAndCouponService(
    IApplicationDbContext db,
    IDateTimeProvider clock,
    IAuditLogger audit) : IPricingAndCouponService
{
    public async Task<IReadOnlyCollection<PricingRuleDto>> GetPricingRulesAsync(Guid? expeditionId, CancellationToken ct)
    {
        var query = db.PricingRules.AsNoTracking().Include(p => p.Expedition).AsQueryable();
        if (expeditionId.HasValue) query = query.Where(p => p.ExpeditionId == expeditionId.Value);
        return await query.OrderBy(p => p.Name)
            .Select(p => new PricingRuleDto(
                p.Id, p.ExpeditionId, p.Expedition.Name, p.DepartureId,
                p.RuleType, p.Name, p.Amount, p.IsPercentage, p.Currency,
                p.EffectiveFromUtc, p.EffectiveToUtc, p.MinGroupSize, p.IsActive))
            .ToListAsync(ct);
    }

    public async Task<PricingRuleDto> CreatePricingRuleAsync(UpsertPricingRuleRequest req, CancellationToken ct)
    {
        var exp = await db.Expeditions.FirstOrDefaultAsync(e => e.Id == req.ExpeditionId, ct)
            ?? throw new NotFoundException("Expedition", req.ExpeditionId);

        var rule = new PricingRule
        {
            ExpeditionId = req.ExpeditionId,
            DepartureId = req.DepartureId,
            RuleType = req.RuleType.Trim(),
            Name = req.Name.Trim(),
            Amount = decimal.Round(req.Amount, 2),
            IsPercentage = req.IsPercentage,
            Currency = req.Currency.ToUpperInvariant(),
            EffectiveFromUtc = req.EffectiveFromUtc,
            EffectiveToUtc = req.EffectiveToUtc,
            MinGroupSize = req.MinGroupSize,
            IsActive = req.IsActive
        };
        db.PricingRules.Add(rule);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("PricingRuleCreated", "Pricing", nameof(PricingRule), rule.Id.ToString(), cancellationToken: ct);
        return new PricingRuleDto(rule.Id, rule.ExpeditionId, exp.Name, rule.DepartureId, rule.RuleType, rule.Name, rule.Amount, rule.IsPercentage, rule.Currency, rule.EffectiveFromUtc, rule.EffectiveToUtc, rule.MinGroupSize, rule.IsActive);
    }

    public async Task<PricingRuleDto> UpdatePricingRuleAsync(Guid id, UpsertPricingRuleRequest req, CancellationToken ct)
    {
        var rule = await db.PricingRules.Include(r => r.Expedition).FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException(nameof(PricingRule), id);

        rule.DepartureId = req.DepartureId;
        rule.RuleType = req.RuleType.Trim();
        rule.Name = req.Name.Trim();
        rule.Amount = decimal.Round(req.Amount, 2);
        rule.IsPercentage = req.IsPercentage;
        rule.Currency = req.Currency.ToUpperInvariant();
        rule.EffectiveFromUtc = req.EffectiveFromUtc;
        rule.EffectiveToUtc = req.EffectiveToUtc;
        rule.MinGroupSize = req.MinGroupSize;
        rule.IsActive = req.IsActive;

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("PricingRuleUpdated", "Pricing", nameof(PricingRule), rule.Id.ToString(), cancellationToken: ct);
        return new PricingRuleDto(rule.Id, rule.ExpeditionId, rule.Expedition.Name, rule.DepartureId, rule.RuleType, rule.Name, rule.Amount, rule.IsPercentage, rule.Currency, rule.EffectiveFromUtc, rule.EffectiveToUtc, rule.MinGroupSize, rule.IsActive);
    }

    public async Task DeletePricingRuleAsync(Guid id, CancellationToken ct)
    {
        var rule = await db.PricingRules.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException(nameof(PricingRule), id);
        rule.IsDeleted = true;
        rule.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyCollection<CouponDto>> GetCouponsAsync(CancellationToken ct)
    {
        return await db.Coupons.AsNoTracking().OrderBy(c => c.Code)
            .Select(c => new CouponDto(
                c.Id, c.Code, c.DiscountType, c.DiscountValue, c.Currency,
                c.MinBookingAmount, c.MaxDiscountAmount, c.TotalUsageLimit,
                c.PerCustomerLimit, c.UsedCount, c.ExpeditionId, c.DepartureId,
                c.ExpiresAtUtc, c.IsActive))
            .ToListAsync(ct);
    }

    public async Task<CouponDto> CreateCouponAsync(UpsertCouponRequest req, CancellationToken ct)
    {
        var code = req.Code.Trim().ToUpperInvariant();
        if (await db.Coupons.AnyAsync(c => c.Code == code, ct))
            throw new ConflictException($"Coupon '{code}' already exists.");

        var coupon = new Coupon
        {
            Code = code,
            DiscountType = req.DiscountType,
            DiscountValue = decimal.Round(req.DiscountValue, 2),
            Currency = req.Currency.ToUpperInvariant(),
            MinBookingAmount = req.MinBookingAmount,
            MaxDiscountAmount = req.MaxDiscountAmount,
            TotalUsageLimit = req.TotalUsageLimit,
            PerCustomerLimit = req.PerCustomerLimit,
            ExpeditionId = req.ExpeditionId,
            DepartureId = req.DepartureId,
            ExpiresAtUtc = req.ExpiresAtUtc,
            IsActive = req.IsActive
        };
        db.Coupons.Add(coupon);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CouponCreated", "Coupons", nameof(Coupon), coupon.Id.ToString(), cancellationToken: ct);
        return new CouponDto(coupon.Id, coupon.Code, coupon.DiscountType, coupon.DiscountValue, coupon.Currency, coupon.MinBookingAmount, coupon.MaxDiscountAmount, coupon.TotalUsageLimit, coupon.PerCustomerLimit, coupon.UsedCount, coupon.ExpeditionId, coupon.DepartureId, coupon.ExpiresAtUtc, coupon.IsActive);
    }

    public async Task<CouponDto> UpdateCouponAsync(Guid id, UpsertCouponRequest req, CancellationToken ct)
    {
        var coupon = await db.Coupons.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(Coupon), id);

        var code = req.Code.Trim().ToUpperInvariant();
        if (await db.Coupons.AnyAsync(c => c.Id != id && c.Code == code, ct))
            throw new ConflictException($"Coupon '{code}' already exists.");

        coupon.Code = code;
        coupon.DiscountType = req.DiscountType;
        coupon.DiscountValue = decimal.Round(req.DiscountValue, 2);
        coupon.Currency = req.Currency.ToUpperInvariant();
        coupon.MinBookingAmount = req.MinBookingAmount;
        coupon.MaxDiscountAmount = req.MaxDiscountAmount;
        coupon.TotalUsageLimit = req.TotalUsageLimit;
        coupon.PerCustomerLimit = req.PerCustomerLimit;
        coupon.ExpeditionId = req.ExpeditionId;
        coupon.DepartureId = req.DepartureId;
        coupon.ExpiresAtUtc = req.ExpiresAtUtc;
        coupon.IsActive = req.IsActive;
        coupon.ConcurrencyStamp = Guid.NewGuid();

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CouponUpdated", "Coupons", nameof(Coupon), coupon.Id.ToString(), cancellationToken: ct);
        return new CouponDto(coupon.Id, coupon.Code, coupon.DiscountType, coupon.DiscountValue, coupon.Currency, coupon.MinBookingAmount, coupon.MaxDiscountAmount, coupon.TotalUsageLimit, coupon.PerCustomerLimit, coupon.UsedCount, coupon.ExpeditionId, coupon.DepartureId, coupon.ExpiresAtUtc, coupon.IsActive);
    }

    public async Task DeleteCouponAsync(Guid id, CancellationToken ct)
    {
        var coupon = await db.Coupons.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(Coupon), id);
        coupon.IsDeleted = true;
        coupon.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<ValidateCouponResult> ValidateCouponAsync(ValidateCouponRequest req, CancellationToken ct)
    {
        var code = req.Code.Trim().ToUpperInvariant();
        var coupon = await db.Coupons.FirstOrDefaultAsync(c => c.Code == code, ct);
        if (coupon is null || !coupon.IsActive)
            return new ValidateCouponResult(false, "Coupon is invalid or inactive.", 0m, null);

        var now = clock.UtcNow;
        if (coupon.ExpiresAtUtc.HasValue && coupon.ExpiresAtUtc.Value < now)
            return new ValidateCouponResult(false, "Coupon has expired.", 0m, null);

        if (coupon.ExpeditionId.HasValue && coupon.ExpeditionId.Value != req.ExpeditionId)
            return new ValidateCouponResult(false, "Coupon is not valid for this expedition.", 0m, null);

        if (coupon.DepartureId.HasValue && coupon.DepartureId.Value != req.DepartureId)
            return new ValidateCouponResult(false, "Coupon is not valid for this departure.", 0m, null);

        if (coupon.TotalUsageLimit.HasValue && coupon.UsedCount >= coupon.TotalUsageLimit.Value)
            return new ValidateCouponResult(false, "Coupon usage limit has been reached.", 0m, null);

        if (req.CustomerId.HasValue && coupon.PerCustomerLimit.HasValue)
        {
            var customerUses = await db.CouponUsages.CountAsync(u => u.CouponId == coupon.Id && u.CustomerId == req.CustomerId.Value, ct);
            if (customerUses >= coupon.PerCustomerLimit.Value)
                return new ValidateCouponResult(false, "Customer coupon redemption limit reached.", 0m, null);
        }

        if (coupon.MinBookingAmount.HasValue && req.SubtotalAmount < coupon.MinBookingAmount.Value)
            return new ValidateCouponResult(false, $"Minimum booking subtotal of {coupon.Currency} {coupon.MinBookingAmount.Value:N2} required.", 0m, null);

        if (coupon.DiscountType == DiscountType.FixedAmount && !string.Equals(coupon.Currency, req.Currency, StringComparison.OrdinalIgnoreCase))
            return new ValidateCouponResult(false, $"Fixed coupon currency ({coupon.Currency}) does not match booking currency ({req.Currency}).", 0m, null);

        decimal discount = coupon.DiscountType == DiscountType.Percentage
            ? decimal.Round(req.SubtotalAmount * (coupon.DiscountValue / 100m), 2)
            : decimal.Round(coupon.DiscountValue, 2);

        if (coupon.MaxDiscountAmount.HasValue && discount > coupon.MaxDiscountAmount.Value)
            discount = coupon.MaxDiscountAmount.Value;

        discount = Math.Min(discount, req.SubtotalAmount);
        return new ValidateCouponResult(true, null, discount, coupon.Id);
    }

    public async Task<QuoteCalculationResult> CalculateQuoteAsync(QuoteCalculationRequest req, CancellationToken ct)
    {
        var exp = await db.Expeditions.AsNoTracking().FirstOrDefaultAsync(e => e.Id == req.ExpeditionId, ct)
            ?? throw new NotFoundException("Expedition", req.ExpeditionId);

        string currency = exp.Currency;
        decimal baseUnit = exp.BasePrice ?? 0m;

        if (req.DepartureId.HasValue)
        {
            var dep = await db.DepartureSchedules.AsNoTracking().FirstOrDefaultAsync(d => d.Id == req.DepartureId.Value, ct)
                ?? throw new NotFoundException("DepartureSchedule", req.DepartureId.Value);
            currency = dep.Currency;
            if (dep.BasePriceOverride.HasValue) baseUnit = dep.BasePriceOverride.Value;
        }

        if (req.CustomUnitPrice.HasValue && req.CustomUnitPrice.Value > 0)
        {
            baseUnit = decimal.Round(req.CustomUnitPrice.Value, 2);
        }

        var now = clock.UtcNow;
        var rules = await db.PricingRules.AsNoTracking()
            .Where(r => r.ExpeditionId == req.ExpeditionId && r.IsActive)
            .ToListAsync(ct);

        decimal adjustmentPerPerson = 0m;
        decimal taxRateOrFlat = 0m;
        bool taxIsPercent = true;

        foreach (var r in rules)
        {
            if (r.DepartureId.HasValue && r.DepartureId != req.DepartureId) continue;
            if (r.EffectiveFromUtc.HasValue && r.EffectiveFromUtc.Value > now) continue;
            if (r.EffectiveToUtc.HasValue && r.EffectiveToUtc.Value < now) continue;
            if (r.MinGroupSize.HasValue && req.ParticipantCount < r.MinGroupSize.Value) continue;
            if (!string.Equals(r.Currency, currency, StringComparison.OrdinalIgnoreCase)) continue;

            if (string.Equals(r.RuleType, "Tax", StringComparison.OrdinalIgnoreCase))
            {
                taxRateOrFlat = r.Amount;
                taxIsPercent = r.IsPercentage;
            }
            else if (string.Equals(r.RuleType, "Seasonal", StringComparison.OrdinalIgnoreCase) ||
                     string.Equals(r.RuleType, "Group", StringComparison.OrdinalIgnoreCase))
            {
                adjustmentPerPerson += r.IsPercentage ? decimal.Round(baseUnit * (r.Amount / 100m), 2) : r.Amount;
            }
        }

        var unitPrice = Math.Max(0m, baseUnit + adjustmentPerPerson);
        var subtotal = decimal.Round(unitPrice * Math.Max(1, req.ParticipantCount), 2);
        decimal discount = 0m;
        Guid? appliedCouponId = null;
        string? appliedCode = null;

        if (!string.IsNullOrWhiteSpace(req.CouponCode))
        {
            var couponRes = await ValidateCouponAsync(
                new ValidateCouponRequest(req.CouponCode, subtotal, currency, req.ExpeditionId, req.DepartureId, req.CustomerId), ct);
            if (!couponRes.IsValid)
            {
                throw new DomainException(couponRes.RejectionReason ?? "Coupon validation failed.");
            }
            discount = couponRes.DiscountAmount;
            appliedCouponId = couponRes.CouponId;
            appliedCode = req.CouponCode.Trim().ToUpperInvariant();
        }

        var taxable = Math.Max(0m, subtotal - discount);
        var taxAmount = taxRateOrFlat > 0m
            ? (taxIsPercent ? decimal.Round(taxable * (taxRateOrFlat / 100m), 2) : decimal.Round(taxRateOrFlat, 2))
            : 0m;

        var total = decimal.Round(taxable + taxAmount, 2);
        var note = unitPrice == 0m ? "Expedition price is On Request; enter custom quote to confirm pricing." : null;
        return new QuoteCalculationResult(currency, unitPrice, subtotal, discount, taxAmount, total, appliedCouponId, appliedCode, note);
    }
}
