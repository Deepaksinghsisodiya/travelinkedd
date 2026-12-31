using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/destinations")]
[Authorize]
public sealed class DestinationsController(ICatalogService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<DestinationDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetDestinationsAsync(page, pageSize, search, ct);
        return Ok(ApiResponse<IReadOnlyCollection<DestinationDto>>.Ok(items, meta: meta));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.DestinationsManage)]
    public async Task<ActionResult<ApiResponse<DestinationDto>>> Create(
        [FromBody] UpsertDestinationRequest request,
        [FromServices] IValidator<UpsertDestinationRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateDestinationAsync(request, ct);
        return Created($"/api/v1/destinations/{created.Id}", ApiResponse<DestinationDto>.Ok(created, "Destination created."));
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(PermissionCodes.DestinationsManage)]
    public async Task<ActionResult<ApiResponse<DestinationDto>>> Update(
        Guid id,
        [FromBody] UpsertDestinationRequest request,
        [FromServices] IValidator<UpsertDestinationRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateDestinationAsync(id, request, ct);
        return Ok(ApiResponse<DestinationDto>.Ok(updated, "Destination updated."));
    }

    [HttpDelete("{id:guid}")]
    [RequirePermission(PermissionCodes.DestinationsManage)]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id, CancellationToken ct = default)
    {
        await service.DeleteDestinationAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Destination deleted."));
    }
}
