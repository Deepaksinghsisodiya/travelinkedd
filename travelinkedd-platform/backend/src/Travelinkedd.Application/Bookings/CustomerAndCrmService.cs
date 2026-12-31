using System.Text;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Bookings;

public interface ICustomerAndCrmService
{
    Task<(IReadOnlyCollection<CustomerDto> Items, PaginationMeta Meta)> GetCustomersAsync(int page, int pageSize, string? search, string? source, CancellationToken ct);
    Task<CustomerDto> GetCustomerAsync(Guid id, CancellationToken ct);
    Task<CustomerDto> CreateOrUpdateCustomerAsync(UpsertCustomerRequest req, CancellationToken ct);
    Task<CustomerDto> UpdateCustomerAsync(Guid id, UpsertCustomerRequest req, CancellationToken ct);
    Task<Customer> ResolveOrCreateNormalizedCustomerAsync(string fullName, string email, string? phone, string? country, string preferredCurrency, string? source, CancellationToken ct);
    Task<string> ExportCustomersCsvAsync(string? source, CancellationToken ct);

    Task<(IReadOnlyCollection<EnquiryDto> Items, PaginationMeta Meta)> GetEnquiriesAsync(int page, int pageSize, EnquiryStage? stage, string? search, CancellationToken ct);
    Task<EnquiryDto> CreateEnquiryAsync(UpsertEnquiryRequest req, CancellationToken ct);
    Task<EnquiryDto> UpdateEnquiryAsync(Guid id, UpsertEnquiryRequest req, CancellationToken ct);
    Task<EnquiryDto> SetEnquiryStageAsync(Guid id, SetEnquiryStageRequest req, CancellationToken ct);
    Task<IReadOnlyCollection<EnquiryActivityDto>> GetEnquiryActivitiesAsync(Guid enquiryId, CancellationToken ct);
    Task<EnquiryActivityDto> AddEnquiryActivityAsync(Guid enquiryId, AddEnquiryActivityRequest req, CancellationToken ct);
    Task<BookingDto> ConvertEnquiryToBookingAsync(Guid enquiryId, ConvertEnquiryToBookingRequest req, CancellationToken ct);
}

