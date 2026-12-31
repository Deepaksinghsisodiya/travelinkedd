using System.Text;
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
public sealed class PaymentsAndRefundsController(IPaymentAndRefundService service) : ControllerBase
{
    [HttpGet("payments")]
    [RequirePermission(PermissionCodes.PaymentsView)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PaymentDto>>>> ListPayments(
        [FromQuery] Guid? bookingId = null,
        CancellationToken ct = default)
    {
        var items = await service.GetPaymentsAsync(bookingId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<PaymentDto>>.Ok(items));
    }

    [HttpPost("payments/manual")]
    [RequirePermission(PermissionCodes.PaymentsRecord)]
    public async Task<ActionResult<ApiResponse<PaymentDto>>> RecordManualPayment(
        [FromBody] RecordManualPaymentRequest request,
        [FromServices] IValidator<RecordManualPaymentRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var payment = await service.RecordManualPaymentAsync(request, ct);
        return Created($"/api/v1/payments/{payment.Id}", ApiResponse<PaymentDto>.Ok(payment, "Payment recorded."));
    }

    [HttpPost("payments/initiate")]
    [RequirePermission(PermissionCodes.PaymentsRecord)]
    public async Task<ActionResult<ApiResponse<object>>> InitiateGatewayPayment(
        [FromBody] InitiatePaymentRequest request,
        CancellationToken ct = default)
    {
        var res = await service.InitiateGatewayPaymentAsync(request, ct);
        return Ok(ApiResponse<object>.Ok(res, "Gateway payment initiated."));
    }

    [HttpPost("payments/webhook/{provider}")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<object>>> Webhook(string provider, CancellationToken ct = default)
    {
        using var reader = new StreamReader(Request.Body, Encoding.UTF8);
        var rawPayload = await reader.ReadToEndAsync(ct);
        var sig = Request.Headers["X-Webhook-Signature"].ToString();
        await service.ProcessWebhookAsync(provider, rawPayload, sig, ct);
        return Ok(ApiResponse<object>.Ok(new { processed = true }));
    }

    [HttpGet("refunds")]
    [RequirePermission(PermissionCodes.PaymentsView)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<RefundRequestDto>>>> ListRefunds(
        [FromQuery] Guid? bookingId = null,
        CancellationToken ct = default)
    {
        var items = await service.GetRefundsAsync(bookingId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<RefundRequestDto>>.Ok(items));
    }

    [HttpPost("refunds/request")]
    [RequirePermission(PermissionCodes.BookingsCancel)]
    public async Task<ActionResult<ApiResponse<RefundRequestDto>>> RequestRefund(
        [FromBody] CreateRefundRequest request,
        [FromServices] IValidator<CreateRefundRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateRefundRequestAsync(request, ct);
        return Created($"/api/v1/refunds/{created.Id}", ApiResponse<RefundRequestDto>.Ok(created, "Refund request logged for approval."));
    }

    [HttpPost("refunds/{id:guid}/approve")]
    [RequirePermission(PermissionCodes.RefundsApprove)]
    public async Task<ActionResult<ApiResponse<RefundRequestDto>>> ApproveRefund(Guid id, CancellationToken ct = default)
    {
        var updated = await service.ApproveRefundAsync(id, ct);
        return Ok(ApiResponse<RefundRequestDto>.Ok(updated, "Refund approved."));
    }

    [HttpPost("refunds/{id:guid}/initiate")]
    [RequirePermission(PermissionCodes.RefundsApprove)]
    public async Task<ActionResult<ApiResponse<RefundRequestDto>>> InitiateRefund(Guid id, CancellationToken ct = default)
    {
        var updated = await service.InitiateRefundAsync(id, ct);
        return Ok(ApiResponse<RefundRequestDto>.Ok(updated, "Refund dispatched to provider; awaiting settlement confirmation."));
    }

    [HttpPost("refunds/{id:guid}/reconcile")]
    [RequirePermission(PermissionCodes.RefundsApprove)]
    public async Task<ActionResult<ApiResponse<RefundRequestDto>>> ReconcileRefund(
        Guid id,
        [FromBody] ConfirmRefundSettlementRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.ReconcileRefundAsync(id, request, ct);
        return Ok(ApiResponse<RefundRequestDto>.Ok(updated, "Refund reconciled with settlement confirmation."));
    }

    [HttpGet("invoices")]
    [RequirePermission(PermissionCodes.PaymentsView)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<InvoiceDto>>>> ListInvoices(
        [FromQuery] Guid? bookingId = null,
        CancellationToken ct = default)
    {
        var items = await service.GetInvoicesAsync(bookingId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<InvoiceDto>>.Ok(items));
    }

    [HttpGet("invoices/{id:guid}/pdf")]
    [RequirePermission(PermissionCodes.PaymentsView)]
    public async Task<IActionResult> DownloadInvoicePdf(Guid id, CancellationToken ct = default)
    {
        var (bytes, fileName) = await service.GenerateInvoicePdfAsync(id, ct);
        return File(bytes, "application/pdf", fileName);
    }

    [HttpGet("finance/summary")]
    [RequirePermission(PermissionCodes.PaymentsView)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CurrencyFinanceSummary>>>> FinanceSummary(CancellationToken ct = default)
    {
        var items = await service.GetFinanceSummaryAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<CurrencyFinanceSummary>>.Ok(items));
    }
}
