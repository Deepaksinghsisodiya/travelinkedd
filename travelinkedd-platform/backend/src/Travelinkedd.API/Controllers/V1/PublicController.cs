using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Public;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/public")]
[AllowAnonymous]
public sealed class PublicController(
    IPublicPortalService service,
    IApplicationDbContext db,
    IObjectStorageService storage) : ControllerBase
{
    [HttpGet("categories")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PublicCategoryDto>>>> Categories(CancellationToken ct = default)
    {
        var items = await service.GetPublishedCategoriesAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<PublicCategoryDto>>.Ok(items));
    }

    [HttpGet("media/{id:guid}")]
    public async Task<IActionResult> PublicMedia(Guid id, CancellationToken ct = default)
    {
        var file = await db.MediaFiles.AsNoTracking()
            .FirstOrDefaultAsync(m => m.Id == id && !m.IsPrivate, ct)
            ?? throw new NotFoundException("MediaFile", id);
        var stream = await storage.OpenObjectAsync(file.StorageKey, ct)
            ?? throw new NotFoundException("MediaObject", file.StorageKey);
        Response.Headers.CacheControl = "public, max-age=31536000";
        return File(stream, file.ContentType);
    }
    [HttpGet("destinations")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PublicDestinationDto>>>> Destinations(CancellationToken ct = default)
    {
        var items = await service.GetPublishedDestinationsAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<PublicDestinationDto>>.Ok(items));
    }

    [HttpGet("destinations/{slug}")]
    public async Task<ActionResult<ApiResponse<PublicDestinationDto>>> DestinationBySlug(string slug, CancellationToken ct = default)
    {
        var item = await service.GetPublishedDestinationBySlugAsync(slug, ct);
        return Ok(ApiResponse<PublicDestinationDto>.Ok(item));
    }

    [HttpGet("expeditions")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PublicExpeditionSummaryDto>>>> Expeditions(
        [FromQuery] string? category = null,
        [FromQuery] string? destination = null,
        CancellationToken ct = default)
    {
        var items = await service.GetPublishedExpeditionsAsync(category, destination, ct);
        return Ok(ApiResponse<IReadOnlyCollection<PublicExpeditionSummaryDto>>.Ok(items));
    }

    [HttpGet("expeditions/{slug}")]
    public async Task<ActionResult<ApiResponse<PublicExpeditionDetailDto>>> ExpeditionBySlug(string slug, CancellationToken ct = default)
    {
        var item = await service.GetPublishedExpeditionBySlugAsync(slug, ct);
        return Ok(ApiResponse<PublicExpeditionDetailDto>.Ok(item));
    }

    [HttpGet("upcoming-tours")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PublicUpcomingTourDto>>>> UpcomingTours(CancellationToken ct = default)
    {
        var items = await service.GetUpcomingDeparturesAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<PublicUpcomingTourDto>>.Ok(items));
    }

    [HttpGet("cms/{contentType}")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<PublicCmsEntryDto>>>> CmsEntries(string contentType, CancellationToken ct = default)
    {
        var items = await service.GetPublishedCmsAsync(contentType, ct);
        return Ok(ApiResponse<IReadOnlyCollection<PublicCmsEntryDto>>.Ok(items));
    }

    [HttpGet("site-config")]
    public async Task<ActionResult<ApiResponse<PublicSiteConfigDto>>> SiteConfig(CancellationToken ct = default)
    {
        var config = await service.GetSiteConfigAsync(ct);
        return Ok(ApiResponse<PublicSiteConfigDto>.Ok(config));
    }

    [HttpPost("enquiries")]
    [EnableRateLimiting("public-form")]
    public async Task<ActionResult<ApiResponse<PublicSubmissionResponse>>> SubmitEnquiry(
        [FromBody] PublicEnquiryRequest request,
        [FromServices] IValidator<PublicEnquiryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var res = await service.SubmitEnquiryAsync(request, ct);
        return Created($"/api/v1/public/enquiries", ApiResponse<PublicSubmissionResponse>.Ok(res, res.Message));
    }

    [HttpPost("bookings/request")]
    [EnableRateLimiting("public-form")]
    public async Task<ActionResult<ApiResponse<PublicSubmissionResponse>>> SubmitBookingRequest(
        [FromBody] PublicBookingRequest request,
        [FromServices] IValidator<PublicBookingRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var res = await service.SubmitBookingRequestAsync(request, ct);
        return Created($"/api/v1/public/bookings/request", ApiResponse<PublicSubmissionResponse>.Ok(res, res.Message));
    }

    [HttpPost("newsletter")]
    [EnableRateLimiting("public-form")]
    public async Task<ActionResult<ApiResponse<object>>> SubscribeNewsletter(
        [FromBody] PublicNewsletterRequest request,
        [FromServices] IValidator<PublicNewsletterRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var res = await service.SubscribeNewsletterAsync(request, ct);
        return Ok(ApiResponse<object>.Ok(res, "Subscribed to Travelinkedd dispatches."));
    }
}
