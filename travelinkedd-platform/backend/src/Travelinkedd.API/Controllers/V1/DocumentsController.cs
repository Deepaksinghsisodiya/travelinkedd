using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.Operations;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/documents")]
[RequirePermission(PermissionCodes.BookingsView)]
public sealed class DocumentsController(IOperationsAndDocumentsService service) : ControllerBase
{
    [HttpGet("booking/{bookingId:guid}")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<BookingDocumentDto>>>> ByBooking(Guid bookingId, CancellationToken ct = default)
    {
        var items = await service.GetBookingDocumentsAsync(bookingId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<BookingDocumentDto>>.Ok(items));
    }

    [HttpPost("upload")]
    [RequirePermission(PermissionCodes.BookingsUpdate)]
    [RequestSizeLimit(16 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<BookingDocumentDto>>> Upload(
        [FromForm] Guid bookingId,
        [FromForm] string documentType,
        [FromForm] DateTime? expiryDateUtc,
        IFormFile file,
        CancellationToken ct = default)
    {
        await using var stream = file.OpenReadStream();
        var doc = await service.UploadBookingDocumentAsync(bookingId, documentType, file.FileName, file.ContentType, stream, expiryDateUtc, ct);
        return Created($"/api/v1/documents/booking/{bookingId}", ApiResponse<BookingDocumentDto>.Ok(doc, "Private document uploaded."));
    }

    [HttpGet("{documentId:guid}/signed-url")]
    [RequirePermission(PermissionCodes.DocumentsVerify)]
    public async Task<ActionResult<ApiResponse<object>>> SignedUrl(Guid documentId, CancellationToken ct = default)
    {
        var (url, exp) = await service.GetDocumentSignedUrlAsync(documentId, ct);
        return Ok(ApiResponse<object>.Ok(new { signedUrl = url, expiresAtUtc = exp }));
    }

    [HttpPatch("{documentId:guid}/verify")]
    [RequirePermission(PermissionCodes.DocumentsVerify)]
    public async Task<ActionResult<ApiResponse<BookingDocumentDto>>> Verify(
        Guid documentId,
        [FromBody] VerifyDocumentRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.VerifyDocumentAsync(documentId, request, ct);
        return Ok(ApiResponse<BookingDocumentDto>.Ok(updated, "Document verification updated."));
    }
}
