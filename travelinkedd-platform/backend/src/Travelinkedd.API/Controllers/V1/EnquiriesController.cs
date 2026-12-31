using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/enquiries")]
[RequirePermission(PermissionCodes.EnquiriesManage)]
public sealed class EnquiriesController(ICustomerAndCrmService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<EnquiryDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] EnquiryStage? stage = null,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetEnquiriesAsync(page, pageSize, stage, search, ct);
        return Ok(ApiResponse<IReadOnlyCollection<EnquiryDto>>.Ok(items, meta: meta));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<EnquiryDto>>> Create(
        [FromBody] UpsertEnquiryRequest request,
        [FromServices] IValidator<UpsertEnquiryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateEnquiryAsync(request, ct);
        return Created($"/api/v1/enquiries/{created.Id}", ApiResponse<EnquiryDto>.Ok(created, "Enquiry created."));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ApiResponse<EnquiryDto>>> Update(
        Guid id,
        [FromBody] UpsertEnquiryRequest request,
        [FromServices] IValidator<UpsertEnquiryRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateEnquiryAsync(id, request, ct);
        return Ok(ApiResponse<EnquiryDto>.Ok(updated, "Enquiry updated."));
    }

    [HttpPatch("{id:guid}/stage")]
    public async Task<ActionResult<ApiResponse<EnquiryDto>>> SetStage(
        Guid id,
        [FromBody] SetEnquiryStageRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.SetEnquiryStageAsync(id, request, ct);
        return Ok(ApiResponse<EnquiryDto>.Ok(updated, "Enquiry stage updated."));
    }

    [HttpGet("{id:guid}/activities")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<EnquiryActivityDto>>>> ListActivities(
        Guid id,
        CancellationToken ct = default)
    {
        var items = await service.GetEnquiryActivitiesAsync(id, ct);
        return Ok(ApiResponse<IReadOnlyCollection<EnquiryActivityDto>>.Ok(items));
    }

    [HttpPost("{id:guid}/activities")]
    public async Task<ActionResult<ApiResponse<EnquiryActivityDto>>> AddActivity(
        Guid id,
        [FromBody] AddEnquiryActivityRequest request,
        CancellationToken ct = default)
    {
        var added = await service.AddEnquiryActivityAsync(id, request, ct);
        return Created($"/api/v1/enquiries/{id}/activities", ApiResponse<EnquiryActivityDto>.Ok(added, "Activity logged."));
    }

    [HttpPost("{id:guid}/convert-to-booking")]
    [RequirePermission(PermissionCodes.BookingsCreate)]
    public async Task<ActionResult<ApiResponse<BookingDto>>> ConvertToBooking(
        Guid id,
        [FromBody] ConvertEnquiryToBookingRequest request,
        CancellationToken ct = default)
    {
        var booking = await service.ConvertEnquiryToBookingAsync(id, request, ct);
        return Created($"/api/v1/bookings/{booking.Id}", ApiResponse<BookingDto>.Ok(booking, "Enquiry converted to booking."));
    }
}
