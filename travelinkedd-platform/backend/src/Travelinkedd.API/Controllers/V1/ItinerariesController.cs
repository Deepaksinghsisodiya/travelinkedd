using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/expeditions/{expeditionId:guid}/itineraries")]
[RequirePermission(PermissionCodes.ExpeditionsView)]
public sealed class ItinerariesController(ICatalogService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<ItineraryDayDto>>>> List(
        Guid expeditionId,
        CancellationToken ct = default)
    {
        var items = await service.GetItinerariesAsync(expeditionId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<ItineraryDayDto>>.Ok(items));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<ItineraryDayDto>>> Create(
        Guid expeditionId,
        [FromBody] UpsertItineraryDayRequest request,
        [FromServices] IValidator<UpsertItineraryDayRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateItineraryDayAsync(expeditionId, request, ct);
        return Created($"/api/v1/expeditions/{expeditionId}/itineraries/{created.Id}", ApiResponse<ItineraryDayDto>.Ok(created, "Itinerary day added."));
    }

    [HttpPut("{dayId:guid}")]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<ItineraryDayDto>>> Update(
        Guid expeditionId,
        Guid dayId,
        [FromBody] UpsertItineraryDayRequest request,
        [FromServices] IValidator<UpsertItineraryDayRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateItineraryDayAsync(expeditionId, dayId, request, ct);
        return Ok(ApiResponse<ItineraryDayDto>.Ok(updated, "Itinerary day updated."));
    }

    [HttpPatch("reorder")]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<object>>> Reorder(
        Guid expeditionId,
        [FromBody] ReorderItinerariesRequest request,
        CancellationToken ct = default)
    {
        await service.ReorderItinerariesAsync(expeditionId, request, ct);
        return Ok(ApiResponse<object>.Ok(new { reordered = true }, "Itinerary days reordered."));
    }

    [HttpPost("{dayId:guid}/duplicate")]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<ItineraryDayDto>>> Duplicate(
        Guid expeditionId,
        Guid dayId,
        CancellationToken ct = default)
    {
        var copy = await service.DuplicateItineraryDayAsync(expeditionId, dayId, ct);
        return Created($"/api/v1/expeditions/{expeditionId}/itineraries/{copy.Id}", ApiResponse<ItineraryDayDto>.Ok(copy, "Itinerary day duplicated."));
    }

    [HttpDelete("{dayId:guid}")]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<object>>> Delete(
        Guid expeditionId,
        Guid dayId,
        CancellationToken ct = default)
    {
        await service.DeleteItineraryDayAsync(expeditionId, dayId, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Itinerary day removed."));
    }
}
