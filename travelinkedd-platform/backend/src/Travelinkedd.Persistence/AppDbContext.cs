using System.Data;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Common;
using Travelinkedd.Domain.Entities.Bookings;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Entities.Cms;
using Travelinkedd.Domain.Entities.Finance;
using Travelinkedd.Domain.Entities.Identity;
using Travelinkedd.Domain.Entities.Operations;
using Travelinkedd.Domain.Entities.System;

namespace Travelinkedd.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : DbContext(options), IApplicationDbContext
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<UserSession> UserSessions => Set<UserSession>();
    public DbSet<LoginHistory> LoginHistories => Set<LoginHistory>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<Destination> Destinations => Set<Destination>();
    public DbSet<ExpeditionCategory> ExpeditionCategories => Set<ExpeditionCategory>();
    public DbSet<Expedition> Expeditions => Set<Expedition>();
    public DbSet<ExpeditionVersion> ExpeditionVersions => Set<ExpeditionVersion>();
    public DbSet<ItineraryDay> ItineraryDays => Set<ItineraryDay>();
    public DbSet<DepartureSchedule> DepartureSchedules => Set<DepartureSchedule>();
    public DbSet<DepartureCapacityHistory> DepartureCapacityHistories => Set<DepartureCapacityHistory>();

    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Enquiry> Enquiries => Set<Enquiry>();
    public DbSet<EnquiryActivity> EnquiryActivities => Set<EnquiryActivity>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingParticipant> BookingParticipants => Set<BookingParticipant>();
    public DbSet<SeatReservation> SeatReservations => Set<SeatReservation>();
    public DbSet<BookingStatusHistory> BookingStatusHistories => Set<BookingStatusHistory>();
    public DbSet<CancellationRequest> CancellationRequests => Set<CancellationRequest>();

    public DbSet<PricingRule> PricingRules => Set<PricingRule>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<CouponUsage> CouponUsages => Set<CouponUsage>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<PaymentAttempt> PaymentAttempts => Set<PaymentAttempt>();
    public DbSet<WebhookEvent> WebhookEvents => Set<WebhookEvent>();
    public DbSet<RefundRequest> RefundRequests => Set<RefundRequest>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();

    public DbSet<CmsEntry> CmsEntries => Set<CmsEntry>();
    public DbSet<CmsEntryVersion> CmsEntryVersions => Set<CmsEntryVersion>();
    public DbSet<MediaFolder> MediaFolders => Set<MediaFolder>();
    public DbSet<MediaFile> MediaFiles => Set<MediaFile>();
    public DbSet<NotificationTemplate> NotificationTemplates => Set<NotificationTemplate>();
    public DbSet<NotificationRecord> NotificationRecords => Set<NotificationRecord>();

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<DepartureOperationAssignment> DepartureOperationAssignments => Set<DepartureOperationAssignment>();
    public DbSet<OperationalChecklistItem> OperationalChecklistItems => Set<OperationalChecklistItem>();
    public DbSet<BookingDocument> BookingDocuments => Set<BookingDocument>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(BaseEntity).IsAssignableFrom(entityType.ClrType))
            {
                var method = typeof(AppDbContext)
                    .GetMethod(nameof(ApplySoftDeleteFilter), System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Static)!
                    .MakeGenericMethod(entityType.ClrType);
                method.Invoke(null, [modelBuilder]);
            }
        }

        modelBuilder.Entity<UserRole>().HasQueryFilter(ur => !ur.User.IsDeleted && !ur.Role.IsDeleted);
        modelBuilder.Entity<RolePermission>().HasQueryFilter(rp => !rp.Role.IsDeleted && !rp.Permission.IsDeleted);
        modelBuilder.Entity<RefreshToken>().HasQueryFilter(rt => !rt.IsDeleted && !rt.User.IsDeleted);
        modelBuilder.Entity<UserSession>().HasQueryFilter(s => !s.IsDeleted && !s.User.IsDeleted);
        modelBuilder.Entity<PasswordResetToken>().HasQueryFilter(t => !t.IsDeleted && !t.User.IsDeleted);
    }

    private static void ApplySoftDeleteFilter<TEntity>(ModelBuilder builder) where TEntity : BaseEntity
    {
        builder.Entity<TEntity>().HasQueryFilter(e => !e.IsDeleted);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = now;
                entry.Entity.UpdatedAtUtc = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = now;
            }
        }
        return base.SaveChangesAsync(cancellationToken);
    }

    public async Task ExecuteInTransactionAsync(Func<CancellationToken, Task> action, CancellationToken cancellationToken = default)
    {
        if (!Database.IsRelational())
        {
            await action(cancellationToken);
            return;
        }

        await using var tx = await Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken);
        try
        {
            await action(cancellationToken);
            await tx.CommitAsync(cancellationToken);
        }
        catch
        {
            await tx.RollbackAsync(cancellationToken);
            throw;
        }
    }
}
