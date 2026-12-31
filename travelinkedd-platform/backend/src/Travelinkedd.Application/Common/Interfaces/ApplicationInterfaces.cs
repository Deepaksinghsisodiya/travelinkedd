using Microsoft.EntityFrameworkCore;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Cms;
using Travelinkedd.Domain.Entities.Finance;
using Travelinkedd.Domain.Entities.Identity;
using Travelinkedd.Domain.Entities.Operations;
using Travelinkedd.Domain.Entities.System;

namespace Travelinkedd.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<Role> Roles { get; }
    DbSet<Permission> Permissions { get; }
    DbSet<UserRole> UserRoles { get; }
    DbSet<RolePermission> RolePermissions { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<UserSession> UserSessions { get; }
    DbSet<LoginHistory> LoginHistories { get; }
    DbSet<PasswordResetToken> PasswordResetTokens { get; }
    DbSet<AuditLog> AuditLogs { get; }

    DbSet<Destination> Destinations { get; }
    DbSet<ExpeditionCategory> ExpeditionCategories { get; }
    DbSet<Expedition> Expeditions { get; }
    DbSet<ExpeditionVersion> ExpeditionVersions { get; }
    DbSet<ItineraryDay> ItineraryDays { get; }
    DbSet<DepartureSchedule> DepartureSchedules { get; }
    DbSet<DepartureCapacityHistory> DepartureCapacityHistories { get; }

    DbSet<Customer> Customers { get; }
    DbSet<Enquiry> Enquiries { get; }
    DbSet<EnquiryActivity> EnquiryActivities { get; }
    DbSet<Booking> Bookings { get; }
    DbSet<BookingParticipant> BookingParticipants { get; }
    DbSet<SeatReservation> SeatReservations { get; }
    DbSet<BookingStatusHistory> BookingStatusHistories { get; }
    DbSet<CancellationRequest> CancellationRequests { get; }

    DbSet<PricingRule> PricingRules { get; }
    DbSet<Coupon> Coupons { get; }
    DbSet<CouponUsage> CouponUsages { get; }
    DbSet<Payment> Payments { get; }
    DbSet<PaymentAttempt> PaymentAttempts { get; }
    DbSet<WebhookEvent> WebhookEvents { get; }
    DbSet<RefundRequest> RefundRequests { get; }
    DbSet<Invoice> Invoices { get; }
    DbSet<InvoiceItem> InvoiceItems { get; }

    DbSet<CmsEntry> CmsEntries { get; }
    DbSet<CmsEntryVersion> CmsEntryVersions { get; }
    DbSet<MediaFolder> MediaFolders { get; }
    DbSet<MediaFile> MediaFiles { get; }
    DbSet<NotificationTemplate> NotificationTemplates { get; }
    DbSet<NotificationRecord> NotificationRecords { get; }

    DbSet<Employee> Employees { get; }
    DbSet<DepartureOperationAssignment> DepartureOperationAssignments { get; }
    DbSet<OperationalChecklistItem> OperationalChecklistItems { get; }
    DbSet<BookingDocument> BookingDocuments { get; }
    DbSet<SystemSetting> SystemSettings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    Task ExecuteInTransactionAsync(Func<CancellationToken, Task> action, CancellationToken cancellationToken = default);
}

public interface ICurrentUserService
{
    Guid? UserId { get; }
    string? Email { get; }
    string? IpAddress { get; }
    string? UserAgent { get; }
    string? CorrelationId { get; }
    bool IsAuthenticated { get; }
    IReadOnlyCollection<string> Permissions { get; }
}

public interface IDateTimeProvider
{
    DateTime UtcNow { get; }
}

public interface IPasswordHasher
{
    string HashPassword(string password);
    bool VerifyPassword(string password, string storedHash);
}

public interface IJwtTokenService
{
    (string AccessToken, DateTime ExpiresAtUtc) GenerateAccessToken(
        User user,
        IEnumerable<string> roles,
        IEnumerable<string> permissions);

    string GenerateSecureRandomToken();
    string HashToken(string rawToken);
}

public interface IAuditLogger
{
    Task LogAsync(
        string action,
        string module,
        string? entityName = null,
        string? entityId = null,
        object? before = null,
        object? after = null,
        Guid? userIdOverride = null,
        CancellationToken cancellationToken = default);
}

public sealed record GatewayOrderResult(string GatewayOrderId, string? CheckoutUrl);
public sealed record GatewayRefundResult(string GatewayRefundId, bool ImmediateConfirmed);

public interface IPaymentProvider
{
    string ProviderName { get; }
    Task<GatewayOrderResult> InitiatePaymentAsync(Guid bookingId, decimal amount, string currency, string idempotencyKey, CancellationToken ct);
    bool VerifyWebhookSignature(string rawPayload, string signatureHeader);
    Task<GatewayRefundResult> InitiateRefundAsync(string gatewayPaymentId, decimal amount, string currency, string idempotencyKey, CancellationToken ct);
}

public interface ISeatReservationCleanupService
{
    Task<int> ExpireOverdueReservationsAsync(CancellationToken ct = default);
}

public interface IObjectStorageService
{
    Task SaveObjectAsync(string storageKey, Stream content, CancellationToken ct);
    Task<Stream?> OpenObjectAsync(string storageKey, CancellationToken ct);
    Task DeleteObjectAsync(string storageKey, CancellationToken ct);
    (string Url, DateTime ExpiresAtUtc) GenerateSignedUrl(Guid fileId, TimeSpan ttl);
    bool ValidateSignedToken(Guid fileId, long expiresUnix, string sig);
}
