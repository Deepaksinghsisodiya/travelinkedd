using Travelinkedd.Domain.Common;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Cms;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Domain.Entities.Operations;

public class Employee : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string Department { get; set; } = "Operations";
    public string RoleTitle { get; set; } = "Expedition Leader";
    public bool IsExpeditionLeader { get; set; }
    public bool IsActive { get; set; } = true;
    public Guid? UserId { get; set; }
    public string? ImageUrl { get; set; }
    public string? Notes { get; set; }
}

public class DepartureOperationAssignment : BaseEntity
{
    public Guid DepartureId { get; set; }
    public DepartureSchedule Departure { get; set; } = null!;
    public Guid EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    public string RoleOnExpedition { get; set; } = "Lead Marshal";
    public string? VehicleInfo { get; set; }
    public string? AccommodationInfo { get; set; }
    public string? SupplierInfo { get; set; }
    public string? EmergencyNotes { get; set; }
}

public class OperationalChecklistItem : BaseEntity
{
    public Guid DepartureId { get; set; }
    public DepartureSchedule Departure { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = "Pre-Departure";
    public bool IsCompleted { get; set; }
    public Guid? CompletedByUserId { get; set; }
    public DateTime? CompletedAtUtc { get; set; }
}

public class BookingDocument : BaseEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public Guid? ParticipantId { get; set; }
    public string DocumentType { get; set; } = "Passport"; // Passport, Visa, DrivingLicence, Insurance, Waiver, GovtId
    public Guid MediaFileId { get; set; }
    public MediaFile MediaFile { get; set; } = null!;
    public DateTime? ExpiryDateUtc { get; set; }
    public DocumentVerificationStatus VerificationStatus { get; set; } = DocumentVerificationStatus.Pending;
    public Guid? VerifiedByUserId { get; set; }
    public string? AdminRemarks { get; set; }
}
