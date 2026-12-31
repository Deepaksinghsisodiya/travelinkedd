namespace Travelinkedd.Domain.Enums;

public enum PublicationStatus
{
    Draft = 0,
    Published = 1,
    Archived = 2
}

public enum DifficultyLevel
{
    Easy = 0,
    Moderate = 1,
    Challenging = 2,
    Extreme = 3
}

public enum DepartureStatus
{
    Scheduled = 0,
    FillingFast = 1,
    SoldOut = 2,
    InProgress = 3,
    Completed = 4,
    Cancelled = 5
}

public enum SeatReservationStatus
{
    Active = 0,
    Confirmed = 1,
    Expired = 2,
    Released = 3
}

public enum BookingStatus
{
    Draft = 0,
    Pending = 1,
    AwaitingPayment = 2,
    PartiallyPaid = 3,
    Confirmed = 4,
    DocumentsPending = 5,
    ReadyForExpedition = 6,
    InProgress = 7,
    Completed = 8,
    CancellationRequested = 9,
    Cancelled = 10,
    RefundPending = 11,
    PartiallyRefunded = 12,
    Refunded = 13,
    Failed = 14,
    NoShow = 15
}

public enum EnquiryStage
{
    New = 0,
    Contacted = 1,
    Qualified = 2,
    QuotationSent = 3,
    FollowUp = 4,
    Negotiation = 5,
    Converted = 6,
    Lost = 7
}

public enum PaymentStatus
{
    Pending = 0,
    Authorized = 1,
    Succeeded = 2,
    Failed = 3,
    Refunded = 4,
    PartiallyRefunded = 5
}

public enum RefundStatus
{
    Requested = 0,
    Approved = 1,
    Rejected = 2,
    Initiated = 3,
    Reconciled = 4,
    Failed = 5
}

public enum DocumentVerificationStatus
{
    Pending = 0,
    Verified = 1,
    Rejected = 2,
    Expired = 3
}

public enum DiscountType
{
    Percentage = 0,
    FixedAmount = 1
}
