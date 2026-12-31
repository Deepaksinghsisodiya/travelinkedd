using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Travelinkedd.Application.Catalog;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Application.Users;
using Travelinkedd.Domain.Entities.Catalog;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;
using Travelinkedd.Infrastructure.Security;
using Travelinkedd.Infrastructure.Services;
using Travelinkedd.Persistence;
using Travelinkedd.Persistence.Seed;

namespace Travelinkedd.UnitTests;

public sealed class CatalogAndUsersUnitTests
{
    private sealed class StubCurrentUser : ICurrentUserService
    {
        public Guid? UserId { get; set; } = Guid.NewGuid();
        public string? Email => "test@travelinkedd.com";
        public string? IpAddress => "127.0.0.1";
        public string? UserAgent => "xUnit";
        public string? CorrelationId => "corr-1";
        public bool IsAuthenticated => true;
        public IReadOnlyCollection<string> Permissions => [];
    }

    private sealed class StubClock : IDateTimeProvider
    {
        public DateTime UtcNow { get; set; } = new(2026, 12, 30, 12, 0, 0, DateTimeKind.Utc);
    }

    private static async Task<(AppDbContext Db, UsersAndRolesService Users, CatalogService Catalog)> CreateSeededAsync()
    {
        var opts = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase($"tlk-p4-{Guid.NewGuid()}")
            .Options;
        var db = new AppDbContext(opts);
        var hasher = new Pbkdf2PasswordHasher();
        var clock = new StubClock();
        var user = new StubCurrentUser();
        var audit = new AuditLogger(db, user, clock);
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["SeedAdmin:Email"] = "founder@travelinkedd.com",
                ["SeedAdmin:Password"] = "Strong@Seed123",
                ["SeedAdmin:FullName"] = "Arpan Dasgupta"
            })
            .Build();

        await DatabaseSeeder.SeedAsync(db, hasher, config);
        return (db, new UsersAndRolesService(db, hasher, clock, audit), new CatalogService(db, user, clock, audit));
    }

    [Fact]
    public async Task CannotDeleteOrDemote_LastActiveSuperAdmin()
    {
        var (db, usersSvc, _) = await CreateSeededAsync();
        var superAdmin = await db.Users.Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstAsync(u => u.Email == "founder@travelinkedd.com");
        var salesRole = await db.Roles.FirstAsync(r => r.Name == "Sales Executive");

        await Assert.ThrowsAsync<DomainException>(() => usersSvc.DeleteUserAsync(superAdmin.Id, CancellationToken.None));
        await Assert.ThrowsAsync<DomainException>(() => usersSvc.UpdateUserAsync(
            superAdmin.Id,
            new UpdateUserRequest(superAdmin.FullName, superAdmin.Phone, false, superAdmin.UserRoles.Select(r => r.RoleId).ToList()),
            CancellationToken.None));
        await Assert.ThrowsAsync<DomainException>(() => usersSvc.UpdateUserAsync(
            superAdmin.Id,
            new UpdateUserRequest(superAdmin.FullName, superAdmin.Phone, true, [salesRole.Id]),
            CancellationToken.None));
    }

    [Fact]
    public async Task DuplicateExpedition_CopiesItineraryDays_AndVersioningIncrementsOnUpdate()
    {
        var (db, _, catalogSvc) = await CreateSeededAsync();
        var sikkim = await db.Expeditions.FirstAsync(e => e.Slug == "sikkim-motorcycle-expedition");

        var copy = await catalogSvc.DuplicateExpeditionAsync(sikkim.Id, CancellationToken.None);
        Assert.Equal(PublicationStatus.Draft, copy.Status);
        Assert.NotEqual(sikkim.Id, copy.Id);

        var copyDays = await catalogSvc.GetItinerariesAsync(copy.Id, CancellationToken.None);
        Assert.Equal(8, copyDays.Count);

        var reversed = copyDays.OrderByDescending(d => d.DayNumber).Select(d => d.Id).ToList();
        await catalogSvc.ReorderItinerariesAsync(copy.Id, new ReorderItinerariesRequest(reversed), CancellationToken.None);
        var reordered = await catalogSvc.GetItinerariesAsync(copy.Id, CancellationToken.None);
        Assert.Equal(reversed.First(), reordered.First().Id);
        Assert.Equal(1, reordered.First().DayNumber);

        var updated = await catalogSvc.UpdateExpeditionAsync(copy.Id, new UpsertExpeditionRequest(
            "Sikkim Helicopter Custom", copy.Slug, copy.CategoryId, copy.DestinationId,
            copy.ShortDescription, copy.DetailedDescription, copy.HeroImageUrl,
            8, 7, 650, DifficultyLevel.Challenging, "Bagdogra", "Gangtok", "Jan", 2, 10,
            null, "INR", true, null, null, null, null, PublicationStatus.Draft), CancellationToken.None);

        Assert.Equal(2, updated.VersionNumber);
        var versions = await catalogSvc.GetExpeditionVersionsAsync(copy.Id, CancellationToken.None);
        Assert.Single(versions);
    }

    [Fact]
    public async Task UpdateDeparture_CannotReduceCapacityBelowAllocatedSeats()
    {
        var (db, _, catalogSvc) = await CreateSeededAsync();
        var kyrgyzDep = await db.DepartureSchedules.FirstAsync(d => d.MaxCapacity == 6);
        kyrgyzDep.ConfirmedSeats = 3;
        kyrgyzDep.ReservedSeats = 2;
        await db.SaveChangesAsync();

        await Assert.ThrowsAsync<DomainException>(() => catalogSvc.UpdateDepartureAsync(
            kyrgyzDep.Id,
            new UpsertDepartureRequest(
                kyrgyzDep.ExpeditionId,
                kyrgyzDep.DepartureName,
                kyrgyzDep.StartDateUtc,
                kyrgyzDep.EndDateUtc,
                kyrgyzDep.BookingDeadlineUtc,
                4,
                2,
                null,
                "USD",
                DepartureStatus.FillingFast,
                null),
            CancellationToken.None));
    }
}
