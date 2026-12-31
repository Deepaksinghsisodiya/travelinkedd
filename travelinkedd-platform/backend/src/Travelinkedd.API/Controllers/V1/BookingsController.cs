using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/bookings")]
[RequirePermission(PermissionCodes.BookingsView)]
public sealed class BookingsController(IBookingService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<BookingDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] BookingStatus? status = null,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetBookingsAsync(page, pageSize, status, search, ct);
        return Ok(ApiResponse<IReadOnlyCollection<BookingDto>>.Ok(items, meta: meta));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<BookingDto>>> GetById(Guid id, CancellationToken ct = default)
    {
        var booking = await service.GetBookingAsync(id, ct);
        return Ok(ApiResponse<BookingDto>.Ok(booking));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.BookingsCreate)]
    public async Task<ActionResult<ApiResponse<BookingDto>>> Create(
        [FromBody] CreateBookingRequest request,
        [FromServices] IValidator<CreateBookingRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateBookingAsync(request, ct);
        return Created($"/api/v1/bookings/{created.Id}", ApiResponse<BookingDto>.Ok(created, "Booking created with seat hold."));
    }

    [HttpPatch("{id:guid}/status")]
    [RequirePermission(PermissionCodes.BookingsUpdate)]
    public async Task<ActionResult<ApiResponse<BookingDto>>> TransitionStatus(
        Guid id,
        [FromBody] TransitionBookingStatusRequest request,
        CancellationToken ct = default)
    {
        if (request.TargetStatus == BookingStatus.Cancelled &&
            !User.HasClaim("permission", PermissionCodes.BookingsCancel))
        {
            return Forbid();
        }

        var updated = await service.TransitionStatusAsync(id, request, ct);
        return Ok(ApiResponse<BookingDto>.Ok(updated, "Booking status transitioned."));
    }

    [HttpPost("{id:guid}/participants")]
    [RequirePermission(PermissionCodes.BookingsUpdate)]
    public async Task<ActionResult<ApiResponse<BookingDto>>> AddParticipant(
        Guid id,
        [FromBody] UpsertParticipantRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.AddParticipantAsync(id, request, ct);
        return Ok(ApiResponse<BookingDto>.Ok(updated, "Participant added."));
    }

    [HttpGet("{id:guid}/timeline")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<BookingStatusHistoryDto>>>> Timeline(
        Guid id,
        CancellationToken ct = default)
    {
        var items = await service.GetTimelineAsync(id, ct);
        return Ok(ApiResponse<IReadOnlyCollection<BookingStatusHistoryDto>>.Ok(items));
    }
}
