using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Catalog;

public interface ICatalogService
{
    Task<(IReadOnlyCollection<DestinationDto> Items, PaginationMeta Meta)> GetDestinationsAsync(int page, int pageSize, string? search, CancellationToken ct);
    Task<DestinationDto> CreateDestinationAsync(UpsertDestinationRequest req, CancellationToken ct);
    Task<DestinationDto> UpdateDestinationAsync(Guid id, UpsertDestinationRequest req, CancellationToken ct);
    Task DeleteDestinationAsync(Guid id, CancellationToken ct);

    Task<IReadOnlyCollection<CategoryDto>> GetCategoriesAsync(CancellationToken ct);
    Task<CategoryDto> CreateCategoryAsync(UpsertCategoryRequest req, CancellationToken ct);
    Task<CategoryDto> UpdateCategoryAsync(Guid id, UpsertCategoryRequest req, CancellationToken ct);
    Task DeleteCategoryAsync(Guid id, CancellationToken ct);

    Task<(IReadOnlyCollection<ExpeditionDto> Items, PaginationMeta Meta)> GetExpeditionsAsync(int page, int pageSize, string? search, Guid? categoryId, Guid? destinationId, CancellationToken ct);
    Task<ExpeditionDto> GetExpeditionAsync(Guid id, CancellationToken ct);
    Task<ExpeditionDto> CreateExpeditionAsync(UpsertExpeditionRequest req, CancellationToken ct);
    Task<ExpeditionDto> UpdateExpeditionAsync(Guid id, UpsertExpeditionRequest req, CancellationToken ct);
    Task<ExpeditionDto> DuplicateExpeditionAsync(Guid id, CancellationToken ct);
    Task<ExpeditionDto> SetExpeditionStatusAsync(Guid id, PublicationStatus status, CancellationToken ct);
    Task<IReadOnlyCollection<ExpeditionVersionDto>> GetExpeditionVersionsAsync(Guid id, CancellationToken ct);
    Task DeleteExpeditionAsync(Guid id, CancellationToken ct);

    Task<IReadOnlyCollection<ItineraryDayDto>> GetItinerariesAsync(Guid expeditionId, CancellationToken ct);
    Task<ItineraryDayDto> CreateItineraryDayAsync(Guid expeditionId, UpsertItineraryDayRequest req, CancellationToken ct);
    Task<ItineraryDayDto> UpdateItineraryDayAsync(Guid expeditionId, Guid dayId, UpsertItineraryDayRequest req, CancellationToken ct);
    Task ReorderItinerariesAsync(Guid expeditionId, ReorderItinerariesRequest req, CancellationToken ct);
    Task<ItineraryDayDto> DuplicateItineraryDayAsync(Guid expeditionId, Guid dayId, CancellationToken ct);
    Task DeleteItineraryDayAsync(Guid expeditionId, Guid dayId, CancellationToken ct);

    Task<(IReadOnlyCollection<DepartureDto> Items, PaginationMeta Meta)> GetDeparturesAsync(int page, int pageSize, Guid? expeditionId, DepartureStatus? status, CancellationToken ct);
    Task<DepartureDto> GetDepartureAsync(Guid id, CancellationToken ct);
    Task<DepartureDto> CreateDepartureAsync(UpsertDepartureRequest req, CancellationToken ct);
    Task<DepartureDto> UpdateDepartureAsync(Guid id, UpsertDepartureRequest req, CancellationToken ct);
    Task<DepartureDto> SetDepartureStatusAsync(Guid id, DepartureStatus status, CancellationToken ct);
    Task<IReadOnlyCollection<DepartureCapacityHistoryDto>> GetDepartureAvailabilityHistoryAsync(Guid id, CancellationToken ct);
    Task DeleteDepartureAsync(Guid id, CancellationToken ct);
}

public sealed class CatalogService(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit) : ICatalogService
{
    public async Task<(IReadOnlyCollection<DestinationDto> Items, PaginationMeta Meta)> GetDestinationsAsync(
        int page, int pageSize, string? search, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.Destinations.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            query = query.Where(d => d.Name.ToLower().Contains(q) || d.Country.ToLower().Contains(q));
        }