public sealed class CustomerAndCrmService(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit,
    IBookingService bookingService) : ICustomerAndCrmService
{
    public async Task<(IReadOnlyCollection<CustomerDto> Items, PaginationMeta Meta)> GetCustomersAsync(
        int page, int pageSize, string? search, string? source, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.Customers.AsNoTracking().Include(c => c.Bookings).AsQueryable();

        if (!string.IsNullOrWhiteSpace(source))
        {
            var src = source.Trim().ToLowerInvariant();
            query = query.Where(c => c.Source != null && c.Source.ToLower() == src);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            query = query.Where(c => c.FullName.ToLower().Contains(q) || c.Email.Contains(q) || (c.Country != null && c.Country.ToLower().Contains(q)));
        }

        var total = await query.CountAsync(ct);
        var entities = await query.OrderByDescending(c => c.CreatedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);

        return (entities.Select(MapCustomer).ToList(), new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<CustomerDto> GetCustomerAsync(Guid id, CancellationToken ct)
    {
        var customer = await db.Customers.AsNoTracking().Include(c => c.Bookings)
            .FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(Customer), id);
        return MapCustomer(customer);
    }

    public async Task<CustomerDto> CreateOrUpdateCustomerAsync(UpsertCustomerRequest req, CancellationToken ct)
    {
        var normalized = req.Email.Trim().ToLowerInvariant();
        var existing = await db.Customers.Include(c => c.Bookings).FirstOrDefaultAsync(c => c.Email == normalized, ct);
        if (existing is not null)
        {
            throw new ConflictException($"Customer with email '{normalized}' already exists (ID: {existing.Id}).");
        }

        var customer = new Customer
        {
            FullName = req.FullName.Trim(),
            Email = normalized,
            Phone = req.Phone?.Trim(),
            Country = req.Country?.Trim(),
            Address = req.Address?.Trim(),
            PreferredLanguage = req.PreferredLanguage.Trim(),
            PreferredCurrency = req.PreferredCurrency.ToUpperInvariant(),
            Source = req.Source?.Trim(),
            Notes = req.Notes?.Trim(),
            EmergencyContactName = req.EmergencyContactName?.Trim(),
            EmergencyContactPhone = req.EmergencyContactPhone?.Trim(),
            ConsentRecordedAtUtc = req.RecordConsent ? clock.UtcNow : null
        };
        db.Customers.Add(customer);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CustomerCreated", "Customers", nameof(Customer), customer.Id.ToString(), cancellationToken: ct);
        return MapCustomer(customer);
    }

    public async Task<CustomerDto> UpdateCustomerAsync(Guid id, UpsertCustomerRequest req, CancellationToken ct)
    {
        var customer = await db.Customers.Include(c => c.Bookings).FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(Customer), id);

        var normalized = req.Email.Trim().ToLowerInvariant();
        if (await db.Customers.AnyAsync(c => c.Id != id && c.Email == normalized, ct))
            throw new ConflictException($"Another customer already uses '{normalized}'.");

        customer.FullName = req.FullName.Trim();
        customer.Email = normalized;
        customer.Phone = req.Phone?.Trim();
        customer.Country = req.Country?.Trim();
        customer.Address = req.Address?.Trim();
        customer.PreferredLanguage = req.PreferredLanguage.Trim();
        customer.PreferredCurrency = req.PreferredCurrency.ToUpperInvariant();
        customer.Source = req.Source?.Trim();
        customer.Notes = req.Notes?.Trim();
        customer.EmergencyContactName = req.EmergencyContactName?.Trim();
        customer.EmergencyContactPhone = req.EmergencyContactPhone?.Trim();
        if (req.RecordConsent && customer.ConsentRecordedAtUtc is null)
            customer.ConsentRecordedAtUtc = clock.UtcNow;

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CustomerUpdated", "Customers", nameof(Customer), customer.Id.ToString(), cancellationToken: ct);
        return MapCustomer(customer);
    }

    public async Task<Customer> ResolveOrCreateNormalizedCustomerAsync(
        string fullName, string email, string? phone, string? country, string preferredCurrency, string? source, CancellationToken ct)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var existing = await db.Customers.FirstOrDefaultAsync(c => c.Email == normalized, ct);
        if (existing is not null)
        {
            if (string.IsNullOrWhiteSpace(existing.Phone) && !string.IsNullOrWhiteSpace(phone)) existing.Phone = phone.Trim();
            if (string.IsNullOrWhiteSpace(existing.Country) && !string.IsNullOrWhiteSpace(country)) existing.Country = country.Trim();
            return existing;
        }

        var created = new Customer
        {
            FullName = fullName.Trim(),
            Email = normalized,
            Phone = phone?.Trim(),
            Country = country?.Trim(),
            PreferredCurrency = preferredCurrency.ToUpperInvariant(),
            Source = source?.Trim() ?? "CRM"
        };
        db.Customers.Add(created);
        await db.SaveChangesAsync(ct);
        return created;
    }

    public async Task<string> ExportCustomersCsvAsync(string? source, CancellationToken ct)
    {
        var query = db.Customers.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(source))
        {
            var src = source.Trim().ToLowerInvariant();
            query = query.Where(c => c.Source != null && c.Source.ToLower() == src);
        }
        var rows = await query.OrderBy(c => c.FullName).ToListAsync(ct);
        var sb = new StringBuilder();
        sb.AppendLine("Id,FullName,Email,Phone,Country,PreferredCurrency,Source,ConsentRecordedAtUtc");
        foreach (var c in rows)
        {
            sb.AppendLine($"\"{c.Id}\",\"{EscapeCsv(c.FullName)}\",\"{EscapeCsv(c.Email)}\",\"{EscapeCsv(c.Phone)}\",\"{EscapeCsv(c.Country)}\",\"{c.PreferredCurrency}\",\"{EscapeCsv(c.Source)}\",\"{c.ConsentRecordedAtUtc:O}\"");
        }
        return sb.ToString();
    }

    public async Task<(IReadOnlyCollection<EnquiryDto> Items, PaginationMeta Meta)> GetEnquiriesAsync(
        int page, int pageSize, EnquiryStage? stage, string? search, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.Enquiries.AsNoTracking().Include(e => e.Expedition).AsQueryable();

        if (stage.HasValue) query = query.Where(e => e.Stage == stage.Value);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            query = query.Where(e => e.FullName.ToLower().Contains(q) || e.Email.Contains(q) || e.EnquiryCode.ToLower().Contains(q));
        }

        var total = await query.CountAsync(ct);
        var entities = await query.OrderByDescending(e => e.CreatedAtUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);

        return (entities.Select(MapEnquiry).ToList(), new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<EnquiryDto> CreateEnquiryAsync(UpsertEnquiryRequest req, CancellationToken ct)
    {
        var customer = await ResolveOrCreateNormalizedCustomerAsync(
            req.FullName, req.Email, req.Phone, req.Country, req.Currency, req.Source ?? "Enquiry", ct);

        var code = $"ENQ-{clock.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString("N")[..5].ToUpperInvariant()}";
        var enquiry = new Enquiry
        {
            EnquiryCode = code,
            CustomerId = customer.Id,
            FullName = req.FullName.Trim(),
            Email = req.Email.Trim().ToLowerInvariant(),
            Phone = req.Phone?.Trim(),
            Country = req.Country?.Trim(),
            ExpeditionId = req.ExpeditionId,
            DestinationId = req.DestinationId,
            ExpectedTravelDateUtc = req.ExpectedTravelDateUtc,
            EstimatedBudget = req.EstimatedBudget,
            Currency = req.Currency.ToUpperInvariant(),
            Stage = req.Stage,
            Source = req.Source?.Trim(),
            AssignedUserId = req.AssignedUserId,
            NextFollowUpUtc = req.NextFollowUpUtc,
            LostReason = req.LostReason?.Trim(),
            Notes = req.Notes?.Trim()
        };

        db.Enquiries.Add(enquiry);
        db.EnquiryActivities.Add(new EnquiryActivity
        {
            Enquiry = enquiry,
            UserId = currentUser.UserId,
            ActivityType = "Created",
            Summary = $"Enquiry logged from {req.Source ?? "Admin"}",
            OccurredAtUtc = clock.UtcNow
        });

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("EnquiryCreated", "CRM", nameof(Enquiry), enquiry.Id.ToString(), cancellationToken: ct);
        return await LoadEnquiryDtoAsync(enquiry.Id, ct);
    }

    public async Task<EnquiryDto> UpdateEnquiryAsync(Guid id, UpsertEnquiryRequest req, CancellationToken ct)
    {
        var enquiry = await db.Enquiries.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Enquiry), id);

        enquiry.FullName = req.FullName.Trim();
        enquiry.Email = req.Email.Trim().ToLowerInvariant();
        enquiry.Phone = req.Phone?.Trim();
        enquiry.Country = req.Country?.Trim();
        enquiry.ExpeditionId = req.ExpeditionId;
        enquiry.DestinationId = req.DestinationId;
        enquiry.ExpectedTravelDateUtc = req.ExpectedTravelDateUtc;
        enquiry.EstimatedBudget = req.EstimatedBudget;
        enquiry.Currency = req.Currency.ToUpperInvariant();
        enquiry.Stage = req.Stage;
        enquiry.Source = req.Source?.Trim();
        enquiry.AssignedUserId = req.AssignedUserId;
        enquiry.NextFollowUpUtc = req.NextFollowUpUtc;
        enquiry.LostReason = req.LostReason?.Trim();
        enquiry.Notes = req.Notes?.Trim();

        await db.SaveChangesAsync(ct);
        return await LoadEnquiryDtoAsync(enquiry.Id, ct);
    }

    public async Task<EnquiryDto> SetEnquiryStageAsync(Guid id, SetEnquiryStageRequest req, CancellationToken ct)
    {
        var enquiry = await db.Enquiries.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Enquiry), id);

        var prev = enquiry.Stage;
        enquiry.Stage = req.Stage;
        if (req.Stage == EnquiryStage.Lost) enquiry.LostReason = req.LostReason?.Trim();

        db.EnquiryActivities.Add(new EnquiryActivity
        {
            EnquiryId = enquiry.Id,
            UserId = currentUser.UserId,
            ActivityType = "StageChanged",
            Summary = $"Stage changed from {prev} to {req.Stage}",
            OccurredAtUtc = clock.UtcNow
        });

        await db.SaveChangesAsync(ct);
        return await LoadEnquiryDtoAsync(enquiry.Id, ct);
    }

    public async Task<IReadOnlyCollection<EnquiryActivityDto>> GetEnquiryActivitiesAsync(Guid enquiryId, CancellationToken ct)
    {
        return await db.EnquiryActivities.AsNoTracking()
            .Where(a => a.EnquiryId == enquiryId)
            .OrderByDescending(a => a.OccurredAtUtc)
            .Select(a => new EnquiryActivityDto(a.Id, a.EnquiryId, a.UserId, a.ActivityType, a.Summary, a.OccurredAtUtc))
            .ToListAsync(ct);
    }

    public async Task<EnquiryActivityDto> AddEnquiryActivityAsync(Guid enquiryId, AddEnquiryActivityRequest req, CancellationToken ct)
    {
        if (!await db.Enquiries.AnyAsync(e => e.Id == enquiryId, ct))
            throw new NotFoundException(nameof(Enquiry), enquiryId);

        var act = new EnquiryActivity
        {
            EnquiryId = enquiryId,
            UserId = currentUser.UserId,
            ActivityType = req.ActivityType.Trim(),
            Summary = req.Summary.Trim(),
            OccurredAtUtc = clock.UtcNow
        };
        db.EnquiryActivities.Add(act);
        await db.SaveChangesAsync(ct);
        return new EnquiryActivityDto(act.Id, act.EnquiryId, act.UserId, act.ActivityType, act.Summary, act.OccurredAtUtc);
    }

    public async Task<BookingDto> ConvertEnquiryToBookingAsync(Guid enquiryId, ConvertEnquiryToBookingRequest req, CancellationToken ct)
    {
        var enquiry = await db.Enquiries.FirstOrDefaultAsync(e => e.Id == enquiryId, ct)
            ?? throw new NotFoundException(nameof(Enquiry), enquiryId);

        if (enquiry.ConvertedBookingId.HasValue)
            throw new ConflictException("This enquiry has already been converted to a booking.");

        var customer = enquiry.CustomerId.HasValue
            ? await db.Customers.FirstOrDefaultAsync(c => c.Id == enquiry.CustomerId.Value, ct)
            : null;
        customer ??= await ResolveOrCreateNormalizedCustomerAsync(
            enquiry.FullName, enquiry.Email, enquiry.Phone, enquiry.Country, enquiry.Currency, enquiry.Source ?? "CRM", ct);

        var booking = await bookingService.CreateBookingAsync(new CreateBookingRequest(
            customer.Id,
            customer.FullName,
            customer.Email,
            customer.Phone,
            customer.Country,
            req.DepartureId,
            req.ParticipantCount,
            req.RoomPreference,
            req.VehiclePreference,
            req.SpecialRequirements,
            $"Converted from enquiry {enquiry.EnquiryCode}",
            req.CouponCode,
            req.CustomUnitPrice,
            null), ct);

        enquiry.CustomerId = customer.Id;
        enquiry.Stage = EnquiryStage.Converted;
        enquiry.ConvertedBookingId = booking.Id;
        db.EnquiryActivities.Add(new EnquiryActivity
        {
            EnquiryId = enquiry.Id,
            UserId = currentUser.UserId,
            ActivityType = "Converted",
            Summary = $"Converted to booking {booking.BookingReference}",
            OccurredAtUtc = clock.UtcNow
        });
        await db.SaveChangesAsync(ct);
        return booking;
    }

    private async Task<EnquiryDto> LoadEnquiryDtoAsync(Guid id, CancellationToken ct)
    {
        var e = await db.Enquiries.AsNoTracking().Include(x => x.Expedition).FirstAsync(x => x.Id == id, ct);
        return MapEnquiry(e);
    }

    private static CustomerDto MapCustomer(Customer c) => new(
        c.Id, c.FullName, c.Email, c.Phone, c.Country, c.Address,
        c.PreferredLanguage, c.PreferredCurrency, c.Source, c.Notes,
        c.EmergencyContactName, c.EmergencyContactPhone, c.ConsentRecordedAtUtc, c.Bookings.Count);

    private static EnquiryDto MapEnquiry(Enquiry e) => new(
        e.Id, e.EnquiryCode, e.CustomerId, e.FullName, e.Email, e.Phone, e.Country,
        e.ExpeditionId, e.Expedition?.Name, e.DestinationId, e.ExpectedTravelDateUtc,
        e.EstimatedBudget, e.Currency, e.Stage, e.Source, e.AssignedUserId,
        e.NextFollowUpUtc, e.LostReason, e.ConvertedBookingId, e.Notes, e.CreatedAtUtc);

    private static string EscapeCsv(string? v) => (v ?? string.Empty).Replace("\"", "\"\"");
}
