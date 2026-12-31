using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Domain.Rules;

public static class BookingStateMachine
{
    private static readonly Dictionary<BookingStatus, BookingStatus[]> AllowedTransitions = new()
    {
        [BookingStatus.Draft] = [BookingStatus.Pending, BookingStatus.Cancelled],
        [BookingStatus.Pending] = [BookingStatus.AwaitingPayment, BookingStatus.Confirmed, BookingStatus.Cancelled, BookingStatus.Failed],
        [BookingStatus.AwaitingPayment] = [BookingStatus.PartiallyPaid, BookingStatus.Confirmed, BookingStatus.Failed, BookingStatus.Cancelled],
        [BookingStatus.PartiallyPaid] = [BookingStatus.Confirmed, BookingStatus.DocumentsPending, BookingStatus.CancellationRequested, BookingStatus.Cancelled],
        [BookingStatus.Confirmed] = [BookingStatus.DocumentsPending, BookingStatus.ReadyForExpedition, BookingStatus.InProgress, BookingStatus.CancellationRequested, BookingStatus.Cancelled, BookingStatus.NoShow],
        [BookingStatus.DocumentsPending] = [BookingStatus.ReadyForExpedition, BookingStatus.CancellationRequested, BookingStatus.Cancelled],
        [BookingStatus.ReadyForExpedition] = [BookingStatus.InProgress, BookingStatus.CancellationRequested, BookingStatus.Cancelled, BookingStatus.NoShow],
        [BookingStatus.InProgress] = [BookingStatus.Completed, BookingStatus.CancellationRequested],
        [BookingStatus.CancellationRequested] = [BookingStatus.Cancelled, BookingStatus.RefundPending, BookingStatus.Confirmed],
        [BookingStatus.Cancelled] = [BookingStatus.RefundPending, BookingStatus.Refunded],
        [BookingStatus.RefundPending] = [BookingStatus.PartiallyRefunded, BookingStatus.Refunded],
        [BookingStatus.PartiallyRefunded] = [BookingStatus.Refunded, BookingStatus.RefundPending],
        [BookingStatus.Completed] = [],
        [BookingStatus.Refunded] = [],
        [BookingStatus.Failed] = [],
        [BookingStatus.NoShow] = []
    };

    public static bool CanTransition(BookingStatus from, BookingStatus to) =>
        from != to && AllowedTransitions.TryGetValue(from, out var next) && next.Contains(to);

    public static bool ReleasesSeats(BookingStatus to) =>
        to is BookingStatus.Cancelled or BookingStatus.Failed or BookingStatus.Refunded;
}
