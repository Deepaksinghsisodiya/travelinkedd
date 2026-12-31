using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Auth.Services;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Identity;
using Travelinkedd.Domain.Exceptions;
using Travelinkedd.Infrastructure.Security;
using Travelinkedd.Infrastructure.Services;
using Travelinkedd.Persistence;
using Travelinkedd.Persistence.Seed;

namespace Travelinkedd.UnitTests;

public sealed class AuthAndSecurityTests
{
    private sealed class TestCurrentUser : ICurrentUserService
    {
        public Guid? UserId { get; set; }
        public string? Email { get; set; }
        public string? IpAddress => "127.0.0.1";
        public string? UserAgent => "xUnit-TestRunner";
        public string? CorrelationId => "test-corr-id";
        public bool IsAuthenticated => UserId.HasValue;
        public IReadOnlyCollection<string> Permissions => [];
    }

    private sealed class TestClock : IDateTimeProvider
    {
        public DateTime UtcNow { get; set; } = new(2026, 12, 30, 12, 0, 0, DateTimeKind.Utc);
    }

    private static (AppDbContext Db, AuthService Auth, TestCurrentUser CurrentUser, TestClock Clock, Pbkdf2PasswordHasher Hasher) CreateHarness()
    {
        var opts = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase($"tlk-unit-{Guid.NewGuid()}")
            .Options;
        var db = new AppDbContext(opts);
        var hasher = new Pbkdf2PasswordHasher();
        var clock = new TestClock();
        var currentUser = new TestCurrentUser();
        var jwt = new JwtTokenService(Options.Create(new JwtOptions
        {
            Issuer = "Travelinkedd.Test",
            Audience = "Travelinkedd.Admin",
            SecretKey = "TEST_ONLY_SUPER_SECRET_KEY_OVER_32_CHARS",
            AccessTokenMinutes = 15
        }), clock);
        var audit = new AuditLogger(db, currentUser, clock);
        var auth = new AuthService(db, hasher, jwt, currentUser, clock, audit);
        return (db, auth, currentUser, clock, hasher);
    }

    [Fact]
    public void PasswordHasher_HashesAndVerifies_Correctly()
    {
        var hasher = new Pbkdf2PasswordHasher();
        var hash = hasher.HashPassword("StrongP@ssword123");

        Assert.True(hasher.VerifyPassword("StrongP@ssword123", hash));
        Assert.False(hasher.VerifyPassword("WrongPassword", hash));
    }

    [Fact]
    public async Task Login_And_RefreshRotation_And_ReuseDetection_WorkEndToEnd()
    {
        var (db, auth, currentUser, _, hasher) = CreateHarness();
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["SeedAdmin:Email"] = "admin@travelinkedd.com",
                ["SeedAdmin:Password"] = "Init@Pass1234",
                ["SeedAdmin:FullName"] = "ADG Admin"
            })
            .Build();

        await DatabaseSeeder.SeedAsync(db, hasher, config);

        // 1. Login succeeds and sets MustChangePassword = true
        var login = await auth.LoginAsync(new LoginRequest("admin@travelinkedd.com", "Init@Pass1234"));
        Assert.False(string.IsNullOrWhiteSpace(login.AccessToken));
        Assert.True(login.User.MustChangePassword);
        Assert.Contains("Super Admin", login.User.Roles);
        Assert.Contains("bookings.cancel", login.User.Permissions);

        currentUser.UserId = login.User.Id;

        // 2. Refresh token rotates cleanly
        var rotated = await auth.RefreshAsync(login.RefreshToken);
        Assert.NotEqual(login.RefreshToken, rotated.RefreshToken);

        // 3. Reusing old refresh token triggers security family revocation
        await Assert.ThrowsAsync<UnauthorizedDomainException>(() => auth.RefreshAsync(login.RefreshToken));

        // 4. Even the newer rotated token from the compromised family is now revoked
        await Assert.ThrowsAsync<UnauthorizedDomainException>(() => auth.RefreshAsync(rotated.RefreshToken));
    }

    [Fact]
    public async Task Login_LocksAccount_AfterFiveFailedAttempts()
    {
        var (db, auth, _, _, hasher) = CreateHarness();
        db.Users.Add(new User
        {
            FullName = "Test Ops",
            Email = "ops@travelinkedd.com",
            PasswordHash = hasher.HashPassword("ValidPass@123"),
            IsActive = true
        });
        await db.SaveChangesAsync();

        for (var i = 0; i < 5; i++)
        {
            await Assert.ThrowsAsync<UnauthorizedDomainException>(() =>
                auth.LoginAsync(new LoginRequest("ops@travelinkedd.com", "WrongPass@123")));
        }

        // 6th attempt even with valid password is blocked by lockout
        var ex = await Assert.ThrowsAsync<UnauthorizedDomainException>(() =>
            auth.LoginAsync(new LoginRequest("ops@travelinkedd.com", "ValidPass@123")));
        Assert.Contains("locked", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task ChangePassword_And_ResetPassword_ClearMustChangePassword()
    {
        var (db, auth, currentUser, _, hasher) = CreateHarness();
        var user = new User
        {
            FullName = "Booking Manager",
            Email = "booking@travelinkedd.com",
            PasswordHash = hasher.HashPassword("Initial@1234"),
            MustChangePassword = true,
            IsActive = true
        };
        db.Users.Add(user);
        await db.SaveChangesAsync();

        currentUser.UserId = user.Id;
        await auth.ChangePasswordAsync(new ChangePasswordRequest("Initial@1234", "Updated@5678"));

        var updated = await db.Users.FirstAsync(u => u.Id == user.Id);
        Assert.False(updated.MustChangePassword);
        Assert.True(hasher.VerifyPassword("Updated@5678", updated.PasswordHash));

        // Forgot + Reset flow
        var rawReset = await auth.ForgotPasswordAsync(new ForgotPasswordRequest("booking@travelinkedd.com"));
        Assert.False(string.IsNullOrWhiteSpace(rawReset));

        await auth.ResetPasswordAsync(new ResetPasswordRequest(rawReset!, "ResetPass@999"));
        Assert.True(hasher.VerifyPassword("ResetPass@999", (await db.Users.FirstAsync(u => u.Id == user.Id)).PasswordHash));
    }
}
