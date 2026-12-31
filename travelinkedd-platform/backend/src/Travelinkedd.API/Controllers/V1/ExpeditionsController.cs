using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/expeditions")]
[RequirePermission(PermissionCodes.ExpeditionsView)]
public sealed class ExpeditionsController(ICatalogService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<ExpeditionDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string? search = null,
        [FromQuery] Guid? categoryId = null,
        [FromQuery] Guid? destinationId = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetExpeditionsAsync(page, pageSize, search, categoryId, destinationId, ct);
        return Ok(ApiResponse<IReadOnlyCollection<ExpeditionDto>>.Ok(items, meta: meta));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<ExpeditionDto>>> GetById(Guid id, CancellationToken ct = default)
    {
        var exp = await service.GetExpeditionAsync(id, ct);
        return Ok(ApiResponse<ExpeditionDto>.Ok(exp));
    }

    [HttpGet("{id:guid}/versions")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<ExpeditionVersionDto>>>> Versions(Guid id, CancellationToken ct = default)
    {
        var versions = await service.GetExpeditionVersionsAsync(id, ct);
        return Ok(ApiResponse<IReadOnlyCollection<ExpeditionVersionDto>>.Ok(versions));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.ExpeditionsCreate)]
    public async Task<ActionResult<ApiResponse<ExpeditionDto>>> Create(
        [FromBody] UpsertExpeditionRequest request,
        [FromServices] IValidator<UpsertExpeditionRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateExpeditionAsync(request, ct);
        return Created($"/api/v1/expeditions/{created.Id}", ApiResponse<ExpeditionDto>.Ok(created, "Expedition created."));
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<ExpeditionDto>>> Update(
        Guid id,
        [FromBody] UpsertExpeditionRequest request,
        [FromServices] IValidator<UpsertExpeditionRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateExpeditionAsync(id, request, ct);
        return Ok(ApiResponse<ExpeditionDto>.Ok(updated, "Expedition updated."));
    }

    [HttpPost("{id:guid}/duplicate")]
    [RequirePermission(PermissionCodes.ExpeditionsCreate)]
    public async Task<ActionResult<ApiResponse<ExpeditionDto>>> Duplicate(Guid id, CancellationToken ct = default)
    {
        var copy = await service.DuplicateExpeditionAsync(id, ct);
        return Created($"/api/v1/expeditions/{copy.Id}", ApiResponse<ExpeditionDto>.Ok(copy, "Expedition duplicated."));
    }

    [HttpPatch("{id:guid}/status")]
    [RequirePermission(PermissionCodes.ExpeditionsUpdate)]
    public async Task<ActionResult<ApiResponse<ExpeditionDto>>> SetStatus(
        Guid id,
        [FromBody] SetPublicationStatusRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.SetExpeditionStatusAsync(id, request.Status, ct);
        return Ok(ApiResponse<ExpeditionDto>.Ok(updated, "Expedition status updated."));
    }

    [HttpDelete("{id:guid}")]
    [RequirePermission(PermissionCodes.ExpeditionsDelete)]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id, CancellationToken ct = default)
    {
        await service.DeleteExpeditionAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Expedition deleted."));
    }
}
