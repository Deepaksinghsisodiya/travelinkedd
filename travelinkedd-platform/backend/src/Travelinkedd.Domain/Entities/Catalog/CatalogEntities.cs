using Travelinkedd.Domain.Common;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Domain.Entities.Catalog;

public class Destination : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string? Region { get; set; }
    public string? ShortDescription { get; set; }
    public string? FullDescription { get; set; }
    public string? FeaturedImageUrl { get; set; }
    public string? FeaturedImageAlt { get; set; }
    public string? GalleryJson { get; set; }
    public string? HighlightsJson { get; set; }
    public string? BestSeason { get; set; }
    public DifficultyLevel Difficulty { get; set; } = DifficultyLevel.Moderate;
    public string? Elevation { get; set; }
    public string? DurationSummary { get; set; }
    public string? ClimateInfo { get; set; }
    public string? SeoTitle { get; set; }
    public string? SeoDescription { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
    public bool IsFeatured { get; set; }

    public ICollection<Expedition> Expeditions { get; set; } = [];
}

public class ExpeditionCategory : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? FeaturedImageUrl { get; set; }
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public string? SeoTitle { get; set; }
    public string? SeoDescription { get; set; }

    public ICollection<Expedition> Expeditions { get; set; } = [];
}

public class Expedition : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public Guid CategoryId { get; set; }
    public ExpeditionCategory Category { get; set; } = null!;
    public Guid DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;
    public string? ShortDescription { get; set; }
    public string? DetailedDescription { get; set; }
    public string? HeroImageUrl { get; set; }
    public string? GalleryJson { get; set; }
    public string? VideosJson { get; set; }
    public int DurationDays { get; set; }
    public int DurationNights { get; set; }
    public int? DistanceKm { get; set; }
    public DifficultyLevel Difficulty { get; set; } = DifficultyLevel.Moderate;
    public string? StartingLocation { get; set; }
    public string? EndingLocation { get; set; }
    public string? BestSeason { get; set; }
    public int MinParticipants { get; set; } = 1;
    public int MaxParticipants { get; set; } = 12;
    public decimal? BasePrice { get; set; }
    public string Currency { get; set; } = "INR";
    public bool IsPriceOnRequest { get; set; } = true;
    public string? AccommodationInfo { get; set; }
    public string? TransportationInfo { get; set; }
    public string? Terrain { get; set; }
    public string? MaxAltitude { get; set; }
    public string? Weather { get; set; }
    public string? MealsInfo { get; set; }
    public string? CategoryTagsJson { get; set; }
    public string? InclusionsJson { get; set; }
    public string? ExclusionsJson { get; set; }
    public string? ImportantInfo { get; set; }
    public string? PreparationGuide { get; set; }
    public string? RequiredDocumentsJson { get; set; }
    public string? FaqsJson { get; set; }
    public string? SeoTitle { get; set; }
    public string? SeoDescription { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
    public int VersionNumber { get; set; } = 1;

    public ICollection<ItineraryDay> ItineraryDays { get; set; } = [];
    public ICollection<DepartureSchedule> Departures { get; set; } = [];
    public ICollection<ExpeditionVersion> Versions { get; set; } = [];
}

public class ExpeditionVersion : BaseEntity
{
    public Guid ExpeditionId { get; set; }
    public Expedition Expedition { get; set; } = null!;
    public int VersionNumber { get; set; }
    public string SnapshotJson { get; set; } = string.Empty;
    public Guid? CreatedByUserId { get; set; }
}

public class ItineraryDay : BaseEntity
{
    public Guid ExpeditionId { get; set; }
    public Expedition Expedition { get; set; } = null!;
    public int DayNumber { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? StartingPoint { get; set; }
    public string? EndingPoint { get; set; }
    public int? DistanceKm { get; set; }
    public string? TravelDuration { get; set; }
    public string? Elevation { get; set; }
    public string? Accommodation { get; set; }
    public string? Meals { get; set; }
    public string? ActivitiesJson { get; set; }
    public string? ImagesJson { get; set; }
    public string? ImportantNotes { get; set; }
}

public class DepartureSchedule : BaseEntity
{
    public Guid ExpeditionId { get; set; }
    public Expedition Expedition { get; set; } = null!;
    public string DepartureName { get; set; } = string.Empty;
    public DateTime StartDateUtc { get; set; }
    public DateTime EndDateUtc { get; set; }
    public DateTime? BookingDeadlineUtc { get; set; }
    public int MaxCapacity { get; set; }
    public int MinParticipants { get; set; } = 1;
    public int ConfirmedSeats { get; set; }
    public int ReservedSeats { get; set; }
    public int WaitlistCount { get; set; }
    public decimal? BasePriceOverride { get; set; }
    public string Currency { get; set; } = "INR";
    public DepartureStatus Status { get; set; } = DepartureStatus.Scheduled;
    public string? OperationalNotes { get; set; }
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();

    public int AvailableSeats => Math.Max(0, MaxCapacity - ConfirmedSeats - ReservedSeats);

    public ICollection<DepartureCapacityHistory> CapacityHistories { get; set; } = [];
}

public class DepartureCapacityHistory : BaseEntity
{
    public Guid DepartureId { get; set; }
    public DepartureSchedule Departure { get; set; } = null!;
    public int DeltaConfirmed { get; set; }
    public int DeltaReserved { get; set; }
    public string Reason { get; set; } = string.Empty;
    public Guid? BookingId { get; set; }
}
