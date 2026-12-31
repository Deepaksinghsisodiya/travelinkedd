using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.Finance;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1")]
[Authorize]
public sealed class PricingAndCouponsController(IPricingAndCouponService service) : ControllerBase
{
    [HttpGet("pricing/rules")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PricingRuleDto>>>> ListRules(
        [FromQuery] Guid? expeditionId = null,
        CancellationToken ct = default)
    {
        var items = await service.GetPricingRulesAsync(expeditionId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<PricingRuleDto>>.Ok(items));
    }

    [HttpPost("pricing/rules")]
    [RequirePermission(PermissionCodes.PricingManage)]
    public async Task<ActionResult<ApiResponse<PricingRuleDto>>> CreateRule(
        [FromBody] UpsertPricingRuleRequest request,
        [FromServices] IValidator<UpsertPricingRuleRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreatePricingRuleAsync(request, ct);
        return Created($"/api/v1/pricing/rules/{created.Id}", ApiResponse<PricingRuleDto>.Ok(created, "Pricing rule created."));
    }

    [HttpPut("pricing/rules/{id:guid}")]
    [RequirePermission(PermissionCodes.PricingManage)]
    public async Task<ActionResult<ApiResponse<PricingRuleDto>>> UpdateRule(
        Guid id,
        [FromBody] UpsertPricingRuleRequest request,
        [FromServices] IValidator<UpsertPricingRuleRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdatePricingRuleAsync(id, request, ct);
        return Ok(ApiResponse<PricingRuleDto>.Ok(updated, "Pricing rule updated."));
    }

    [HttpDelete("pricing/rules/{id:guid}")]
    [RequirePermission(PermissionCodes.PricingManage)]
    public async Task<ActionResult<ApiResponse<object>>> DeleteRule(Guid id, CancellationToken ct = default)
    {
        await service.DeletePricingRuleAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Pricing rule deleted."));
    }

    [HttpPost("pricing/calculate")]
    public async Task<ActionResult<ApiResponse<QuoteCalculationResult>>> CalculateQuote(
        [FromBody] QuoteCalculationRequest request,
        CancellationToken ct = default)
    {
        var quote = await service.CalculateQuoteAsync(request, ct);
        return Ok(ApiResponse<QuoteCalculationResult>.Ok(quote));
    }

    [HttpGet("coupons")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CouponDto>>>> ListCoupons(CancellationToken ct = default)
    {
        var items = await service.GetCouponsAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<CouponDto>>.Ok(items));
    }

    [HttpPost("coupons")]
    [RequirePermission(PermissionCodes.PricingManage)]
    public async Task<ActionResult<ApiResponse<CouponDto>>> CreateCoupon(
        [FromBody] UpsertCouponRequest request,
        [FromServices] IValidator<UpsertCouponRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateCouponAsync(request, ct);
        return Created($"/api/v1/coupons/{created.Id}", ApiResponse<CouponDto>.Ok(created, "Coupon created."));
    }

    [HttpPut("coupons/{id:guid}")]
    [RequirePermission(PermissionCodes.PricingManage)]
    public async Task<ActionResult<ApiResponse<CouponDto>>> UpdateCoupon(
        Guid id,
        [FromBody] UpsertCouponRequest request,
        [FromServices] IValidator<UpsertCouponRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateCouponAsync(id, request, ct);
        return Ok(ApiResponse<CouponDto>.Ok(updated, "Coupon updated."));
    }

    [HttpDelete("coupons/{id:guid}")]
    [RequirePermission(PermissionCodes.PricingManage)]
    public async Task<ActionResult<ApiResponse<object>>> DeleteCoupon(Guid id, CancellationToken ct = default)
    {
        await service.DeleteCouponAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Coupon deleted."));
    }

    [HttpPost("coupons/validate")]
    public async Task<ActionResult<ApiResponse<ValidateCouponResult>>> ValidateCoupon(
        [FromBody] ValidateCouponRequest request,
        CancellationToken ct = default)
    {
        var result = await service.ValidateCouponAsync(request, ct);
        return Ok(ApiResponse<ValidateCouponResult>.Ok(result));
    }
}
