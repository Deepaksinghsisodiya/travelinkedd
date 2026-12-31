using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/departures")]
[RequirePermission(PermissionCodes.ExpeditionsView)]
public sealed class DeparturesController(ICatalogService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<DepartureDto>>>> List(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] Guid? expeditionId = null,
        [FromQuery] DepartureStatus? status = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetDeparturesAsync(page, pageSize, expeditionId, status, ct);
        return Ok(ApiResponse<IReadOnlyCollection<DepartureDto>>.Ok(items, meta: meta));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ApiResponse<DepartureDto>>> GetById(Guid id, CancellationToken ct = default)
    {
        var item = await service.GetDepartureAsync(id, ct);
        return Ok(ApiResponse<DepartureDto>.Ok(item));
    }

    [HttpGet("{id:guid}/availability-history")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<DepartureCapacityHistoryDto>>>> History(
        Guid id,
        CancellationToken ct = default)
    {
        var history = await service.GetDepartureAvailabilityHistoryAsync(id, ct);
        return Ok(ApiResponse<IReadOnlyCollection<DepartureCapacityHistoryDto>>.Ok(history));
    }

    [HttpPost]
    [RequirePermission(PermissionCodes.DeparturesManage)]
    public async Task<ActionResult<ApiResponse<DepartureDto>>> Create(
        [FromBody] UpsertDepartureRequest request,
        [FromServices] IValidator<UpsertDepartureRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var created = await service.CreateDepartureAsync(request, ct);
        return Created($"/api/v1/departures/{created.Id}", ApiResponse<DepartureDto>.Ok(created, "Departure scheduled."));
    }

    [HttpPut("{id:guid}")]
    [RequirePermission(PermissionCodes.DeparturesManage)]
    public async Task<ActionResult<ApiResponse<DepartureDto>>> Update(
        Guid id,
        [FromBody] UpsertDepartureRequest request,
        [FromServices] IValidator<UpsertDepartureRequest> validator,
        CancellationToken ct = default)
    {
        await validator.ValidateAndThrowAsync(request, ct);
        var updated = await service.UpdateDepartureAsync(id, request, ct);
        return Ok(ApiResponse<DepartureDto>.Ok(updated, "Departure updated."));
    }

    [HttpPatch("{id:guid}/status")]
    [RequirePermission(PermissionCodes.DeparturesManage)]
    public async Task<ActionResult<ApiResponse<DepartureDto>>> SetStatus(
        Guid id,
        [FromBody] SetDepartureStatusRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.SetDepartureStatusAsync(id, request.Status, ct);
        return Ok(ApiResponse<DepartureDto>.Ok(updated, "Departure status updated."));
    }

    [HttpDelete("{id:guid}")]
    [RequirePermission(PermissionCodes.DeparturesManage)]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id, CancellationToken ct = default)
    {
        await service.DeleteDepartureAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Departure deleted."));
    }
}
