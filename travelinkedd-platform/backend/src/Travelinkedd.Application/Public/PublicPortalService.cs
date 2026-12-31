using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Bookings;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Public;

public sealed record PublicDestinationDto(
    Guid Id,
    string Name,
    string Slug,
    string Country,
    string? Region,
    string? ShortDescription,
    string? FullDescription,
    string? BestSeason,
    string Difficulty,
    string? Elevation,
    string? DurationSummary,
    string? ClimateInfo,
    bool IsFeatured,
    IReadOnlyCollection<string> RelatedExpeditionSlugs,
    string? FeaturedImageUrl = null,
    IReadOnlyCollection<string>? Highlights = null,
    IReadOnlyCollection<string>? Gallery = null);

public sealed record PublicCategoryDto(
    Guid Id,
    string Name,
    string Slug,
    string? Description,
    string? FeaturedImageUrl,
    int DisplayOrder);

public sealed record PublicItineraryDayDto(
    int DayNumber,
    string Title,
    string? Description,
    string? StartingPoint,
    string? EndingPoint,
    int? DistanceKm,
    string? Elevation,
    string? Accommodation = null,
    string? Meals = null);

public sealed record PublicDepartureDto(
    Guid Id,
    string DepartureName,
    DateTime StartDateUtc,
    DateTime EndDateUtc,
    int MaxCapacity,
    int AvailableSeats,
    decimal? BasePriceOverride,
    string Currency,
    string Status);

public sealed record PublicExpeditionSummaryDto(
    Guid Id,
    string Name,
    string Slug,
    string CategoryName,
    string CategorySlug,
    string DestinationName,
    string DestinationSlug,
    string Country,
    string? ShortDescription,
    int DurationDays,
    int DurationNights,
    int? DistanceKm,
    string Difficulty,
    decimal? BasePrice,
    string Currency,
    bool IsPriceOnRequest,
    int UpcomingDeparturesCount,
    int TotalAvailableSeats,
    string? HeroImageUrl = null,
    IReadOnlyCollection<string>? CategoryTags = null,
    string? Terrain = null,
    bool IsUpcoming = false,
    string? NextDepartureLabel = null,
    string? AvailabilityLabel = null);

public sealed record PublicExpeditionDetailDto(
    Guid Id,
    string Name,
    string Slug,
    string CategoryName,
    string DestinationName,
    string Country,
    string? ShortDescription,
    string? DetailedDescription,
    int DurationDays,
    int DurationNights,
    int? DistanceKm,
    string Difficulty,
    string? StartingLocation,
    string? EndingLocation,
    string? BestSeason,
    decimal? BasePrice,
    string Currency,
    bool IsPriceOnRequest,
    string? AccommodationInfo,
    string? TransportationInfo,
    IReadOnlyCollection<PublicItineraryDayDto> Itinerary,
    IReadOnlyCollection<PublicDepartureDto> Departures,
    string? HeroImageUrl = null,
    IReadOnlyCollection<string>? Gallery = null,
    IReadOnlyCollection<string>? Highlights = null,
    IReadOnlyCollection<string>? Inclusions = null,
    IReadOnlyCollection<string>? Exclusions = null,
    string? Terrain = null,
    string? MaxAltitude = null,
    string? Weather = null,
    string? MealsInfo = null,
    IReadOnlyCollection<string>? CategoryTags = null);

public sealed record PublicUpcomingTourDto(
    Guid DepartureId,
    string DepartureName,
    Guid ExpeditionId,
    string ExpeditionName,
    string ExpeditionSlug,
    string CategoryName,
    string DestinationName,
    string Country,
    DateTime StartDateUtc,
    DateTime EndDateUtc,
    int DurationDays,
    int DurationNights,
    int MaxCapacity,
    int AvailableSeats,
    decimal? BasePrice,
    string Currency,
    bool IsPriceOnRequest,
    string Status,
    string? HeroImageUrl = null);

