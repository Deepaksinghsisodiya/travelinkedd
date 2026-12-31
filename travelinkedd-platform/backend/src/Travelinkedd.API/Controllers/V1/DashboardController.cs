using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.System;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/dashboard")]
[RequirePermission(PermissionCodes.DashboardView)]
public sealed class DashboardController(IDashboardReportsAndSettingsService service) : ControllerBase
{
    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponse<DashboardSummaryDto>>> Summary(
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] Guid? expeditionId = null,
        [FromQuery] string? currency = null,
        CancellationToken ct = default)
    {
        var summary = await service.GetDashboardSummaryAsync(from, to, expeditionId, currency, ct);
        return Ok(ApiResponse<DashboardSummaryDto>.Ok(summary));
    }

    [HttpGet("search")]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<GlobalSearchHitDto>>>> Search(
        [FromQuery] string q = "",
        CancellationToken ct = default)
    {
        var hits = await service.GlobalSearchAsync(q, ct);
        return Ok(ApiResponse<IReadOnlyCollection<GlobalSearchHitDto>>.Ok(hits));
    }
}
