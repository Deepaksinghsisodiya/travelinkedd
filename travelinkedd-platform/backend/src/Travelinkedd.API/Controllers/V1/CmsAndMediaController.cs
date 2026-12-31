using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Cms;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1")]
[Authorize]
public sealed class CmsAndMediaController(
    ICmsAndNotificationService service,
    IApplicationDbContext db,
    IObjectStorageService storage) : ControllerBase
{
    [HttpGet("cms")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CmsEntryDto>>>> ListCms(
        [FromQuery] string? contentType = null,
        CancellationToken ct = default)
    {
        var items = await service.GetCmsEntriesAsync(contentType, ct);
        return Ok(ApiResponse<IReadOnlyCollection<CmsEntryDto>>.Ok(items));
    }

    [HttpPost("cms")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<CmsEntryDto>>> CreateCms(
        [FromBody] UpsertCmsEntryRequest request,
        [FromServices] IValidator<UpsertCmsEntryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateCmsEntryAsync(request, ct);
        return Created($"/api/v1/cms/{created.Id}", ApiResponse<CmsEntryDto>.Ok(created, "CMS entry created."));
    }

    [HttpPut("cms/{id:guid}")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<CmsEntryDto>>> UpdateCms(
        Guid id,
        [FromBody] UpsertCmsEntryRequest request,
        [FromServices] IValidator<UpsertCmsEntryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateCmsEntryAsync(id, request, ct);
        return Ok(ApiResponse<CmsEntryDto>.Ok(updated, "CMS entry updated."));
    }

    [HttpPost("cms/{id:guid}/publish")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<CmsEntryDto>>> PublishCms(Guid id, CancellationToken ct = default)
    {
        var updated = await service.PublishCmsEntryAsync(id, ct);
        return Ok(ApiResponse<CmsEntryDto>.Ok(updated, "CMS entry published."));
    }

    [HttpGet("cms/{id:guid}/versions")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CmsVersionDto>>>> CmsVersions(Guid id, CancellationToken ct = default)
    {
        var versions = await service.GetCmsVersionsAsync(id, ct);
        return Ok(ApiResponse<IReadOnlyCollection<CmsVersionDto>>.Ok(versions));
    }

    [HttpPost("cms/{id:guid}/versions/{versionId:guid}/restore")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<CmsEntryDto>>> RestoreCmsVersion(Guid id, Guid versionId, CancellationToken ct = default)
    {
        var restored = await service.RestoreCmsVersionAsync(id, versionId, ct);
        return Ok(ApiResponse<CmsEntryDto>.Ok(restored, "CMS version restored."));
    }

    [HttpDelete("cms/{id:guid}")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<object>>> DeleteCms(Guid id, CancellationToken ct = default)
    {
        await service.DeleteCmsEntryAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "CMS entry deleted."));
    }

    [HttpGet("media")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<MediaFileDto>>>> ListMedia(
        [FromQuery] string? category = null,
        CancellationToken ct = default)
    {
        var items = await service.GetMediaFilesAsync(category, includePrivate: false, ct);
        return Ok(ApiResponse<IReadOnlyCollection<MediaFileDto>>.Ok(items));
    }

    [HttpPost("media/upload")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    [RequestSizeLimit(16 * 1024 * 1024)]
    public async Task<ActionResult<ApiResponse<object>>> UploadMedia(
        IFormFile file,
        [FromForm] string? category = null,
        [FromForm] string? altText = null,
        CancellationToken ct = default)
    {
        await using var stream = file.OpenReadStream();
        var (saved, isDuplicate) = await service.UploadMediaAsync(file.FileName, file.ContentType, stream, category, altText, isPrivate: false, ct);
        return Created($"/api/v1/media/{saved.Id}", ApiResponse<object>.Ok(new { file = saved, isDuplicate }, isDuplicate ? "Duplicate media asset reused." : "Media uploaded."));
    }

    [HttpGet("media/{id:guid}/signed-url")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<object>>> SignedUrl(Guid id, CancellationToken ct = default)
    {
        var (url, exp) = await service.GetSignedUrlAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { signedUrl = url, expiresAtUtc = exp }));
    }

    [HttpGet("media/{id:guid}/download")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadSigned(
        Guid id,
        [FromQuery] long expires,
        [FromQuery] string sig,
        CancellationToken ct = default)
    {
        if (!storage.ValidateSignedToken(id, expires, sig))
            throw new UnauthorizedDomainException("Signed download link is invalid or expired.");

        var file = await db.MediaFiles.AsNoTracking().FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw new NotFoundException("MediaFile", id);
        var stream = await storage.OpenObjectAsync(file.StorageKey, ct)
            ?? throw new NotFoundException("MediaObject", file.StorageKey);
        return File(stream, file.ContentType, file.FileName);
    }

    [HttpDelete("media/{id:guid}")]
    [RequirePermission(PermissionCodes.CmsPublish)]
    public async Task<ActionResult<ApiResponse<object>>> DeleteMedia(Guid id, CancellationToken ct = default)
    {
        await service.DeleteMediaAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Media deleted."));
    }

    [HttpGet("notifications/templates")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<NotificationTemplateDto>>>> ListTemplates(CancellationToken ct = default)
    {
        var items = await service.GetTemplatesAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<NotificationTemplateDto>>.Ok(items));
    }

    [HttpPut("notifications/templates/{id:guid}")]
    [RequirePermission(PermissionCodes.SettingsManage)]
    public async Task<ActionResult<ApiResponse<NotificationTemplateDto>>> UpdateTemplate(
        Guid id,
        [FromBody] UpsertNotificationTemplateRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.UpdateTemplateAsync(id, request, ct);
        return Ok(ApiResponse<NotificationTemplateDto>.Ok(updated, "Template updated."));
    }

    [HttpPost("notifications/templates/{id:guid}/test")]
    public async Task<ActionResult<ApiResponse<NotificationRecordDto>>> TestTemplate(
        Guid id,
        [FromBody] TestNotificationRequest request,
        CancellationToken ct = default)
    {
        var sent = await service.SendTestNotificationAsync(id, request, ct);
        return Ok(ApiResponse<NotificationRecordDto>.Ok(sent, "Test notification queued."));
    }

    [HttpGet("notifications/history")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<NotificationRecordDto>>>> History(CancellationToken ct = default)
    {
        var items = await service.GetNotificationHistoryAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<NotificationRecordDto>>.Ok(items));
    }
}