public sealed record PublicCmsEntryDto(
    Guid Id,
    string ContentType,
    string Slug,
    string Title,
    string? Subtitle,
    string? Summary,
    string? BodyHtml,
    string? MetadataJson = null,
    string? SeoTitle = null,
    string? SeoDescription = null);

public sealed record PublicAssociateDto(
    Guid Id,
    string FullName,
    string RoleTitle,
    string Department,
    string? Phone,
    string? ImageUrl);

public sealed record PublicSiteConfigDto(
    Dictionary<string, string> Settings,
    IReadOnlyCollection<PublicCmsEntryDto> Sections,
    IReadOnlyCollection<PublicCmsEntryDto> Pages,
    IReadOnlyCollection<PublicCmsEntryDto> Navigation,
    IReadOnlyCollection<PublicCmsEntryDto> Legal,
    IReadOnlyCollection<PublicAssociateDto> Associates);

public sealed record PublicEnquiryRequest(
    string FullName,
    string Email,
    string? Phone,
    string? Country,
    string? TourSlug,
    string? TourName,
    int Adults,
    int Children,
    string Message);

public sealed record PublicBookingRequest(
    string ExpeditionSlug,
    Guid? DepartureId,
    string? DepartureDate,
    int Adults,
    int Children,
    string RoomPreference,
    string VehiclePreference,
    string FullName,
    string Email,
    string Country,
    string Phone,
    string? SpecialRequirements,
    string? AdditionalMessage);

public sealed record PublicNewsletterRequest(string Email);

public sealed record PublicSubmissionResponse(
    bool Ok,
    string Kind,
    string Reference,
    string Status,
    string Message,
    decimal? TotalAmount = null,
    string? Currency = null);

public sealed class PublicEnquiryValidator : AbstractValidator<PublicEnquiryRequest>
{
    public PublicEnquiryValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Message).NotEmpty().MaximumLength(2000);
        RuleFor(x => x.Adults).GreaterThan(0).LessThanOrEqualTo(30);
    }
}

public sealed class PublicBookingRequestValidator : AbstractValidator<PublicBookingRequest>
{
    public PublicBookingRequestValidator()
    {
        RuleFor(x => x.ExpeditionSlug).NotEmpty().MaximumLength(200);
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Phone).NotEmpty().MaximumLength(40);
        RuleFor(x => x.Adults).GreaterThan(0).LessThanOrEqualTo(30);
        RuleFor(x => x.Children).GreaterThanOrEqualTo(0).LessThanOrEqualTo(20);
    }
}

public sealed class PublicNewsletterValidator : AbstractValidator<PublicNewsletterRequest>
{
    public PublicNewsletterValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
    }
}

public interface IPublicPortalService
{
    Task<IReadOnlyCollection<PublicCategoryDto>> GetPublishedCategoriesAsync(CancellationToken ct);
    Task<IReadOnlyCollection<PublicDestinationDto>> GetPublishedDestinationsAsync(CancellationToken ct);
    Task<PublicDestinationDto> GetPublishedDestinationBySlugAsync(string slug, CancellationToken ct);
    Task<IReadOnlyCollection<PublicExpeditionSummaryDto>> GetPublishedExpeditionsAsync(string? categorySlug, string? destinationSlug, CancellationToken ct);
    Task<PublicExpeditionDetailDto> GetPublishedExpeditionBySlugAsync(string slug, CancellationToken ct);
    Task<IReadOnlyCollection<PublicUpcomingTourDto>> GetUpcomingDeparturesAsync(CancellationToken ct);
    Task<IReadOnlyCollection<PublicCmsEntryDto>> GetPublishedCmsAsync(string contentType, CancellationToken ct);
    Task<PublicSiteConfigDto> GetSiteConfigAsync(CancellationToken ct);
    Task<PublicSubmissionResponse> SubmitEnquiryAsync(PublicEnquiryRequest req, CancellationToken ct);
    Task<PublicSubmissionResponse> SubmitBookingRequestAsync(PublicBookingRequest req, CancellationToken ct);
    Task<object> SubscribeNewsletterAsync(PublicNewsletterRequest req, CancellationToken ct);
}

