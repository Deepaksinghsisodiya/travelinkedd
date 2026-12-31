using System.Text;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.System;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Application.System;

public sealed record MonthlyMetricPoint(string Month, int BookingsCount, decimal CollectedRevenue);
public sealed record PopularExpeditionPoint(string ExpeditionName, int BookingsCount);

public sealed record DashboardSummaryDto(
    int TotalBookings,
    int ConfirmedBookings,
    int PendingBookings,
    int TotalCustomers,
    int NewEnquiries,
    int UpcomingDepartures,
    int AvailableSeats,
    int PendingDocuments,
    IReadOnlyCollection<Finance.CurrencyFinanceSummary> CurrencyFinancials,
    IReadOnlyCollection<MonthlyMetricPoint> MonthlySeries,
    IReadOnlyCollection<PopularExpeditionPoint> TopExpeditions);

public sealed record AuditLogDto(
    Guid Id,
    Guid? UserId,
    string? IpAddress,
    string Action,
    string Module,
    string? EntityName,
    string? EntityId,
    string? BeforeValuesJson,
    string? AfterValuesJson,
    string? CorrelationId,
    DateTime CreatedAtUtc);

public sealed record GlobalSearchHitDto(string Module, Guid Id, string Title, string Subtitle, string Route);

public sealed record SystemSettingDto(Guid Id, string Section, string Key, string Value, bool IsSecret, string? Description);
public sealed record UpsertSettingRequest(string Section, string Key, string Value, bool IsSecret, string? Description);

public sealed record ReportRowDto(string Label, string MetricA, string MetricB, string MetricC);
public sealed record CustomerImportPreviewRow(int RowNumber, string FullName, string Email, string? Phone, string? Country, bool IsValid, string? Error);

public interface IDashboardReportsAndSettingsService
{
    Task<DashboardSummaryDto> GetDashboardSummaryAsync(DateTime? from, DateTime? to, Guid? expeditionId, string? currency, CancellationToken ct);
    Task<IReadOnlyCollection<GlobalSearchHitDto>> GlobalSearchAsync(string query, CancellationToken ct);
    Task<IReadOnlyCollection<ReportRowDto>> GetReportAsync(string reportType, CancellationToken ct);
    Task<(byte[] Bytes, string ContentType, string FileName)> ExportReportAsync(string reportType, string format, CancellationToken ct);
    Task<(IReadOnlyCollection<AuditLogDto> Items, PaginationMeta Meta)> GetAuditLogsAsync(int page, int pageSize, string? module, CancellationToken ct);
    Task<IReadOnlyCollection<SystemSettingDto>> GetSettingsAsync(string? section, CancellationToken ct);
    Task<SystemSettingDto> UpsertSettingAsync(UpsertSettingRequest req, CancellationToken ct);
    Task<IReadOnlyCollection<CustomerImportPreviewRow>> PreviewCustomerImportAsync(string csvText, CancellationToken ct);
    Task<int> CommitCustomerImportAsync(string csvText, CancellationToken ct);
}

