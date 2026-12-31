using Microsoft.AspNetCore.Mvc;
using Travelinkedd.API.Security;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Application.Common.Security;
using Travelinkedd.Application.System;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1")]
public sealed class ReportsAuditAndSettingsController(IDashboardReportsAndSettingsService service) : ControllerBase
{
    public sealed record CsvImportRequest(string CsvText);

    [HttpGet("reports/{reportType}")]
    [RequirePermission(PermissionCodes.ReportsExport)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<ReportRowDto>>>> GetReport(string reportType, CancellationToken ct = default)
    {
        var rows = await service.GetReportAsync(reportType, ct);
        return Ok(ApiResponse<IReadOnlyCollection<ReportRowDto>>.Ok(rows));
    }

    [HttpGet("reports/{reportType}/export")]
    [RequirePermission(PermissionCodes.ReportsExport)]
    public async Task<IActionResult> ExportReport(
        string reportType,
        [FromQuery] string format = "csv",
        CancellationToken ct = default)
    {
        var (bytes, contentType, fileName) = await service.ExportReportAsync(reportType, format, ct);
        return File(bytes, contentType, fileName);
    }

    [HttpGet("audit-logs")]
    [RequirePermission(PermissionCodes.AuditLogsView)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<AuditLogDto>>>> AuditLogs(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 30,
        [FromQuery] string? module = null,
        CancellationToken ct = default)
    {
        var (items, meta) = await service.GetAuditLogsAsync(page, pageSize, module, ct);
        return Ok(ApiResponse<IReadOnlyCollection<AuditLogDto>>.Ok(items, meta: meta));
    }

    [HttpGet("settings")]
    [RequirePermission(PermissionCodes.SettingsManage)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<SystemSettingDto>>>> Settings(
        [FromQuery] string? section = null,
        CancellationToken ct = default)
    {
        var items = await service.GetSettingsAsync(section, ct);
        return Ok(ApiResponse<IReadOnlyCollection<SystemSettingDto>>.Ok(items));
    }

    [HttpPut("settings")]
    [RequirePermission(PermissionCodes.SettingsManage)]
    public async Task<ActionResult<ApiResponse<SystemSettingDto>>> UpsertSetting(
        [FromBody] UpsertSettingRequest request,
        CancellationToken ct = default)
    {
        var saved = await service.UpsertSettingAsync(request, ct);
        return Ok(ApiResponse<SystemSettingDto>.Ok(saved, "Setting saved."));
    }

    [HttpPost("imports/customers/preview")]
    [RequirePermission(PermissionCodes.BookingsCreate)]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<CustomerImportPreviewRow>>>> PreviewCustomerImport(
        [FromBody] CsvImportRequest request,
        CancellationToken ct = default)
    {
        var preview = await service.PreviewCustomerImportAsync(request.CsvText, ct);
        return Ok(ApiResponse<IReadOnlyCollection<CustomerImportPreviewRow>>.Ok(preview));
    }

    [HttpPost("imports/customers/commit")]
    [RequirePermission(PermissionCodes.BookingsCreate)]
    public async Task<ActionResult<ApiResponse<object>>> CommitCustomerImport(
        [FromBody] CsvImportRequest request,
        CancellationToken ct = default)
    {
        var count = await service.CommitCustomerImportAsync(request.CsvText, ct);
        return Ok(ApiResponse<object>.Ok(new { importedCount = count }, $"{count} customers imported."));
    }
}