public sealed class PublicPortalService(
    IApplicationDbContext db,
    IDateTimeProvider clock,
    IAuditLogger audit,
    ICustomerAndCrmService crmService,
    IBookingService bookingService) : IPublicPortalService
{
    private static readonly Dictionary<string, string> SlugAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["kyrgyzstan-winter-4x4-expedition"] = "kyrgyzstan-self-drive-expedition",
        ["sikkim-luxury-motorcycle-expedition"] = "sikkim-motorcycle-expedition",
        ["zanskar-4wd-motorcycle-expedition"] = "zanskar-expedition",
        ["ladakh-expedition"] = "ladakh-motorcycle-expedition",
        ["tibet-expedition"] = "tibet-motorcycle-expedition",
        ["spiti-valley-expedition"] = "spiti-valley-motorcycle-expedition",
        ["upper-mustang-expedition"] = "upper-mustang-motorcycle-expedition",
        ["manang-expedition"] = "manang-motorcycle-expedition",
        ["everest-base-camp-expedition"] = "everest-base-camp-motorcycle-expedition",
        ["mongolia-expedition"] = "mongolia-motorcycle-expedition",
        ["north-thailand-expedition"] = "north-thailand-motorcycle-expedition"
    };

    public async Task<IReadOnlyCollection<PublicCategoryDto>> GetPublishedCategoriesAsync(CancellationToken ct)
    {
        return await db.ExpeditionCategories.AsNoTracking()
            .Where(c => c.IsActive)
            .OrderBy(c => c.DisplayOrder).ThenBy(c => c.Name)
            .Select(c => new PublicCategoryDto(c.Id, c.Name, c.Slug, c.Description, c.FeaturedImageUrl, c.DisplayOrder))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyCollection<PublicDestinationDto>> GetPublishedDestinationsAsync(CancellationToken ct)
    {
        var destinations = await db.Destinations.AsNoTracking()
            .Where(d => d.Status == PublicationStatus.Published)
            .Include(d => d.Expeditions.Where(e => e.Status == PublicationStatus.Published))
            .OrderBy(d => d.Name)
            .ToListAsync(ct);

        return destinations.Select(d => new PublicDestinationDto(
            d.Id, d.Name, d.Slug, d.Country, d.Region, d.ShortDescription, d.FullDescription,
            d.BestSeason, d.Difficulty.ToString(), d.Elevation, d.DurationSummary, d.ClimateInfo,
            d.IsFeatured, d.Expeditions.Select(e => e.Slug).ToList(),
            d.FeaturedImageUrl, ParseStringList(d.HighlightsJson), ParseStringList(d.GalleryJson))).ToList();
    }

    public async Task<PublicDestinationDto> GetPublishedDestinationBySlugAsync(string slug, CancellationToken ct)
    {
        var norm = slug.Trim().ToLowerInvariant();
        var matches = await db.Destinations.AsNoTracking()
            .Where(d => d.Status == PublicationStatus.Published && (d.Slug == norm || d.Country.ToLower() == norm))
            .Include(d => d.Expeditions.Where(e => e.Status == PublicationStatus.Published))
            .ToListAsync(ct);

        var primary = matches.FirstOrDefault() ?? throw new NotFoundException("Destination", slug);
        var relatedSlugs = matches.SelectMany(m => m.Expeditions.Select(e => e.Slug)).Distinct().ToList();

        return new PublicDestinationDto(
            primary.Id, primary.Name, primary.Slug, primary.Country, primary.Region,
            primary.ShortDescription, primary.FullDescription, primary.BestSeason,
            primary.Difficulty.ToString(), primary.Elevation, primary.DurationSummary,
            primary.ClimateInfo, primary.IsFeatured, relatedSlugs,
            primary.FeaturedImageUrl, ParseStringList(primary.HighlightsJson), ParseStringList(primary.GalleryJson));
    }

    public async Task<IReadOnlyCollection<PublicExpeditionSummaryDto>> GetPublishedExpeditionsAsync(
        string? categorySlug, string? destinationSlug, CancellationToken ct)
    {
        var now = clock.UtcNow;
        var query = db.Expeditions.AsNoTracking()
            .Where(e => e.Status == PublicationStatus.Published)
            .Include(e => e.Category)
            .Include(e => e.Destination)
            .Include(e => e.Departures)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(destinationSlug))
        {
            var dest = destinationSlug.Trim().ToLowerInvariant();
            query = query.Where(e => e.Destination.Slug == dest || e.Destination.Country.ToLower() == dest);
        }

        var items = await query.OrderBy(e => e.Name).ToListAsync(ct);
        if (!string.IsNullOrWhiteSpace(categorySlug))
        {
            var cat = categorySlug.Trim().ToLowerInvariant();
            items = items.Where(e =>
            {
                if (e.Category.Slug.Equals(cat, StringComparison.OrdinalIgnoreCase) ||
                    e.Category.Slug.Contains(cat, StringComparison.OrdinalIgnoreCase) ||
                    e.Category.Name.Contains(cat, StringComparison.OrdinalIgnoreCase))
                {
                    return true;
                }
                var tags = ResolveCategoryTags(e);
                return tags.Any(t =>
                {
                    var normTag = t.ToLowerInvariant().Replace(" / ", "-").Replace(" ", "-");
                    return normTag == cat || normTag.Contains(cat) || t.ToLowerInvariant().Contains(cat.Replace("-", " "));
                });
            }).ToList();
        }

        return items.Select(e =>
        {
            var upcoming = e.Departures
                .Where(d => d.StartDateUtc >= now && d.Status is DepartureStatus.Scheduled or DepartureStatus.FillingFast)
                .OrderBy(d => d.StartDateUtc)
                .ToList();
            var nextDep = upcoming.FirstOrDefault();
            var totalAvail = upcoming.Sum(d => d.AvailableSeats);
            var nextLabel = nextDep is not null
                ? $"{nextDep.StartDateUtc:dd MMM yyyy} – {nextDep.EndDateUtc:dd MMM yyyy}"
                : null;
            var availLabel = totalAvail > 0
                ? $"{totalAvail} Seats Available"
                : null;

            return new PublicExpeditionSummaryDto(
                e.Id, e.Name, e.Slug, e.Category.Name, e.Category.Slug,
                e.Destination.Name, e.Destination.Slug, e.Destination.Country,
                e.ShortDescription, e.DurationDays, e.DurationNights, e.DistanceKm,
                e.Difficulty.ToString(), e.BasePrice, e.Currency, e.IsPriceOnRequest,
                upcoming.Count, totalAvail, e.HeroImageUrl,
                ResolveCategoryTags(e), e.Terrain, upcoming.Count > 0, nextLabel, availLabel);
        }).ToList();
    }

    public async Task<PublicExpeditionDetailDto> GetPublishedExpeditionBySlugAsync(string slug, CancellationToken ct)
    {
        var resolved = ResolveCanonicalSlug(slug);
        var exp = await db.Expeditions.AsNoTracking()
            .Where(e => e.Status == PublicationStatus.Published && (e.Slug == resolved || e.Slug == slug.Trim().ToLowerInvariant()))
            .Include(e => e.Category)
            .Include(e => e.Destination)
            .Include(e => e.ItineraryDays)
            .Include(e => e.Departures)
            .FirstOrDefaultAsync(ct)
            ?? throw new NotFoundException(nameof(Expedition), slug);

        var now = clock.UtcNow;
        var days = exp.ItineraryDays.OrderBy(d => d.DayNumber)
            .Select(d => new PublicItineraryDayDto(d.DayNumber, d.Title, d.Description, d.StartingPoint, d.EndingPoint, d.DistanceKm, d.Elevation, d.Accommodation, d.Meals))
            .ToList();

        var deps = exp.Departures
            .Where(d => d.StartDateUtc >= now && d.Status != DepartureStatus.Cancelled)
            .OrderBy(d => d.StartDateUtc)
            .Select(d => new PublicDepartureDto(
                d.Id, d.DepartureName, d.StartDateUtc, d.EndDateUtc, d.MaxCapacity,
                d.AvailableSeats, d.BasePriceOverride, d.Currency, d.Status.ToString()))
            .ToList();

        return new PublicExpeditionDetailDto(
            exp.Id, exp.Name, exp.Slug, exp.Category.Name, exp.Destination.Name, exp.Destination.Country,
            exp.ShortDescription, exp.DetailedDescription, exp.DurationDays, exp.DurationNights,
            exp.DistanceKm, exp.Difficulty.ToString(), exp.StartingLocation, exp.EndingLocation,
            exp.BestSeason, exp.BasePrice, exp.Currency, exp.IsPriceOnRequest,
            exp.AccommodationInfo, exp.TransportationInfo, days, deps,
            exp.HeroImageUrl, ParseStringList(exp.GalleryJson), ParseStringList(exp.ImportantInfo),
            ParseStringList(exp.InclusionsJson), ParseStringList(exp.ExclusionsJson),
            exp.Terrain, exp.MaxAltitude, exp.Weather, exp.MealsInfo, ResolveCategoryTags(exp));
    }

    public async Task<IReadOnlyCollection<PublicUpcomingTourDto>> GetUpcomingDeparturesAsync(CancellationToken ct)
    {
        var now = clock.UtcNow;
        var rows = await db.DepartureSchedules.AsNoTracking()
            .Where(d => d.StartDateUtc >= now && d.Status != DepartureStatus.Cancelled && d.Expedition.Status == PublicationStatus.Published)
            .Include(d => d.Expedition).ThenInclude(e => e.Category)
            .Include(d => d.Expedition).ThenInclude(e => e.Destination)
            .OrderBy(d => d.StartDateUtc)
            .ToListAsync(ct);

        return rows.Select(d => new PublicUpcomingTourDto(
            d.Id, d.DepartureName, d.ExpeditionId, d.Expedition.Name, d.Expedition.Slug,
            d.Expedition.Category.Name, d.Expedition.Destination.Name, d.Expedition.Destination.Country,
            d.StartDateUtc, d.EndDateUtc, d.Expedition.DurationDays, d.Expedition.DurationNights,
            d.MaxCapacity, d.AvailableSeats, d.BasePriceOverride ?? d.Expedition.BasePrice,
            d.Currency, d.BasePriceOverride is null && d.Expedition.IsPriceOnRequest, d.Status.ToString(), d.Expedition.HeroImageUrl)).ToList();
    }

    public async Task<IReadOnlyCollection<PublicCmsEntryDto>> GetPublishedCmsAsync(string contentType, CancellationToken ct)
    {
        return await db.CmsEntries.AsNoTracking()
            .Where(c => c.Status == PublicationStatus.Published && c.ContentType == contentType)
            .OrderBy(c => c.DisplayOrder).ThenBy(c => c.Title)
            .Select(c => new PublicCmsEntryDto(c.Id, c.ContentType, c.Slug, c.Title, c.Subtitle, c.Summary, c.BodyHtml, c.MetadataJson, c.SeoTitle, c.SeoDescription))
            .ToListAsync(ct);
    }

    public async Task<PublicSiteConfigDto> GetSiteConfigAsync(CancellationToken ct)
    {
        var settings = await db.SystemSettings.AsNoTracking()
            .Where(s => !s.IsSecret && (
                s.Section == "General" ||
                s.Section == "Website" ||
                s.Section == "Social" ||
                s.Section == "Features" ||
                s.Section == "Payments" ||
                s.Section == "Communication"))
            .ToListAsync(ct);

        var settingDict = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var s in settings)
        {
            settingDict[s.Key] = s.Value;
        }

        var cmsTypes = new[] { "HomepageSection", "Page", "Navigation", "Legal" };
        var entries = await db.CmsEntries.AsNoTracking()
            .Where(c => c.Status == PublicationStatus.Published && cmsTypes.Contains(c.ContentType))
            .OrderBy(c => c.DisplayOrder).ThenBy(c => c.Title)
            .Select(c => new PublicCmsEntryDto(c.Id, c.ContentType, c.Slug, c.Title, c.Subtitle, c.Summary, c.BodyHtml, c.MetadataJson, c.SeoTitle, c.SeoDescription))
            .ToListAsync(ct);

        var associateRows = await db.Employees.AsNoTracking()
            .Where(e => e.IsActive)
            .OrderBy(e => e.CreatedAtUtc).ThenBy(e => e.FullName)
            .ToListAsync(ct);

        var associates = associateRows
            .Select(e => new PublicAssociateDto(
                e.Id,
                e.FullName,
                e.RoleTitle,
                e.Department,
                e.Phone,
                !string.IsNullOrWhiteSpace(e.ImageUrl)
                    ? e.ImageUrl
                    : (!string.IsNullOrWhiteSpace(e.Notes) && (e.Notes.StartsWith('/') || e.Notes.StartsWith("http", StringComparison.OrdinalIgnoreCase)) ? e.Notes : null)))
            .ToList();

        return new PublicSiteConfigDto(
            settingDict,
            entries.Where(e => e.ContentType == "HomepageSection").ToList(),
            entries.Where(e => e.ContentType == "Page").ToList(),
            entries.Where(e => e.ContentType == "Navigation").ToList(),
            entries.Where(e => e.ContentType == "Legal").ToList(),
            associates);
    }

    private static IReadOnlyCollection<string> ResolveCategoryTags(Expedition e)
    {
        var parsed = ParseStringList(e.CategoryTagsJson);
        if (parsed.Count > 0) return parsed;
        if (e.Category is null) return ["Guided"];
        var slug = e.Category.Slug.ToLowerInvariant();
        if (slug.Contains("4wd")) return ["4WD / AWD", "Guided"];
        if (slug.Contains("private")) return ["Private", "Curated"];
        if (slug.Contains("motor")) return ["Motorcycle", "Guided"];
        return [e.Category.Name];
    }

    private static IReadOnlyCollection<string> ParseStringList(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return [];
        var trimmed = raw.Trim();
        if (trimmed.StartsWith('['))
        {
            try
            {
                return JsonSerializer.Deserialize<List<string>>(trimmed) ?? [];
            }
            catch
            {
                // Fallback to newline split
            }
        }
        return trimmed.Split(['\r', '\n'], StringSplitOptions.RemoveEmptyEntries)
            .Select(s => s.Trim().TrimStart('-', '*').Trim())
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .ToList();
    }

    public async Task<PublicSubmissionResponse> SubmitEnquiryAsync(PublicEnquiryRequest req, CancellationToken ct)
    {
        Guid? expeditionId = null;
        if (!string.IsNullOrWhiteSpace(req.TourSlug))
        {
            var resolved = ResolveCanonicalSlug(req.TourSlug);
            expeditionId = await db.Expeditions
                .Where(e => e.Slug == resolved || e.Slug == req.TourSlug.Trim().ToLowerInvariant())
                .Select(e => (Guid?)e.Id)
                .FirstOrDefaultAsync(ct);
        }
        else if (!string.IsNullOrWhiteSpace(req.TourName))
        {
            var q = req.TourName.Trim().ToLowerInvariant();
            expeditionId = await db.Expeditions
                .Where(e => e.Name.ToLower().Contains(q))
                .Select(e => (Guid?)e.Id)
                .FirstOrDefaultAsync(ct);
        }

        var notes = $"[Website Enquiry] Route: {req.TourName ?? req.TourSlug ?? "General"} | Adults: {req.Adults}, Children: {req.Children} | Message: {req.Message}";
        var enquiry = await crmService.CreateEnquiryAsync(new UpsertEnquiryRequest(
            req.FullName, req.Email, req.Phone, req.Country, expeditionId, null,
            null, null, "INR", EnquiryStage.New, "Website", null, null, null, notes), ct);

        return new PublicSubmissionResponse(
            true,
            "enquiry_received",
            enquiry.EnquiryCode,
            "New",
            "Your expedition request has been logged for review by our team.");
    }

    public async Task<PublicSubmissionResponse> SubmitBookingRequestAsync(PublicBookingRequest req, CancellationToken ct)
    {
        var participants = Math.Max(1, req.Adults + req.Children);
        var specialNotes = string.Join(" | ", new[]
        {
            !string.IsNullOrWhiteSpace(req.SpecialRequirements) ? $"Special: {req.SpecialRequirements}" : null,
            !string.IsNullOrWhiteSpace(req.AdditionalMessage) ? $"Message: {req.AdditionalMessage}" : null,
            $"Adults: {req.Adults}, Children: {req.Children}"
        }.Where(x => x is not null));

        if (req.DepartureId.HasValue)
        {
            var booking = await bookingService.CreateBookingAsync(new CreateBookingRequest(
                null, req.FullName, req.Email, req.Phone, req.Country,
                req.DepartureId.Value, participants, req.RoomPreference, req.VehiclePreference,
                specialNotes, $"Public booking request from travelinkedd website ({req.ExpeditionSlug})",
                null, null, null), ct);

            return new PublicSubmissionResponse(
                true,
                "seat_hold_pending_verification",
                booking.BookingReference,
                booking.Status.ToString(),
                "Your provisional seat hold has been recorded. Our expedition desk will verify permits and send official payment instructions before confirmation.",
                booking.TotalAmount,
                booking.Currency);
        }

        var resolved = ResolveCanonicalSlug(req.ExpeditionSlug);
        var expId = await db.Expeditions
            .Where(e => e.Slug == resolved || e.Slug == req.ExpeditionSlug.Trim().ToLowerInvariant())
            .Select(e => (Guid?)e.Id)
            .FirstOrDefaultAsync(ct);

        var enquiry = await crmService.CreateEnquiryAsync(new UpsertEnquiryRequest(
            req.FullName, req.Email, req.Phone, req.Country, expId, null, null, null,
            "INR", EnquiryStage.New, "WebsiteBookingForm", null, null, null,
            $"Preferred window: {req.DepartureDate ?? "On Request"} | Room: {req.RoomPreference} | Vehicle: {req.VehiclePreference} | {specialNotes}"), ct);

        return new PublicSubmissionResponse(
            true,
            "enquiry_received",
            enquiry.EnquiryCode,
            "New",
            "Your custom booking request has been logged. Our expedition desk will confirm batch availability and pricing shortly.");
    }

    public async Task<object> SubscribeNewsletterAsync(PublicNewsletterRequest req, CancellationToken ct)
    {
        var customer = await crmService.ResolveOrCreateNormalizedCustomerAsync(
            req.Email.Split('@')[0], req.Email, null, null, "INR", "Newsletter", ct);
        customer.ConsentRecordedAtUtc ??= clock.UtcNow;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("NewsletterSubscribed", "CRM", "Customer", customer.Id.ToString(), cancellationToken: ct);
        return new { subscribed = true, email = customer.Email };
    }

    private static string ResolveCanonicalSlug(string input)
    {
        var clean = input.Trim().ToLowerInvariant();
        return SlugAliases.TryGetValue(clean, out var alias) ? alias : clean;
    }
}