public sealed class DashboardReportsAndSettingsService(
    IApplicationDbContext db,
    IDateTimeProvider clock,
    IAuditLogger audit) : IDashboardReportsAndSettingsService
{
    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(
        DateTime? from, DateTime? to, Guid? expeditionId, string? currency, CancellationToken ct)
    {
        var bQuery = db.Bookings.AsNoTracking().Include(b => b.Expedition).AsQueryable();
        if (from.HasValue) bQuery = bQuery.Where(b => b.CreatedAtUtc >= from.Value);
        if (to.HasValue) bQuery = bQuery.Where(b => b.CreatedAtUtc <= to.Value);
        if (expeditionId.HasValue) bQuery = bQuery.Where(b => b.ExpeditionId == expeditionId.Value);
        if (!string.IsNullOrWhiteSpace(currency)) bQuery = bQuery.Where(b => b.Currency == currency.ToUpperInvariant());

        var bookings = await bQuery.ToListAsync(ct);
        var departures = await db.DepartureSchedules.AsNoTracking()
            .Where(d => d.StartDateUtc >= clock.UtcNow && d.Status != DepartureStatus.Cancelled)
            .ToListAsync(ct);

        var financials = bookings
            .Where(b => b.Status != BookingStatus.Cancelled && b.Status != BookingStatus.Failed)
            .GroupBy(b => b.Currency)
            .Select(g => new Finance.CurrencyFinanceSummary(
                g.Key,
                g.Sum(x => x.TotalAmount),
                g.Sum(x => x.PaidAmount),
                g.Sum(x => Math.Max(0m, x.TotalAmount - x.PaidAmount)),
                g.Sum(x => x.RefundedAmount)))
            .ToList();

        var monthly = bookings
            .GroupBy(b => b.CreatedAtUtc.ToString("yyyy-MM"))
            .OrderBy(g => g.Key)
            .Select(g => new MonthlyMetricPoint(g.Key, g.Count(), g.Sum(x => x.PaidAmount)))
            .ToList();

        var topExp = bookings
            .GroupBy(b => b.Expedition?.Name ?? "Removed Expedition")
            .Select(g => new PopularExpeditionPoint(g.Key, g.Count()))
            .OrderByDescending(p => p.BookingsCount)
            .Take(5)
            .ToList();

        return new DashboardSummaryDto(
            bookings.Count,
            bookings.Count(b => b.Status is BookingStatus.Confirmed or BookingStatus.ReadyForExpedition or BookingStatus.Completed),
            bookings.Count(b => b.Status is BookingStatus.Pending or BookingStatus.AwaitingPayment or BookingStatus.PartiallyPaid),
            await db.Customers.CountAsync(ct),
            await db.Enquiries.CountAsync(e => e.Stage == EnquiryStage.New, ct),
            departures.Count,
            departures.Sum(d => d.AvailableSeats),
            await db.BookingDocuments.CountAsync(d => d.VerificationStatus == DocumentVerificationStatus.Pending, ct),
            financials,
            monthly,
            topExp);
    }

    public async Task<IReadOnlyCollection<GlobalSearchHitDto>> GlobalSearchAsync(string query, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(query) || query.Trim().Length < 2) return [];
        var q = query.Trim().ToLowerInvariant();
        var hits = new List<GlobalSearchHitDto>();

        var bookings = await db.Bookings.AsNoTracking().Include(b => b.Customer)
            .Where(b => b.BookingReference.ToLower().Contains(q) || (b.Customer != null && b.Customer.FullName.ToLower().Contains(q)))
            .Take(5).ToListAsync(ct);
        hits.AddRange(bookings.Select(b => new GlobalSearchHitDto("Booking", b.Id, b.BookingReference, $"{b.Customer?.FullName ?? "Customer"} • {b.Status}", $"/bookings?open={b.Id}")));

        var customers = await db.Customers.AsNoTracking()
            .Where(c => c.FullName.ToLower().Contains(q) || c.Email.Contains(q))
            .Take(5).ToListAsync(ct);
        hits.AddRange(customers.Select(c => new GlobalSearchHitDto("Customer", c.Id, c.FullName, c.Email, "/customers")));

        var enquiries = await db.Enquiries.AsNoTracking()
            .Where(e => e.EnquiryCode.ToLower().Contains(q) || e.FullName.ToLower().Contains(q) || e.Email.Contains(q))
            .Take(5).ToListAsync(ct);
        hits.AddRange(enquiries.Select(e => new GlobalSearchHitDto("Enquiry", e.Id, e.EnquiryCode, $"{e.FullName} • {e.Stage}", $"/enquiries?open={e.Id}")));

        var expeditions = await db.Expeditions.AsNoTracking()
            .Where(e => e.Name.ToLower().Contains(q) || e.Slug.Contains(q))
            .Take(5).ToListAsync(ct);
        hits.AddRange(expeditions.Select(e => new GlobalSearchHitDto("Expedition", e.Id, e.Name, $"{e.DurationDays}D/{e.DurationNights}N • {e.Status}", "/expeditions")));

        return hits;
    }

    public async Task<IReadOnlyCollection<ReportRowDto>> GetReportAsync(string reportType, CancellationToken ct)
    {
        return reportType.ToLowerInvariant() switch
        {
            "departure-occupancy" => (await db.DepartureSchedules.AsNoTracking().Include(d => d.Expedition).OrderBy(d => d.StartDateUtc).ToListAsync(ct))
                .Select(d => new ReportRowDto(d.DepartureName, d.Expedition?.Name ?? "Removed Expedition", $"{d.ConfirmedSeats + d.ReservedSeats}/{d.MaxCapacity}", $"{(d.MaxCapacity > 0 ? Math.Round((d.ConfirmedSeats + d.ReservedSeats) * 100.0 / d.MaxCapacity, 1) : 0)}%"))
                .ToList(),
            "enquiry-conversion" => (await db.Enquiries.AsNoTracking().ToListAsync(ct))
                .GroupBy(e => e.Stage.ToString())
                .Select(g => new ReportRowDto(g.Key, g.Count().ToString(), g.Count(x => x.ConvertedBookingId.HasValue).ToString(), "Stage Count"))
                .ToList(),
            "refunds" => (await db.RefundRequests.AsNoTracking().Include(r => r.Booking).ToListAsync(ct))
                .Select(r => new ReportRowDto(r.Booking?.BookingReference ?? "Removed Booking", $"{r.Currency} {r.RefundAmount:N2}", r.Status.ToString(), r.Reason))
                .ToList(),
            _ => (await db.Bookings.AsNoTracking().Include(b => b.Expedition).ToListAsync(ct))
                .GroupBy(b => new { Name = b.Expedition?.Name ?? "Removed Expedition", b.Currency })
                .Select(g => new ReportRowDto($"{g.Key.Name} ({g.Key.Currency})", g.Count().ToString(), g.Sum(x => x.TotalAmount).ToString("N2"), g.Sum(x => x.PaidAmount).ToString("N2")))
                .ToList()
        };
    }

    public async Task<(byte[] Bytes, string ContentType, string FileName)> ExportReportAsync(string reportType, string format, CancellationToken ct)
    {
        var rows = await GetReportAsync(reportType, ct);
        format = format.ToLowerInvariant();

        if (format is "xls" or "xlsx" or "excel")
        {
            var sb = new StringBuilder();
            sb.AppendLine("<?xml version=\"1.0\"?><Workbook xmlns=\"urn:schemas-microsoft-com:office:spreadsheet\" xmlns:ss=\"urn:schemas-microsoft-com:office:spreadsheet\"><Worksheet ss:Name=\"Report\"><Table>");
            sb.AppendLine("<Row><Cell><Data ss:Type=\"String\">Item</Data></Cell><Cell><Data ss:Type=\"String\">Metric A</Data></Cell><Cell><Data ss:Type=\"String\">Metric B</Data></Cell><Cell><Data ss:Type=\"String\">Metric C</Data></Cell></Row>");
            foreach (var r in rows)
            {
                sb.AppendLine($"<Row><Cell><Data ss:Type=\"String\">{XmlEscape(r.Label)}</Data></Cell><Cell><Data ss:Type=\"String\">{XmlEscape(r.MetricA)}</Data></Cell><Cell><Data ss:Type=\"String\">{XmlEscape(r.MetricB)}</Data></Cell><Cell><Data ss:Type=\"String\">{XmlEscape(r.MetricC)}</Data></Cell></Row>");
            }
            sb.AppendLine("</Table></Worksheet></Workbook>");
            return (Encoding.UTF8.GetBytes(sb.ToString()), "application/vnd.ms-excel", $"travelinkedd-{reportType}.xls");
        }

        if (format == "pdf")
        {
            var lines = rows.Take(40).Select(r => $"{r.Label} | {r.MetricA} | {r.MetricB} | {r.MetricC}").ToList();
            lines.Insert(0, $"TRAVELINKEDD REPORT: {reportType.ToUpperInvariant()} ({clock.UtcNow:yyyy-MM-dd})");
            return (PdfBuilder.BuildTextPdf(lines), "application/pdf", $"travelinkedd-{reportType}.pdf");
        }

        var csv = new StringBuilder("Item,MetricA,MetricB,MetricC\n");
        foreach (var r in rows)
        {
            csv.AppendLine($"\"{CsvEsc(r.Label)}\",\"{CsvEsc(r.MetricA)}\",\"{CsvEsc(r.MetricB)}\",\"{CsvEsc(r.MetricC)}\"");
        }
        return (Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", $"travelinkedd-{reportType}.csv");
    }

    public async Task<(IReadOnlyCollection<AuditLogDto> Items, PaginationMeta Meta)> GetAuditLogsAsync(
        int page, int pageSize, string? module, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.AuditLogs.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(module)) query = query.Where(a => a.Module == module);

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(a => a.CreatedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(a => new AuditLogDto(a.Id, a.UserId, a.IpAddress, a.Action, a.Module, a.EntityName, a.EntityId, a.BeforeValuesJson, a.AfterValuesJson, a.CorrelationId, a.CreatedAtUtc))
            .ToListAsync(ct);
        return (items, new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<IReadOnlyCollection<SystemSettingDto>> GetSettingsAsync(string? section, CancellationToken ct)
    {
        var query = db.SystemSettings.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(section)) query = query.Where(s => s.Section == section);
        return await query.OrderBy(s => s.Section).ThenBy(s => s.Key)
            .Select(s => new SystemSettingDto(s.Id, s.Section, s.Key, s.IsSecret ? "********" : s.Value, s.IsSecret, s.Description))
            .ToListAsync(ct);
    }

    public async Task<SystemSettingDto> UpsertSettingAsync(UpsertSettingRequest req, CancellationToken ct)
    {
        var setting = await db.SystemSettings.FirstOrDefaultAsync(s => s.Section == req.Section && s.Key == req.Key, ct);
        if (setting is null)
        {
            setting = new SystemSetting
            {
                Section = req.Section.Trim(),
                Key = req.Key.Trim(),
                Value = req.Value,
                IsSecret = req.IsSecret,
                Description = req.Description?.Trim()
            };
            db.SystemSettings.Add(setting);
        }
        else
        {
            setting.Value = req.Value;
            setting.IsSecret = req.IsSecret;
            setting.Description = req.Description?.Trim();
        }
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("SettingUpdated", "Settings", nameof(SystemSetting), setting.Id.ToString(), after: new { setting.Section, setting.Key, setting.IsSecret }, cancellationToken: ct);
        return new SystemSettingDto(setting.Id, setting.Section, setting.Key, setting.IsSecret ? "********" : setting.Value, setting.IsSecret, setting.Description);
    }

    public async Task<IReadOnlyCollection<CustomerImportPreviewRow>> PreviewCustomerImportAsync(string csvText, CancellationToken ct)
    {
        var existingEmails = (await db.Customers.AsNoTracking().Select(c => c.Email).ToListAsync(ct)).ToHashSet();
        var lines = csvText.Split(['\r', '\n'], StringSplitOptions.RemoveEmptyEntries).Skip(1).ToList();
        var rows = new List<CustomerImportPreviewRow>();
        var seenInBatch = new HashSet<string>();

        for (var i = 0; i < lines.Count; i++)
        {
            var cols = lines[i].Split(',').Select(c => c.Trim().Trim('"')).ToArray();
            var name = cols.Length > 0 ? cols[0] : string.Empty;
            var email = (cols.Length > 1 ? cols[1] : string.Empty).ToLowerInvariant();
            var phone = cols.Length > 2 ? cols[2] : null;
            var country = cols.Length > 3 ? cols[3] : null;

            string? err = null;
            if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
                err = "Invalid name or email";
            else if (existingEmails.Contains(email) || !seenInBatch.Add(email))
                err = "Duplicate email";

            rows.Add(new CustomerImportPreviewRow(i + 2, name, email, phone, country, err is null, err));
        }
        return rows;
    }

    public async Task<int> CommitCustomerImportAsync(string csvText, CancellationToken ct)
    {
        var preview = await PreviewCustomerImportAsync(csvText, ct);
        var valid = preview.Where(r => r.IsValid).ToList();
        foreach (var r in valid)
        {
            db.Customers.Add(new Customer
            {
                FullName = r.FullName,
                Email = r.Email,
                Phone = r.Phone,
                Country = r.Country,
                Source = "CSVImport"
            });
        }
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CustomersBulkImported", "Customers", nameof(Customer), null, after: new { ImportedCount = valid.Count }, cancellationToken: ct);
        return valid.Count;
    }

    private static string XmlEscape(string v) => v.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;");
    private static string CsvEsc(string v) => v.Replace("\"", "\"\"");
}
