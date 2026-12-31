using FluentValidation;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Application.Catalog;

public sealed record DestinationDto(
    Guid Id,
    string Name,
    string Slug,
    string Country,
    string? Region,
    string? ShortDescription,
    string? FullDescription,
    string? FeaturedImageUrl,
    string? BestSeason,
    DifficultyLevel Difficulty,
    string? Elevation,
    string? DurationSummary,
    string? ClimateInfo,
    string? SeoTitle,
    string? SeoDescription,
    PublicationStatus Status,
    bool IsFeatured,
    string? HighlightsJson = null,
    string? GalleryJson = null);

public sealed record UpsertDestinationRequest(
    string Name,
    string Slug,
    string Country,
    string? Region,
    string? ShortDescription,
    string? FullDescription,
    string? FeaturedImageUrl,
    string? BestSeason,
    DifficultyLevel Difficulty,
    string? Elevation,
    string? DurationSummary,
    string? ClimateInfo,
    string? SeoTitle,
    string? SeoDescription,
    PublicationStatus Status,
    bool IsFeatured,
    string? HighlightsJson = null,
    string? GalleryJson = null);

public sealed record CategoryDto(
    Guid Id,
    string Name,
    string Slug,
    string? Description,
    string? FeaturedImageUrl,
    int DisplayOrder,
    bool IsActive,
    string? SeoTitle,
    string? SeoDescription);

public sealed record UpsertCategoryRequest(
    string Name,
    string Slug,
    string? Description,
    string? FeaturedImageUrl,
    int DisplayOrder,
    bool IsActive,
    string? SeoTitle,
    string? SeoDescription);

public sealed record ExpeditionDto(
    Guid Id,
    string Name,
    string Slug,
    Guid CategoryId,
    string CategoryName,
    Guid DestinationId,
    string DestinationName,
    string? ShortDescription,
    string? DetailedDescription,
    string? HeroImageUrl,
    int DurationDays,
    int DurationNights,
    int? DistanceKm,
    DifficultyLevel Difficulty,
    string? StartingLocation,
    string? EndingLocation,
    string? BestSeason,
    int MinParticipants,
    int MaxParticipants,
    decimal? BasePrice,
    string Currency,
    bool IsPriceOnRequest,
    string? AccommodationInfo,
    string? TransportationInfo,
    string? SeoTitle,
    string? SeoDescription,
    PublicationStatus Status,
    int VersionNumber,
    string? HighlightsJson = null,
    string? InclusionsJson = null,
    string? ExclusionsJson = null,
    string? GalleryJson = null,
    string? Terrain = null,
    string? MaxAltitude = null,
    string? Weather = null,
    string? MealsInfo = null,
    string? CategoryTagsJson = null);

public sealed record UpsertExpeditionRequest(
    string Name,
    string Slug,
    Guid CategoryId,
    Guid DestinationId,
    string? ShortDescription,
    string? DetailedDescription,
    string? HeroImageUrl,
    int DurationDays,
    int DurationNights,
    int? DistanceKm,
    DifficultyLevel Difficulty,
    string? StartingLocation,
    string? EndingLocation,
    string? BestSeason,
    int MinParticipants,
    int MaxParticipants,
    decimal? BasePrice,
    string Currency,
    bool IsPriceOnRequest,
    string? AccommodationInfo,
    string? TransportationInfo,
    string? SeoTitle,
    string? SeoDescription,
    PublicationStatus Status,
    string? HighlightsJson = null,
    string? InclusionsJson = null,
    string? ExclusionsJson = null,
    string? GalleryJson = null,
    string? Terrain = null,
    string? MaxAltitude = null,
    string? Weather = null,
    string? MealsInfo = null,
    string? CategoryTagsJson = null);

public sealed record ItineraryDayDto(
    Guid Id,
    Guid ExpeditionId,
    int DayNumber,
    string Title,
    string? Description,
    string? StartingPoint,
    string? EndingPoint,
    int? DistanceKm,
    string? TravelDuration,
    string? Elevation,
    string? Accommodation,
    string? Meals,
    string? ImportantNotes);