        var total = await query.CountAsync(ct);
        var entities = await query.OrderBy(d => d.Name)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);
        return (entities.Select(MapDest).ToList(), new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<DestinationDto> CreateDestinationAsync(UpsertDestinationRequest req, CancellationToken ct)
    {
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.Destinations.AnyAsync(d => d.Slug == slug, ct))
            throw new ConflictException($"Destination slug '{slug}' already exists.");

        var dest = new Destination
        {
            Name = req.Name.Trim(),
            Slug = slug,
            Country = req.Country.Trim(),
            Region = req.Region?.Trim(),
            ShortDescription = req.ShortDescription?.Trim(),
            FullDescription = req.FullDescription?.Trim(),
            FeaturedImageUrl = req.FeaturedImageUrl?.Trim(),
            HighlightsJson = req.HighlightsJson?.Trim(),
            GalleryJson = req.GalleryJson?.Trim(),
            BestSeason = req.BestSeason?.Trim(),
            Difficulty = req.Difficulty,
            Elevation = req.Elevation?.Trim(),
            DurationSummary = req.DurationSummary?.Trim(),
            ClimateInfo = req.ClimateInfo?.Trim(),
            SeoTitle = req.SeoTitle?.Trim(),
            SeoDescription = req.SeoDescription?.Trim(),
            Status = req.Status,
            IsFeatured = req.IsFeatured
        };
        db.Destinations.Add(dest);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("DestinationCreated", "Destinations", nameof(Destination), dest.Id.ToString(), cancellationToken: ct);
        return MapDest(dest);
    }

    public async Task<DestinationDto> UpdateDestinationAsync(Guid id, UpsertDestinationRequest req, CancellationToken ct)
    {
        var dest = await db.Destinations.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new NotFoundException(nameof(Destination), id);
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.Destinations.AnyAsync(d => d.Id != id && d.Slug == slug, ct))
            throw new ConflictException($"Destination slug '{slug}' already exists.");

        dest.Name = req.Name.Trim();
        dest.Slug = slug;
        dest.Country = req.Country.Trim();
        dest.Region = req.Region?.Trim();
        dest.ShortDescription = req.ShortDescription?.Trim();
        dest.FullDescription = req.FullDescription?.Trim();
        dest.FeaturedImageUrl = req.FeaturedImageUrl?.Trim();
        dest.HighlightsJson = req.HighlightsJson?.Trim() ?? dest.HighlightsJson;
        dest.GalleryJson = req.GalleryJson?.Trim() ?? dest.GalleryJson;
        dest.BestSeason = req.BestSeason?.Trim();
        dest.Difficulty = req.Difficulty;
        dest.Elevation = req.Elevation?.Trim();
        dest.DurationSummary = req.DurationSummary?.Trim();
        dest.ClimateInfo = req.ClimateInfo?.Trim();
        dest.SeoTitle = req.SeoTitle?.Trim();
        dest.SeoDescription = req.SeoDescription?.Trim();
        dest.Status = req.Status;
        dest.IsFeatured = req.IsFeatured;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("DestinationUpdated", "Destinations", nameof(Destination), dest.Id.ToString(), cancellationToken: ct);
        return MapDest(dest);
    }

    public async Task DeleteDestinationAsync(Guid id, CancellationToken ct)
    {
        var dest = await db.Destinations.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new NotFoundException(nameof(Destination), id);
        if (await db.Expeditions.AnyAsync(e => e.DestinationId == id, ct))
            throw new ConflictException("Cannot delete destination linked to active expeditions.");
        dest.IsDeleted = true;
        dest.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyCollection<CategoryDto>> GetCategoriesAsync(CancellationToken ct)
    {
        return await db.ExpeditionCategories.AsNoTracking()
            .OrderBy(c => c.DisplayOrder).ThenBy(c => c.Name)
            .Select(c => new CategoryDto(c.Id, c.Name, c.Slug, c.Description, c.FeaturedImageUrl, c.DisplayOrder, c.IsActive, c.SeoTitle, c.SeoDescription))
            .ToListAsync(ct);
    }

    public async Task<CategoryDto> CreateCategoryAsync(UpsertCategoryRequest req, CancellationToken ct)
    {
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.ExpeditionCategories.AnyAsync(c => c.Slug == slug, ct))
            throw new ConflictException($"Category slug '{slug}' already exists.");
        var cat = new ExpeditionCategory
        {
            Name = req.Name.Trim(),
            Slug = slug,
            Description = req.Description?.Trim(),
            FeaturedImageUrl = req.FeaturedImageUrl?.Trim(),
            DisplayOrder = req.DisplayOrder,
            IsActive = req.IsActive,
            SeoTitle = req.SeoTitle?.Trim(),
            SeoDescription = req.SeoDescription?.Trim()
        };
        db.ExpeditionCategories.Add(cat);
        await db.SaveChangesAsync(ct);
        return new CategoryDto(cat.Id, cat.Name, cat.Slug, cat.Description, cat.FeaturedImageUrl, cat.DisplayOrder, cat.IsActive, cat.SeoTitle, cat.SeoDescription);
    }

    public async Task<CategoryDto> UpdateCategoryAsync(Guid id, UpsertCategoryRequest req, CancellationToken ct)
    {
        var cat = await db.ExpeditionCategories.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(ExpeditionCategory), id);
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.ExpeditionCategories.AnyAsync(c => c.Id != id && c.Slug == slug, ct))
            throw new ConflictException($"Category slug '{slug}' already exists.");
        cat.Name = req.Name.Trim();
        cat.Slug = slug;
        cat.Description = req.Description?.Trim();
        cat.FeaturedImageUrl = req.FeaturedImageUrl?.Trim();
        cat.DisplayOrder = req.DisplayOrder;
        cat.IsActive = req.IsActive;
        cat.SeoTitle = req.SeoTitle?.Trim();
        cat.SeoDescription = req.SeoDescription?.Trim();
        await db.SaveChangesAsync(ct);
        return new CategoryDto(cat.Id, cat.Name, cat.Slug, cat.Description, cat.FeaturedImageUrl, cat.DisplayOrder, cat.IsActive, cat.SeoTitle, cat.SeoDescription);
    }

    public async Task DeleteCategoryAsync(Guid id, CancellationToken ct)
    {
        var cat = await db.ExpeditionCategories.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(ExpeditionCategory), id);
        if (await db.Expeditions.AnyAsync(e => e.CategoryId == id, ct))
            throw new ConflictException("Cannot delete category assigned to expeditions.");
        cat.IsDeleted = true;
        cat.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<(IReadOnlyCollection<ExpeditionDto> Items, PaginationMeta Meta)> GetExpeditionsAsync(
        int page, int pageSize, string? search, Guid? categoryId, Guid? destinationId, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.Expeditions.AsNoTracking()
            .Include(e => e.Category)
            .Include(e => e.Destination)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var q = search.Trim().ToLowerInvariant();
            query = query.Where(e => e.Name.ToLower().Contains(q) || e.Destination.Name.ToLower().Contains(q));
        }
        if (categoryId.HasValue) query = query.Where(e => e.CategoryId == categoryId.Value);
        if (destinationId.HasValue) query = query.Where(e => e.DestinationId == destinationId.Value);

        var total = await query.CountAsync(ct);
        var entities = await query.OrderBy(e => e.Name)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);

        return (entities.Select(MapExpedition).ToList(), new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<ExpeditionDto> GetExpeditionAsync(Guid id, CancellationToken ct)
    {
        var exp = await db.Expeditions.AsNoTracking()
            .Include(e => e.Category).Include(e => e.Destination)
            .FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Expedition), id);
        return MapExpedition(exp);
    }

    public async Task<ExpeditionDto> CreateExpeditionAsync(UpsertExpeditionRequest req, CancellationToken ct)
    {
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.Expeditions.AnyAsync(e => e.Slug == slug, ct))
            throw new ConflictException($"Expedition slug '{slug}' already exists.");

        var exp = new Expedition
        {
            Name = req.Name.Trim(),
            Slug = slug,
            CategoryId = req.CategoryId,
            DestinationId = req.DestinationId,
            ShortDescription = req.ShortDescription?.Trim(),
            DetailedDescription = req.DetailedDescription?.Trim(),
            HeroImageUrl = req.HeroImageUrl?.Trim(),
            DurationDays = req.DurationDays,
            DurationNights = req.DurationNights,
            DistanceKm = req.DistanceKm,
            Difficulty = req.Difficulty,
            StartingLocation = req.StartingLocation?.Trim(),
            EndingLocation = req.EndingLocation?.Trim(),
            BestSeason = req.BestSeason?.Trim(),
            MinParticipants = req.MinParticipants,
            MaxParticipants = req.MaxParticipants,
            BasePrice = req.BasePrice,
            Currency = req.Currency.ToUpperInvariant(),
            IsPriceOnRequest = req.IsPriceOnRequest,
            AccommodationInfo = req.AccommodationInfo?.Trim(),
            TransportationInfo = req.TransportationInfo?.Trim(),
            Terrain = req.Terrain?.Trim(),
            MaxAltitude = req.MaxAltitude?.Trim(),
            Weather = req.Weather?.Trim(),
            MealsInfo = req.MealsInfo?.Trim(),
            CategoryTagsJson = req.CategoryTagsJson?.Trim(),
            ImportantInfo = req.HighlightsJson?.Trim(),
            InclusionsJson = req.InclusionsJson?.Trim(),
            ExclusionsJson = req.ExclusionsJson?.Trim(),
            GalleryJson = req.GalleryJson?.Trim(),
            SeoTitle = req.SeoTitle?.Trim(),
            SeoDescription = req.SeoDescription?.Trim(),
            Status = req.Status,
            VersionNumber = 1
        };

        db.Expeditions.Add(exp);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("ExpeditionCreated", "Expeditions", nameof(Expedition), exp.Id.ToString(), cancellationToken: ct);
        return await GetExpeditionAsync(exp.Id, ct);
    }

    public async Task<ExpeditionDto> UpdateExpeditionAsync(Guid id, UpsertExpeditionRequest req, CancellationToken ct)
    {
        var exp = await db.Expeditions.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Expedition), id);
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.Expeditions.AnyAsync(e => e.Id != id && e.Slug == slug, ct))
            throw new ConflictException($"Expedition slug '{slug}' already exists.");

        db.ExpeditionVersions.Add(new ExpeditionVersion
        {
            ExpeditionId = exp.Id,
            VersionNumber = exp.VersionNumber,
            SnapshotJson = JsonSerializer.Serialize(new { exp.Name, exp.Slug, exp.DurationDays, exp.BasePrice, exp.Currency, exp.Status }),
            CreatedByUserId = currentUser.UserId
        });

        exp.Name = req.Name.Trim();
        exp.Slug = slug;
        exp.CategoryId = req.CategoryId;
        exp.DestinationId = req.DestinationId;
        exp.ShortDescription = req.ShortDescription?.Trim();
        exp.DetailedDescription = req.DetailedDescription?.Trim();
        exp.HeroImageUrl = req.HeroImageUrl?.Trim();
        exp.DurationDays = req.DurationDays;
        exp.DurationNights = req.DurationNights;
        exp.DistanceKm = req.DistanceKm;
        exp.Difficulty = req.Difficulty;
        exp.StartingLocation = req.StartingLocation?.Trim();
        exp.EndingLocation = req.EndingLocation?.Trim();
        exp.BestSeason = req.BestSeason?.Trim();
        exp.MinParticipants = req.MinParticipants;
        exp.MaxParticipants = req.MaxParticipants;
        exp.BasePrice = req.BasePrice;
        exp.Currency = req.Currency.ToUpperInvariant();
        exp.IsPriceOnRequest = req.IsPriceOnRequest;
        exp.AccommodationInfo = req.AccommodationInfo?.Trim();
        exp.TransportationInfo = req.TransportationInfo?.Trim();
        exp.Terrain = req.Terrain?.Trim() ?? exp.Terrain;
        exp.MaxAltitude = req.MaxAltitude?.Trim() ?? exp.MaxAltitude;
        exp.Weather = req.Weather?.Trim() ?? exp.Weather;
        exp.MealsInfo = req.MealsInfo?.Trim() ?? exp.MealsInfo;
        exp.CategoryTagsJson = req.CategoryTagsJson?.Trim() ?? exp.CategoryTagsJson;
        exp.ImportantInfo = req.HighlightsJson?.Trim() ?? exp.ImportantInfo;
        exp.InclusionsJson = req.InclusionsJson?.Trim() ?? exp.InclusionsJson;
        exp.ExclusionsJson = req.ExclusionsJson?.Trim() ?? exp.ExclusionsJson;
        exp.GalleryJson = req.GalleryJson?.Trim() ?? exp.GalleryJson;
        exp.SeoTitle = req.SeoTitle?.Trim();
        exp.SeoDescription = req.SeoDescription?.Trim();
        exp.Status = req.Status;
        exp.VersionNumber++;

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("ExpeditionUpdated", "Expeditions", nameof(Expedition), exp.Id.ToString(), cancellationToken: ct);
        return await GetExpeditionAsync(exp.Id, ct);
    }

    public async Task<ExpeditionDto> DuplicateExpeditionAsync(Guid id, CancellationToken ct)
    {
        var source = await db.Expeditions.Include(e => e.ItineraryDays).FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Expedition), id);

        var copy = new Expedition
        {
            Name = $"{source.Name} (Copy)",
            Slug = $"{source.Slug}-copy-{Guid.NewGuid().ToString("N")[..6]}",
            CategoryId = source.CategoryId,
            DestinationId = source.DestinationId,
            ShortDescription = source.ShortDescription,
            DetailedDescription = source.DetailedDescription,
            HeroImageUrl = source.HeroImageUrl,
            DurationDays = source.DurationDays,
            DurationNights = source.DurationNights,
            DistanceKm = source.DistanceKm,
            Difficulty = source.Difficulty,
            StartingLocation = source.StartingLocation,
            EndingLocation = source.EndingLocation,
            BestSeason = source.BestSeason,
            MinParticipants = source.MinParticipants,
            MaxParticipants = source.MaxParticipants,
            BasePrice = source.BasePrice,
            Currency = source.Currency,
            IsPriceOnRequest = source.IsPriceOnRequest,
            AccommodationInfo = source.AccommodationInfo,
            TransportationInfo = source.TransportationInfo,
            Terrain = source.Terrain,
            MaxAltitude = source.MaxAltitude,
            Weather = source.Weather,
            MealsInfo = source.MealsInfo,
            CategoryTagsJson = source.CategoryTagsJson,
            ImportantInfo = source.ImportantInfo,
            InclusionsJson = source.InclusionsJson,
            ExclusionsJson = source.ExclusionsJson,
            GalleryJson = source.GalleryJson,
            Status = PublicationStatus.Draft,
            VersionNumber = 1
        };

        foreach (var day in source.ItineraryDays.OrderBy(d => d.DayNumber))
        {
            copy.ItineraryDays.Add(new ItineraryDay
            {
                DayNumber = day.DayNumber,
                Title = day.Title,
                Description = day.Description,
                StartingPoint = day.StartingPoint,
                EndingPoint = day.EndingPoint,
                DistanceKm = day.DistanceKm,
                TravelDuration = day.TravelDuration,
                Elevation = day.Elevation,
                Accommodation = day.Accommodation,
                Meals = day.Meals,
                ImportantNotes = day.ImportantNotes
            });
        }

        db.Expeditions.Add(copy);
        await db.SaveChangesAsync(ct);
        return await GetExpeditionAsync(copy.Id, ct);
    }

    public async Task<ExpeditionDto> SetExpeditionStatusAsync(Guid id, PublicationStatus status, CancellationToken ct)
    {
        var exp = await db.Expeditions.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Expedition), id);
        exp.Status = status;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("ExpeditionStatusChanged", "Expeditions", nameof(Expedition), exp.Id.ToString(), after: new { status }, cancellationToken: ct);
        return await GetExpeditionAsync(exp.Id, ct);
    }

    public async Task<IReadOnlyCollection<ExpeditionVersionDto>> GetExpeditionVersionsAsync(Guid id, CancellationToken ct)
    {
        if (!await db.Expeditions.AnyAsync(e => e.Id == id, ct))
            throw new NotFoundException(nameof(Expedition), id);

        return await db.ExpeditionVersions.AsNoTracking()
            .Where(v => v.ExpeditionId == id)
            .OrderByDescending(v => v.VersionNumber)
            .Select(v => new ExpeditionVersionDto(v.Id, v.ExpeditionId, v.VersionNumber, v.SnapshotJson, v.CreatedByUserId, v.CreatedAtUtc))
            .ToListAsync(ct);
    }

    public async Task DeleteExpeditionAsync(Guid id, CancellationToken ct)
    {
        var exp = await db.Expeditions.FirstOrDefaultAsync(e => e.Id == id, ct)
            ?? throw new NotFoundException(nameof(Expedition), id);
        exp.IsDeleted = true;
        exp.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyCollection<ItineraryDayDto>> GetItinerariesAsync(Guid expeditionId, CancellationToken ct)
    {
        var days = await db.ItineraryDays.AsNoTracking()
            .Where(d => d.ExpeditionId == expeditionId)
            .OrderBy(d => d.DayNumber)
            .ToListAsync(ct);
        return days.Select(MapDay).ToList();
    }

    public async Task<ItineraryDayDto> CreateItineraryDayAsync(Guid expeditionId, UpsertItineraryDayRequest req, CancellationToken ct)
    {
        if (!await db.Expeditions.AnyAsync(e => e.Id == expeditionId, ct))
            throw new NotFoundException(nameof(Expedition), expeditionId);

        var day = new ItineraryDay
        {
            ExpeditionId = expeditionId,
            DayNumber = req.DayNumber,
            Title = req.Title.Trim(),
            Description = req.Description?.Trim(),
            StartingPoint = req.StartingPoint?.Trim(),
            EndingPoint = req.EndingPoint?.Trim(),
            DistanceKm = req.DistanceKm,
            TravelDuration = req.TravelDuration?.Trim(),
            Elevation = req.Elevation?.Trim(),
            Accommodation = req.Accommodation?.Trim(),
            Meals = req.Meals?.Trim(),
            ImportantNotes = req.ImportantNotes?.Trim()
        };
        db.ItineraryDays.Add(day);
        await db.SaveChangesAsync(ct);
        return MapDay(day);
    }

    public async Task<ItineraryDayDto> UpdateItineraryDayAsync(Guid expeditionId, Guid dayId, UpsertItineraryDayRequest req, CancellationToken ct)
    {
        var day = await db.ItineraryDays.FirstOrDefaultAsync(d => d.Id == dayId && d.ExpeditionId == expeditionId, ct)
            ?? throw new NotFoundException(nameof(ItineraryDay), dayId);

        day.DayNumber = req.DayNumber;
        day.Title = req.Title.Trim();
        day.Description = req.Description?.Trim();
        day.StartingPoint = req.StartingPoint?.Trim();
        day.EndingPoint = req.EndingPoint?.Trim();
        day.DistanceKm = req.DistanceKm;
        day.TravelDuration = req.TravelDuration?.Trim();
        day.Elevation = req.Elevation?.Trim();
        day.Accommodation = req.Accommodation?.Trim();
        day.Meals = req.Meals?.Trim();
        day.ImportantNotes = req.ImportantNotes?.Trim();
        await db.SaveChangesAsync(ct);
        return MapDay(day);
    }

    public async Task ReorderItinerariesAsync(Guid expeditionId, ReorderItinerariesRequest req, CancellationToken ct)
    {
        var days = await db.ItineraryDays.Where(d => d.ExpeditionId == expeditionId).ToListAsync(ct);
        for (var i = 0; i < req.OrderedDayIds.Count; i++)
        {
            var match = days.FirstOrDefault(d => d.Id == req.OrderedDayIds[i]);
            if (match is not null) match.DayNumber = i + 1;
        }
        await db.SaveChangesAsync(ct);
    }

    public async Task<ItineraryDayDto> DuplicateItineraryDayAsync(Guid expeditionId, Guid dayId, CancellationToken ct)
    {
        var day = await db.ItineraryDays.FirstOrDefaultAsync(d => d.Id == dayId && d.ExpeditionId == expeditionId, ct)
            ?? throw new NotFoundException(nameof(ItineraryDay), dayId);
        var maxDay = await db.ItineraryDays.Where(d => d.ExpeditionId == expeditionId).MaxAsync(d => (int?)d.DayNumber, ct) ?? 0;

        var copy = new ItineraryDay
        {
            ExpeditionId = expeditionId,
            DayNumber = maxDay + 1,
            Title = $"{day.Title} (Copy)",
            Description = day.Description,
            StartingPoint = day.StartingPoint,
            EndingPoint = day.EndingPoint,
            DistanceKm = day.DistanceKm,
            TravelDuration = day.TravelDuration,
            Elevation = day.Elevation,
            Accommodation = day.Accommodation,
            Meals = day.Meals,
            ImportantNotes = day.ImportantNotes
        };
        db.ItineraryDays.Add(copy);
        await db.SaveChangesAsync(ct);
        return MapDay(copy);
    }

    public async Task DeleteItineraryDayAsync(Guid expeditionId, Guid dayId, CancellationToken ct)
    {
        var day = await db.ItineraryDays.FirstOrDefaultAsync(d => d.Id == dayId && d.ExpeditionId == expeditionId, ct)
            ?? throw new NotFoundException(nameof(ItineraryDay), dayId);
        day.IsDeleted = true;
        day.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<(IReadOnlyCollection<DepartureDto> Items, PaginationMeta Meta)> GetDeparturesAsync(
        int page, int pageSize, Guid? expeditionId, DepartureStatus? status, CancellationToken ct)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var query = db.DepartureSchedules.AsNoTracking().Include(d => d.Expedition).AsQueryable();

        if (expeditionId.HasValue) query = query.Where(d => d.ExpeditionId == expeditionId.Value);
        if (status.HasValue) query = query.Where(d => d.Status == status.Value);

        var total = await query.CountAsync(ct);
        var entities = await query.OrderBy(d => d.StartDateUtc)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync(ct);
        return (entities.Select(MapDeparture).ToList(), new PaginationMeta(page, pageSize, total, Math.Max(1, (int)Math.Ceiling(total / (double)pageSize))));
    }

    public async Task<DepartureDto> GetDepartureAsync(Guid id, CancellationToken ct)
    {
        var dep = await db.DepartureSchedules.AsNoTracking()
            .Include(d => d.Expedition)
            .FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new NotFoundException(nameof(DepartureSchedule), id);
        return MapDeparture(dep);
    }

    public async Task<DepartureDto> CreateDepartureAsync(UpsertDepartureRequest req, CancellationToken ct)
    {
        var exp = await db.Expeditions.FirstOrDefaultAsync(e => e.Id == req.ExpeditionId, ct)
            ?? throw new NotFoundException(nameof(Expedition), req.ExpeditionId);

        var dep = new DepartureSchedule
        {
            ExpeditionId = req.ExpeditionId,
            DepartureName = req.DepartureName.Trim(),
            StartDateUtc = DateTime.SpecifyKind(req.StartDateUtc, DateTimeKind.Utc),
            EndDateUtc = DateTime.SpecifyKind(req.EndDateUtc, DateTimeKind.Utc),
            BookingDeadlineUtc = req.BookingDeadlineUtc.HasValue ? DateTime.SpecifyKind(req.BookingDeadlineUtc.Value, DateTimeKind.Utc) : null,
            MaxCapacity = req.MaxCapacity,
            MinParticipants = req.MinParticipants,
            BasePriceOverride = req.BasePriceOverride,
            Currency = req.Currency.ToUpperInvariant(),
            Status = req.Status,
            OperationalNotes = req.OperationalNotes?.Trim()
        };

        db.DepartureSchedules.Add(dep);
        await db.SaveChangesAsync(ct);
        dep.Expedition = exp;
        await audit.LogAsync("DepartureCreated", "Departures", nameof(DepartureSchedule), dep.Id.ToString(), cancellationToken: ct);
        return MapDeparture(dep);
    }

    public async Task<DepartureDto> UpdateDepartureAsync(Guid id, UpsertDepartureRequest req, CancellationToken ct)
    {
        var dep = await db.DepartureSchedules.Include(d => d.Expedition).FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new NotFoundException(nameof(DepartureSchedule), id);

        if (req.MaxCapacity < dep.ConfirmedSeats + dep.ReservedSeats)
        {
            throw new DomainException("Max capacity cannot be reduced below existing confirmed and reserved seats.");
        }

        dep.DepartureName = req.DepartureName.Trim();
        dep.StartDateUtc = DateTime.SpecifyKind(req.StartDateUtc, DateTimeKind.Utc);
        dep.EndDateUtc = DateTime.SpecifyKind(req.EndDateUtc, DateTimeKind.Utc);
        dep.BookingDeadlineUtc = req.BookingDeadlineUtc.HasValue ? DateTime.SpecifyKind(req.BookingDeadlineUtc.Value, DateTimeKind.Utc) : null;
        dep.MaxCapacity = req.MaxCapacity;
        dep.MinParticipants = req.MinParticipants;
        dep.BasePriceOverride = req.BasePriceOverride;
        dep.Currency = req.Currency.ToUpperInvariant();
        dep.Status = req.Status;
        dep.OperationalNotes = req.OperationalNotes?.Trim();

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("DepartureUpdated", "Departures", nameof(DepartureSchedule), dep.Id.ToString(), cancellationToken: ct);
        return MapDeparture(dep);
    }

    public async Task<DepartureDto> SetDepartureStatusAsync(Guid id, DepartureStatus status, CancellationToken ct)
    {
        var dep = await db.DepartureSchedules.Include(d => d.Expedition).FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new NotFoundException(nameof(DepartureSchedule), id);
        dep.Status = status;
        dep.ConcurrencyStamp = Guid.NewGuid();
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("DepartureStatusChanged", "Departures", nameof(DepartureSchedule), dep.Id.ToString(), after: new { status }, cancellationToken: ct);
        return MapDeparture(dep);
    }

    public async Task<IReadOnlyCollection<DepartureCapacityHistoryDto>> GetDepartureAvailabilityHistoryAsync(Guid id, CancellationToken ct)
    {
        if (!await db.DepartureSchedules.AnyAsync(d => d.Id == id, ct))
            throw new NotFoundException(nameof(DepartureSchedule), id);

        return await db.DepartureCapacityHistories.AsNoTracking()
            .Where(h => h.DepartureId == id)
            .OrderByDescending(h => h.CreatedAtUtc)
            .Select(h => new DepartureCapacityHistoryDto(h.Id, h.DepartureId, h.DeltaConfirmed, h.DeltaReserved, h.Reason, h.BookingId, h.CreatedAtUtc))
            .ToListAsync(ct);
    }

    public async Task DeleteDepartureAsync(Guid id, CancellationToken ct)
    {
        var dep = await db.DepartureSchedules.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new NotFoundException(nameof(DepartureSchedule), id);
        if (dep.ConfirmedSeats > 0 || dep.ReservedSeats > 0)
            throw new ConflictException("Cannot delete departure with active bookings or seat reservations.");
        dep.IsDeleted = true;
        dep.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    private static DestinationDto MapDest(Destination d) => new(d.Id, d.Name, d.Slug, d.Country, d.Region, d.ShortDescription, d.FullDescription, d.FeaturedImageUrl, d.BestSeason, d.Difficulty, d.Elevation, d.DurationSummary, d.ClimateInfo, d.SeoTitle, d.SeoDescription, d.Status, d.IsFeatured, d.HighlightsJson, d.GalleryJson);
    private static ExpeditionDto MapExpedition(Expedition e) => new(e.Id, e.Name, e.Slug, e.CategoryId, e.Category?.Name ?? "Uncategorized", e.DestinationId, e.Destination?.Name ?? "Removed Destination", e.ShortDescription, e.DetailedDescription, e.HeroImageUrl, e.DurationDays, e.DurationNights, e.DistanceKm, e.Difficulty, e.StartingLocation, e.EndingLocation, e.BestSeason, e.MinParticipants, e.MaxParticipants, e.BasePrice, e.Currency, e.IsPriceOnRequest, e.AccommodationInfo, e.TransportationInfo, e.SeoTitle, e.SeoDescription, e.Status, e.VersionNumber, e.ImportantInfo, e.InclusionsJson, e.ExclusionsJson, e.GalleryJson, e.Terrain, e.MaxAltitude, e.Weather, e.MealsInfo, e.CategoryTagsJson);
    private static ItineraryDayDto MapDay(ItineraryDay d) => new(d.Id, d.ExpeditionId, d.DayNumber, d.Title, d.Description, d.StartingPoint, d.EndingPoint, d.DistanceKm, d.TravelDuration, d.Elevation, d.Accommodation, d.Meals, d.ImportantNotes);
    private static DepartureDto MapDeparture(DepartureSchedule d) => new(d.Id, d.ExpeditionId, d.Expedition?.Name ?? "Removed Expedition", d.DepartureName, d.StartDateUtc, d.EndDateUtc, d.BookingDeadlineUtc, d.MaxCapacity, d.MinParticipants, d.ConfirmedSeats, d.ReservedSeats, d.AvailableSeats, d.WaitlistCount, d.BasePriceOverride, d.Currency, d.Status, d.OperationalNotes);
}
