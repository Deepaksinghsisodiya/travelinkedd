using FluentValidation;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Application.Bookings;

public sealed record CustomerDto(
    Guid Id,
    string FullName,
    string Email,
    string? Phone,
    string? Country,
    string? Address,
    string PreferredLanguage,
    string PreferredCurrency,
    string? Source,
    string? Notes,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    DateTime? ConsentRecordedAtUtc,
    int BookingsCount);

public sealed record UpsertCustomerRequest(
    string FullName,
    string Email,
    string? Phone,
    string? Country,
    string? Address,
    string PreferredLanguage,
    string PreferredCurrency,
    string? Source,
    string? Notes,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    bool RecordConsent);

public sealed record EnquiryActivityDto(
    Guid Id,
    Guid EnquiryId,
    Guid? UserId,
    string ActivityType,
    string Summary,
    DateTime OccurredAtUtc);

public sealed record EnquiryDto(
    Guid Id,
    string EnquiryCode,
    Guid? CustomerId,
    string FullName,
    string Email,
    string? Phone,
    string? Country,
    Guid? ExpeditionId,
    string? ExpeditionName,
    Guid? DestinationId,
    DateTime? ExpectedTravelDateUtc,
    decimal? EstimatedBudget,
    string Currency,
    EnquiryStage Stage,
    string? Source,
    Guid? AssignedUserId,
    DateTime? NextFollowUpUtc,
    string? LostReason,
    Guid? ConvertedBookingId,
    string? Notes,
    DateTime CreatedAtUtc);

public sealed record UpsertEnquiryRequest(
    string FullName,
    string Email,
    string? Phone,
    string? Country,
    Guid? ExpeditionId,
    Guid? DestinationId,
    DateTime? ExpectedTravelDateUtc,
    decimal? EstimatedBudget,
    string Currency,
    EnquiryStage Stage,
    string? Source,
    Guid? AssignedUserId,
    DateTime? NextFollowUpUtc,
    string? LostReason,
    string? Notes);

public sealed record AddEnquiryActivityRequest(string ActivityType, string Summary);
public sealed record SetEnquiryStageRequest(EnquiryStage Stage, string? LostReason);

public sealed record ConvertEnquiryToBookingRequest(
    Guid DepartureId,
    int ParticipantCount,
    string? RoomPreference,
    string? VehiclePreference,
    string? SpecialRequirements,
    string? CouponCode,
    decimal? CustomUnitPrice);

public sealed record BookingParticipantDto(
    Guid Id,
    string FullName,
    string? Email,
    string? Phone,
    string? AgeGroup,
    string? Nationality,
    string? PassportNumberMasked,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    string? DietaryMedicalNotes);

public sealed record UpsertParticipantRequest(
    string FullName,
    string? Email,
    string? Phone,
    string? AgeGroup,
    string? Nationality,
    string? PassportNumberMasked,
    string? EmergencyContactName,
    string? EmergencyContactPhone,
    string? DietaryMedicalNotes);

public sealed record BookingStatusHistoryDto(
    Guid Id,
    BookingStatus FromStatus,
    BookingStatus ToStatus,
    Guid? ChangedByUserId,
    string? Reason,
    DateTime ChangedAtUtc);

public sealed record BookingDto(
    Guid Id,
    string BookingReference,
    Guid CustomerId,
    string CustomerName,
    string CustomerEmail,
    Guid ExpeditionId,
    string ExpeditionName,
    Guid DepartureId,
    string DepartureName,
    BookingStatus Status,
    string Currency,
    int ParticipantCount,
    decimal UnitPriceSnapshot,
    decimal SubtotalAmount,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal TotalAmount,
    decimal PaidAmount,
    decimal RefundedAmount,
    decimal BalanceDue,
    string? CouponCodeSnapshot,
    string? RoomPreference,
    string? VehiclePreference,
    string? SpecialRequirements,
    string? InternalRemarks,
    DateTime CreatedAtUtc,
    IReadOnlyCollection<BookingParticipantDto> Participants);

public sealed record CreateBookingRequest(
    Guid? CustomerId,
    string FullName,
    string Email,
    string? Phone,
    string? Country,
    Guid DepartureId,
    int ParticipantCount,
    string? RoomPreference,
    string? VehiclePreference,
    string? SpecialRequirements,
    string? InternalRemarks,
    string? CouponCode,
    decimal? CustomUnitPrice,
    IReadOnlyCollection<UpsertParticipantRequest>? Participants);

public sealed record TransitionBookingStatusRequest(BookingStatus TargetStatus, string? Reason);

public sealed class UpsertCustomerValidator : AbstractValidator<UpsertCustomerRequest>
{
    public UpsertCustomerValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.PreferredCurrency).NotEmpty().Length(3);
    }
}

public sealed class UpsertEnquiryValidator : AbstractValidator<UpsertEnquiryRequest>
{
    public UpsertEnquiryValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Currency).NotEmpty().Length(3);
    }
}

public sealed class CreateBookingValidator : AbstractValidator<CreateBookingRequest>
{
    public CreateBookingValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(160);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.DepartureId).NotEmpty();
        RuleFor(x => x.ParticipantCount).GreaterThan(0).LessThanOrEqualTo(50);
    }
}