public sealed record UpsertItineraryDayRequest(
    int DayNumber,
    string Title,
    string? Description,
    string? StartingPoint,
    string? EndingPoint,
    int? DistanceKm,
    string? TravelDuration,
    string? Elevation,
    string? Accommodation,
    string? Meals,
    string? ImportantNotes);

public sealed record ReorderItinerariesRequest(IReadOnlyList<Guid> OrderedDayIds);

public sealed record SetPublicationStatusRequest(PublicationStatus Status);

public sealed record SetDepartureStatusRequest(DepartureStatus Status);

public sealed record ExpeditionVersionDto(
    Guid Id,
    Guid ExpeditionId,
    int VersionNumber,
    string SnapshotJson,
    Guid? CreatedByUserId,
    DateTime CreatedAtUtc);

public sealed record DepartureCapacityHistoryDto(
    Guid Id,
    Guid DepartureId,
    int DeltaConfirmed,
    int DeltaReserved,
    string Reason,
    Guid? BookingId,
    DateTime CreatedAtUtc);

public sealed record DepartureDto(
    Guid Id,
    Guid ExpeditionId,
    string ExpeditionName,
    string DepartureName,
    DateTime StartDateUtc,
    DateTime EndDateUtc,
    DateTime? BookingDeadlineUtc,
    int MaxCapacity,
    int MinParticipants,
    int ConfirmedSeats,
    int ReservedSeats,
    int AvailableSeats,
    int WaitlistCount,
    decimal? BasePriceOverride,
    string Currency,
    DepartureStatus Status,
    string? OperationalNotes);

public sealed record UpsertDepartureRequest(
    Guid ExpeditionId,
    string DepartureName,
    DateTime StartDateUtc,
    DateTime EndDateUtc,
    DateTime? BookingDeadlineUtc,
    int MaxCapacity,
    int MinParticipants,
    decimal? BasePriceOverride,
    string Currency,
    DepartureStatus Status,
    string? OperationalNotes);

public sealed class UpsertDestinationValidator : AbstractValidator<UpsertDestinationRequest>
{
    public UpsertDestinationValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(180);
        RuleFor(x => x.Country).NotEmpty().MaximumLength(100);
    }
}

public sealed class UpsertCategoryValidator : AbstractValidator<UpsertCategoryRequest>
{
    public UpsertCategoryValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(140);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(160);
    }
}

public sealed class UpsertExpeditionValidator : AbstractValidator<UpsertExpeditionRequest>
{
    public UpsertExpeditionValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200);
        RuleFor(x => x.CategoryId).NotEmpty();
        RuleFor(x => x.DestinationId).NotEmpty();
        RuleFor(x => x.DurationDays).GreaterThan(0);
        RuleFor(x => x.DurationNights).GreaterThanOrEqualTo(0);
        RuleFor(x => x.MaxParticipants).GreaterThanOrEqualTo(x => x.MinParticipants);
        RuleFor(x => x.Currency).NotEmpty().Length(3);
    }
}

public sealed class UpsertItineraryDayValidator : AbstractValidator<UpsertItineraryDayRequest>
{
    public UpsertItineraryDayValidator()
    {
        RuleFor(x => x.DayNumber).GreaterThan(0);
        RuleFor(x => x.Title).NotEmpty().MaximumLength(220);
    }
}

public sealed class UpsertDepartureValidator : AbstractValidator<UpsertDepartureRequest>
{
    public UpsertDepartureValidator()
    {
        RuleFor(x => x.ExpeditionId).NotEmpty();
        RuleFor(x => x.DepartureName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.EndDateUtc).GreaterThan(x => x.StartDateUtc);
        RuleFor(x => x.MaxCapacity).GreaterThan(0);
        RuleFor(x => x.MinParticipants).GreaterThan(0).LessThanOrEqualTo(x => x.MaxCapacity);
        RuleFor(x => x.Currency).NotEmpty().Length(3);
    }
}
