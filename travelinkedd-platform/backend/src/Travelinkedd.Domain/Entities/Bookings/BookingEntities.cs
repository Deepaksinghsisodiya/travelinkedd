using Travelinkedd.Domain.Common;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Domain.Entities.Bookings;

public class Customer : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Country { get; set; }
    public string? Address { get; set; }
    public string PreferredLanguage { get; set; } = "en";
    public string PreferredCurrency { get; set; } = "INR";
    public string? Source { get; set; }
    public string? Notes { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string? TagsJson { get; set; }
    public DateTime? ConsentRecordedAtUtc { get; set; }

    public ICollection<Booking> Bookings { get; set; } = [];
    public ICollection<Enquiry> Enquiries { get; set; } = [];
}

public class Enquiry : BaseEntity
{
    public string EnquiryCode { get; set; } = string.Empty;
    public Guid? CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Country { get; set; }
    public Guid? ExpeditionId { get; set; }
    public Expedition? Expedition { get; set; }
    public Guid? DestinationId { get; set; }
    public Destination? Destination { get; set; }
    public DateTime? ExpectedTravelDateUtc { get; set; }
    public decimal? EstimatedBudget { get; set; }
    public string Currency { get; set; } = "INR";
    public EnquiryStage Stage { get; set; } = EnquiryStage.New;
    public string? Source { get; set; }
    public Guid? AssignedUserId { get; set; }
    public DateTime? NextFollowUpUtc { get; set; }
    public string? LostReason { get; set; }
    public Guid? ConvertedBookingId { get; set; }
    public string? Notes { get; set; }

    public ICollection<EnquiryActivity> Activities { get; set; } = [];
}

public class EnquiryActivity : BaseEntity
{
    public Guid EnquiryId { get; set; }
    public Enquiry Enquiry { get; set; } = null!;
    public Guid? UserId { get; set; }
    public string ActivityType { get; set; } = "Note";
    public string Summary { get; set; } = string.Empty;
    public DateTime OccurredAtUtc { get; set; } = DateTime.UtcNow;
}

public class Booking : BaseEntity
{
    public string BookingReference { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public Guid ExpeditionId { get; set; }
    public Expedition Expedition { get; set; } = null!;
    public Guid DepartureId { get; set; }
    public DepartureSchedule Departure { get; set; } = null!;
    public BookingStatus Status { get; set; } = BookingStatus.Pending;
    public string Currency { get; set; } = "INR";
    public int ParticipantCount { get; set; } = 1;
    public decimal UnitPriceSnapshot { get; set; }
    public decimal SubtotalAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal RefundedAmount { get; set; }
    public Guid? CouponId { get; set; }
    public string? CouponCodeSnapshot { get; set; }
    public string? RoomPreference { get; set; }
    public string? VehiclePreference { get; set; }
    public string? SpecialRequirements { get; set; }
    public string? InternalRemarks { get; set; }
    public Guid? CreatedByUserId { get; set; }
    public Guid ConcurrencyStamp { get; set; } = Guid.NewGuid();

    public ICollection<BookingParticipant> Participants { get; set; } = [];
    public ICollection<BookingStatusHistory> StatusHistories { get; set; } = [];
    public ICollection<SeatReservation> SeatReservations { get; set; } = [];
}

public class BookingParticipant : BaseEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? AgeGroup { get; set; }
    public string? Nationality { get; set; }
    public string? PassportNumberMasked { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string? DietaryMedicalNotes { get; set; }
}

public class SeatReservation : BaseEntity
{
    public Guid DepartureId { get; set; }
    public DepartureSchedule Departure { get; set; } = null!;
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public int SeatsCount { get; set; }
    public SeatReservationStatus Status { get; set; } = SeatReservationStatus.Active;
    public DateTime ExpiresAtUtc { get; set; }
}

public class BookingStatusHistory : BaseEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public BookingStatus FromStatus { get; set; }
    public BookingStatus ToStatus { get; set; }
    public Guid? ChangedByUserId { get; set; }
    public string? Reason { get; set; }
    public DateTime ChangedAtUtc { get; set; } = DateTime.UtcNow;
}

public class CancellationRequest : BaseEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid? RequestedByUserId { get; set; }
    public Guid? ApprovedByUserId { get; set; }
    public decimal CancellationCharge { get; set; }
    public decimal EligibleRefundAmount { get; set; }
    public string Currency { get; set; } = "INR";
    public string Reason { get; set; } = string.Empty;
    public bool IsProcessed { get; set; }
}
