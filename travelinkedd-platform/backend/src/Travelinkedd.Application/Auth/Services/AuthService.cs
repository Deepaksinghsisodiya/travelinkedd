using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Identity;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Auth.Services;

public interface IAuthService
{
    Task<AuthTokenResult> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
    Task<AuthTokenResult> RefreshAsync(string rawRefreshToken, CancellationToken cancellationToken = default);
    Task LogoutAsync(string? rawRefreshToken, CancellationToken cancellationToken = default);
    Task<UserProfileDto> GetCurrentUserAsync(CancellationToken cancellationToken = default);
    Task ChangePasswordAsync(ChangePasswordRequest request, CancellationToken cancellationToken = default);
    Task<string?> ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default);
    Task ResetPasswordAsync(ResetPasswordRequest request, CancellationToken cancellationToken = default);
    Task<IReadOnlyCollection<UserSessionDto>> GetMySessionsAsync(CancellationToken cancellationToken = default);
    Task RevokeSessionAsync(Guid sessionId, CancellationToken cancellationToken = default);
}

public sealed class AuthService(
    IApplicationDbContext db,
    IPasswordHasher passwordHasher,
    IJwtTokenService jwtService,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit) : IAuthService
{
    private const int MaxFailedAttempts = 5;
    private static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(15);
    private static readonly TimeSpan RefreshTokenLifetime = TimeSpan.FromDays(7);
    private static readonly TimeSpan ResetTokenLifetime = TimeSpan.FromMinutes(30);

    public async Task<AuthTokenResult> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var now = clock.UtcNow;

        var user = await db.Users
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken);

        if (user is null)
        {
            await RecordLoginAttemptAsync(null, normalizedEmail, false, "User not found", cancellationToken);
            throw new UnauthorizedDomainException("Invalid email or password.");
        }

        if (!user.IsActive)
        {
            await RecordLoginAttemptAsync(user.Id, normalizedEmail, false, "Account deactivated", cancellationToken);
            throw new UnauthorizedDomainException("Your account is deactivated. Contact an administrator.");
        }

        if (user.LockoutUntilUtc.HasValue && user.LockoutUntilUtc.Value > now)
        {
            await RecordLoginAttemptAsync(user.Id, normalizedEmail, false, "Account locked", cancellationToken);
            throw new UnauthorizedDomainException("Account temporarily locked due to repeated failed attempts.");
        }

        if (!passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
        {
            user.FailedLoginCount++;
            if (user.FailedLoginCount >= MaxFailedAttempts)
            {
                user.LockoutUntilUtc = now.Add(LockoutDuration);
                user.FailedLoginCount = 0;
            }
            user.UpdatedAtUtc = now;
            await RecordLoginAttemptAsync(user.Id, normalizedEmail, false, "Invalid password", cancellationToken);
            await db.SaveChangesAsync(cancellationToken);
            throw new UnauthorizedDomainException("Invalid email or password.");
        }

        user.FailedLoginCount = 0;
        user.LockoutUntilUtc = null;
        user.LastLoginAtUtc = now;
        user.UpdatedAtUtc = now;

        var familyId = Guid.NewGuid();
        var rawRefresh = jwtService.GenerateSecureRandomToken();
        var refreshExpiry = now.Add(RefreshTokenLifetime);

        var refreshEntity = new RefreshToken
        {
            UserId = user.Id,
            FamilyId = familyId,
            TokenHash = jwtService.HashToken(rawRefresh),
            ExpiresAtUtc = refreshExpiry,
            CreatedByIp = currentUser.IpAddress,
            UserAgent = currentUser.UserAgent
        };
        db.RefreshTokens.Add(refreshEntity);

        db.UserSessions.Add(new UserSession
        {
            UserId = user.Id,
            RefreshTokenFamilyId = familyId,
            IpAddress = currentUser.IpAddress,
            UserAgent = currentUser.UserAgent,
            LastActivityAtUtc = now,
            ExpiresAtUtc = refreshExpiry
        });

        await RecordLoginAttemptAsync(user.Id, normalizedEmail, true, null, cancellationToken);
        await db.SaveChangesAsync(cancellationToken);

        await audit.LogAsync("Login", "Auth", nameof(User), user.Id.ToString(), userIdOverride: user.Id, cancellationToken: cancellationToken);

        return BuildAuthResult(user, rawRefresh, refreshExpiry);
    }

    public async Task<AuthTokenResult> RefreshAsync(string rawRefreshToken, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(rawRefreshToken))
        {
            throw new UnauthorizedDomainException("Refresh token missing.");
        }

        var now = clock.UtcNow;
        var hash = jwtService.HashToken(rawRefreshToken);

        var token = await db.RefreshTokens
            .Include(rt => rt.User)
                .ThenInclude(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                        .ThenInclude(r => r.RolePermissions)
                            .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(rt => rt.TokenHash == hash, cancellationToken);

        if (token is null)
        {
            throw new UnauthorizedDomainException("Invalid refresh token.");
        }

        if (token.RevokedAtUtc.HasValue)
        {
            // Token reuse detected — revoke entire family and associated session
            var familyTokens = await db.RefreshTokens
                .Where(rt => rt.FamilyId == token.FamilyId && rt.RevokedAtUtc == null)
                .ToListAsync(cancellationToken);

            foreach (var ft in familyTokens)
            {
                ft.RevokedAtUtc = now;
                ft.RevokedReason = "Token reuse detected";
            }

            var session = await db.UserSessions
                .FirstOrDefaultAsync(s => s.RefreshTokenFamilyId == token.FamilyId, cancellationToken);
            if (session is not null)
            {
                session.IsRevoked = true;
                session.RevokedAtUtc = now;
            }

            await db.SaveChangesAsync(cancellationToken);
            await audit.LogAsync("RefreshTokenReuseDetected", "Auth", nameof(User), token.UserId.ToString(), userIdOverride: token.UserId, cancellationToken: cancellationToken);
            throw new UnauthorizedDomainException("Session invalidated for security reasons.");
        }

        if (token.ExpiresAtUtc <= now || !token.User.IsActive)
        {
            throw new UnauthorizedDomainException("Refresh token expired or user inactive.");
        }

        var newRawRefresh = jwtService.GenerateSecureRandomToken();
        var newExpiry = now.Add(RefreshTokenLifetime);

        var replacement = new RefreshToken
        {
            UserId = token.UserId,
            FamilyId = token.FamilyId,
            TokenHash = jwtService.HashToken(newRawRefresh),
            ExpiresAtUtc = newExpiry,
            CreatedByIp = currentUser.IpAddress,
            UserAgent = currentUser.UserAgent
        };

        db.RefreshTokens.Add(replacement);
        token.RevokedAtUtc = now;
        token.ReplacedByTokenId = replacement.Id;
        token.RevokedReason = "Rotated";

        var activeSession = await db.UserSessions
            .FirstOrDefaultAsync(s => s.RefreshTokenFamilyId == token.FamilyId, cancellationToken);
        if (activeSession is not null)
        {
            activeSession.LastActivityAtUtc = now;
            activeSession.ExpiresAtUtc = newExpiry;
        }

        await db.SaveChangesAsync(cancellationToken);

        return BuildAuthResult(token.User, newRawRefresh, newExpiry);
    }

    public async Task LogoutAsync(string? rawRefreshToken, CancellationToken cancellationToken = default)
    {
        var now = clock.UtcNow;

        if (!string.IsNullOrWhiteSpace(rawRefreshToken))
        {
            var hash = jwtService.HashToken(rawRefreshToken);
            var token = await db.RefreshTokens.FirstOrDefaultAsync(rt => rt.TokenHash == hash, cancellationToken);
            if (token is not null)
            {
                var family = await db.RefreshTokens
                    .Where(rt => rt.FamilyId == token.FamilyId && rt.RevokedAtUtc == null)
                    .ToListAsync(cancellationToken);
                foreach (var rt in family)
                {
                    rt.RevokedAtUtc = now;
                    rt.RevokedReason = "User logout";
                }

                var session = await db.UserSessions
                    .FirstOrDefaultAsync(s => s.RefreshTokenFamilyId == token.FamilyId, cancellationToken);
                if (session is not null)
                {
                    session.IsRevoked = true;
                    session.RevokedAtUtc = now;
                }
            }
        }

        await db.SaveChangesAsync(cancellationToken);
        if (currentUser.UserId.HasValue)
        {
            await audit.LogAsync("Logout", "Auth", nameof(User), currentUser.UserId.ToString(), cancellationToken: cancellationToken);
        }
    }

    public async Task<UserProfileDto> GetCurrentUserAsync(CancellationToken cancellationToken = default)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedDomainException("Not authenticated.");
        var user = await db.Users
            .AsNoTracking()
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new NotFoundException(nameof(User), userId);

        return MapProfile(user);
    }

    public async Task ChangePasswordAsync(ChangePasswordRequest request, CancellationToken cancellationToken = default)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedDomainException("Not authenticated.");
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken)
            ?? throw new NotFoundException(nameof(User), userId);

        if (!passwordHasher.VerifyPassword(request.CurrentPassword, user.PasswordHash))
        {
            throw new DomainException("Current password is incorrect.");
        }

        var now = clock.UtcNow;
        user.PasswordHash = passwordHasher.HashPassword(request.NewPassword);
        user.MustChangePassword = false;
        user.PasswordChangedAtUtc = now;
        user.UpdatedAtUtc = now;

        await db.SaveChangesAsync(cancellationToken);
        await audit.LogAsync("ChangePassword", "Auth", nameof(User), user.Id.ToString(), cancellationToken: cancellationToken);
    }

    public async Task<string?> ForgotPasswordAsync(ForgotPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email && u.IsActive, cancellationToken);
        if (user is null)
        {
            return null;
        }

        var rawToken = jwtService.GenerateSecureRandomToken();
        db.PasswordResetTokens.Add(new PasswordResetToken
        {
            UserId = user.Id,
            TokenHash = jwtService.HashToken(rawToken),
            ExpiresAtUtc = clock.UtcNow.Add(ResetTokenLifetime)
        });

        await db.SaveChangesAsync(cancellationToken);
        await audit.LogAsync("ForgotPasswordRequested", "Auth", nameof(User), user.Id.ToString(), userIdOverride: user.Id, cancellationToken: cancellationToken);
        return rawToken; // Returned to Hangfire/Email service in production; never logged.
    }

    public async Task ResetPasswordAsync(ResetPasswordRequest request, CancellationToken cancellationToken = default)
    {
        var now = clock.UtcNow;
        var hash = jwtService.HashToken(request.Token);

        var resetToken = await db.PasswordResetTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.TokenHash == hash, cancellationToken);

        if (resetToken is null || resetToken.UsedAtUtc.HasValue || resetToken.ExpiresAtUtc <= now)
        {
            throw new DomainException("Password reset token is invalid or expired.");
        }

        resetToken.UsedAtUtc = now;
        resetToken.User.PasswordHash = passwordHasher.HashPassword(request.NewPassword);
        resetToken.User.MustChangePassword = false;
        resetToken.User.PasswordChangedAtUtc = now;
        resetToken.User.UpdatedAtUtc = now;

        // Revoke active refresh tokens on password reset
        var activeTokens = await db.RefreshTokens
            .Where(rt => rt.UserId == resetToken.UserId && rt.RevokedAtUtc == null)
            .ToListAsync(cancellationToken);
        foreach (var rt in activeTokens)
        {
            rt.RevokedAtUtc = now;
            rt.RevokedReason = "Password reset";
        }

        await db.SaveChangesAsync(cancellationToken);
        await audit.LogAsync("PasswordResetCompleted", "Auth", nameof(User), resetToken.UserId.ToString(), userIdOverride: resetToken.UserId, cancellationToken: cancellationToken);
    }

    public async Task<IReadOnlyCollection<UserSessionDto>> GetMySessionsAsync(CancellationToken cancellationToken = default)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedDomainException("Not authenticated.");
        return await db.UserSessions
            .AsNoTracking()
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.LastActivityAtUtc)
            .Select(s => new UserSessionDto(s.Id, s.IpAddress, s.UserAgent, s.LastActivityAtUtc, s.ExpiresAtUtc, s.IsRevoked))
            .ToListAsync(cancellationToken);
    }

    public async Task RevokeSessionAsync(Guid sessionId, CancellationToken cancellationToken = default)
    {
        var userId = currentUser.UserId ?? throw new UnauthorizedDomainException("Not authenticated.");
        var session = await db.UserSessions
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId, cancellationToken)
            ?? throw new NotFoundException(nameof(UserSession), sessionId);

        var now = clock.UtcNow;
        session.IsRevoked = true;
        session.RevokedAtUtc = now;

        var tokens = await db.RefreshTokens
            .Where(rt => rt.FamilyId == session.RefreshTokenFamilyId && rt.RevokedAtUtc == null)
            .ToListAsync(cancellationToken);
        foreach (var rt in tokens)
        {
            rt.RevokedAtUtc = now;
            rt.RevokedReason = "Session revoked by user";
        }

        await db.SaveChangesAsync(cancellationToken);
        await audit.LogAsync("SessionRevoked", "Auth", nameof(UserSession), session.Id.ToString(), cancellationToken: cancellationToken);
    }

    private async Task RecordLoginAttemptAsync(Guid? userId, string email, bool succeeded, string? reason, CancellationToken cancellationToken)
    {
        db.LoginHistories.Add(new LoginHistory
        {
            UserId = userId,
            EmailAttempted = email,
            Succeeded = succeeded,
            FailureReason = reason,
            IpAddress = currentUser.IpAddress,
            UserAgent = currentUser.UserAgent,
            AttemptedAtUtc = clock.UtcNow
        });
        await Task.CompletedTask;
    }

    private AuthTokenResult BuildAuthResult(User user, string refreshToken, DateTime refreshExpiry)
    {
        var profile = MapProfile(user);
        var (accessToken, accessExpiry) = jwtService.GenerateAccessToken(user, profile.Roles, profile.Permissions);
        return new AuthTokenResult(accessToken, accessExpiry, refreshToken, refreshExpiry, profile);
    }

    private static UserProfileDto MapProfile(User user)
    {
        var roles = user.UserRoles
            .Select(ur => ur.Role.Name)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var permissions = user.UserRoles
            .SelectMany(ur => ur.Role.RolePermissions)
            .Select(rp => rp.Permission.Code)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        return new UserProfileDto(user.Id, user.FullName, user.Email, user.Phone, user.MustChangePassword, roles, permissions);
    }
}
