using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.Operations;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1")]
[RequirePermission(PermissionCodes.OperationsManage)]
public sealed class OperationsAndTeamController(IOperationsAndDocumentsService service) : ControllerBase
{
    [HttpGet("team")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<EmployeeDto>>>> ListTeam(CancellationToken ct = default)
    {
        var items = await service.GetEmployeesAsync(ct);
        return Ok(ApiResponse<IReadOnlyCollection<EmployeeDto>>.Ok(items));
    }

    [HttpPost("team")]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> CreateMember(
        [FromBody] UpsertEmployeeRequest request,
        CancellationToken ct = default)
    {
        var created = await service.CreateEmployeeAsync(request, ct);
        return Created($"/api/v1/team/{created.Id}", ApiResponse<EmployeeDto>.Ok(created, "Team member created."));
    }

    [HttpPut("team/{id:guid}")]
    public async Task<ActionResult<ApiResponse<EmployeeDto>>> UpdateMember(
        Guid id,
        [FromBody] UpsertEmployeeRequest request,
        CancellationToken ct = default)
    {
        var updated = await service.UpdateEmployeeAsync(id, request, ct);
        return Ok(ApiResponse<EmployeeDto>.Ok(updated, "Team member updated."));
    }

    [HttpDelete("team/{id:guid}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteMember(Guid id, CancellationToken ct = default)
    {
        await service.DeleteEmployeeAsync(id, ct);
        return Ok(ApiResponse<object>.Ok(new { deleted = true }, "Team member removed."));
    }

    [HttpGet("operations/departures/{departureId:guid}/manifest")]
    public async Task<ActionResult<ApiResponse<DepartureManifestDto>>> Manifest(Guid departureId, CancellationToken ct = default)
    {
        var manifest = await service.GetDepartureManifestAsync(departureId, ct);
        return Ok(ApiResponse<DepartureManifestDto>.Ok(manifest));
    }

    [HttpPost("operations/departures/{departureId:guid}/assign")]
    public async Task<ActionResult<ApiResponse<OperationAssignmentDto>>> AssignLeader(
        Guid departureId,
        [FromBody] AssignOperationRequest request,
        CancellationToken ct = default)
    {
        var created = await service.AssignToDepartureAsync(departureId, request, ct);
        return Created($"/api/v1/operations/departures/{departureId}/manifest", ApiResponse<OperationAssignmentDto>.Ok(created, "Assignment added."));
    }

    [HttpPost("operations/departures/{departureId:guid}/checklists")]
    public async Task<ActionResult<ApiResponse<ChecklistItemDto>>> AddChecklist(
        Guid departureId,
        [FromBody] CreateChecklistItemRequest request,
        CancellationToken ct = default)
    {
        var created = await service.AddChecklistItemAsync(departureId, request, ct);
        return Created($"/api/v1/operations/departures/{departureId}/manifest", ApiResponse<ChecklistItemDto>.Ok(created, "Checklist item added."));
    }

    [HttpPatch("operations/checklists/{checklistId:guid}/toggle")]
    public async Task<ActionResult<ApiResponse<ChecklistItemDto>>> ToggleChecklist(Guid checklistId, CancellationToken ct = default)
    {
        var updated = await service.ToggleChecklistItemAsync(checklistId, ct);
        return Ok(ApiResponse<ChecklistItemDto>.Ok(updated));
    }
}
