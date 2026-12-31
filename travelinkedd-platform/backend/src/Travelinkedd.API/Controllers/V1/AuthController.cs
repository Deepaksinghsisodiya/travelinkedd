using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Travelinkedd.Application.Auth.DTOs;
using Travelinkedd.Application.Auth.Services;
using Travelinkedd.Application.Common.Models;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.API.Controllers.V1;

[ApiController]
[Route("api/v1/auth")]
public sealed class AuthController(
    IAuthService authService,
    IHostEnvironment environment) : ControllerBase
{
    private const string RefreshCookieName = "tlk_refresh_token";
    private const string SessionHintCookieName = "tlk_session_hint";

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<ActionResult<ApiResponse<AuthPublicResponse>>> Login(
        [FromBody] LoginRequest request,
        [FromServices] IValidator<LoginRequest> validator,
        CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(request, cancellationToken);
        var result = await authService.LoginAsync(request, cancellationToken);
        SetAuthCookies(result.RefreshToken, result.RefreshTokenExpiresAtUtc);

        return Ok(ApiResponse<AuthPublicResponse>.Ok(
            new AuthPublicResponse(result.AccessToken, result.AccessTokenExpiresAtUtc, result.User),
            "Login successful.",
            correlationId: HttpContext.Items["CorrelationId"]?.ToString()));
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<AuthPublicResponse>>> Refresh(CancellationToken cancellationToken)
    {
        var rawToken = Request.Cookies[RefreshCookieName] ?? string.Empty;
        try
        {
            var result = await authService.RefreshAsync(rawToken, cancellationToken);
            SetAuthCookies(result.RefreshToken, result.RefreshTokenExpiresAtUtc);

            return Ok(ApiResponse<AuthPublicResponse>.Ok(
                new AuthPublicResponse(result.AccessToken, result.AccessTokenExpiresAtUtc, result.User),
                correlationId: HttpContext.Items["CorrelationId"]?.ToString()));
        }
        catch (UnauthorizedDomainException)
        {
            ClearAuthCookies();
            throw;
        }
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<object>>> Logout(CancellationToken cancellationToken)
    {
        var rawToken = Request.Cookies[RefreshCookieName];
        await authService.LogoutAsync(rawToken, cancellationToken);
        ClearAuthCookies();
        return Ok(ApiResponse<object>.Ok(new { loggedOut = true }, "Logged out."));
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<UserProfileDto>>> Me(CancellationToken cancellationToken)
    {
        var profile = await authService.GetCurrentUserAsync(cancellationToken);
        return Ok(ApiResponse<UserProfileDto>.Ok(profile));
    }

    [HttpPost("change-password")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<object>>> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        [FromServices] IValidator<ChangePasswordRequest> validator,
        CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(request, cancellationToken);
        await authService.ChangePasswordAsync(request, cancellationToken);
        return Ok(ApiResponse<object>.Ok(new { changed = true }, "Password updated."));
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [EnableRateLimiting("login")]
    public async Task<ActionResult<ApiResponse<object>>> ForgotPassword(
        [FromBody] ForgotPasswordRequest request,
        [FromServices] IValidator<ForgotPasswordRequest> validator,
        CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(request, cancellationToken);
        await authService.ForgotPasswordAsync(request, cancellationToken);
        return Ok(ApiResponse<object>.Ok(
            new { requested = true },
            "If an account exists for that email, reset instructions have been queued."));
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<object>>> ResetPassword(
        [FromBody] ResetPasswordRequest request,
        [FromServices] IValidator<ResetPasswordRequest> validator,
        CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(request, cancellationToken);
        await authService.ResetPasswordAsync(request, cancellationToken);
        return Ok(ApiResponse<object>.Ok(new { reset = true }, "Password has been reset."));
    }

    [HttpGet("sessions")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<IReadOnlyCollection<UserSessionDto>>>> Sessions(CancellationToken cancellationToken)
    {
        var sessions = await authService.GetMySessionsAsync(cancellationToken);
        return Ok(ApiResponse<IReadOnlyCollection<UserSessionDto>>.Ok(sessions));
    }

    [HttpDelete("sessions/{sessionId:guid}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<object>>> RevokeSession(Guid sessionId, CancellationToken cancellationToken)
    {
        await authService.RevokeSessionAsync(sessionId, cancellationToken);
        return Ok(ApiResponse<object>.Ok(new { revoked = true }));
    }

    private void SetAuthCookies(string token, DateTime expiresAtUtc)
    {
        var secure = !environment.IsDevelopment();
        Response.Cookies.Append(RefreshCookieName, token, new CookieOptions
        {
            HttpOnly = true,
            Secure = secure,
            SameSite = SameSiteMode.Lax,
            Expires = expiresAtUtc,
            Path = "/api/v1/auth"
        });
        Response.Cookies.Append(SessionHintCookieName, "1", new CookieOptions
        {
            HttpOnly = false,
            Secure = secure,
            SameSite = SameSiteMode.Lax,
            Expires = expiresAtUtc,
            Path = "/"
        });
    }

    private void ClearAuthCookies()
    {
        var secure = !environment.IsDevelopment();
        Response.Cookies.Delete(RefreshCookieName, new CookieOptions
        {
            HttpOnly = true,
            SameSite = SameSiteMode.Lax,
            Secure = secure,
            Path = "/api/v1/auth"
        });
        Response.Cookies.Delete(SessionHintCookieName, new CookieOptions
        {
            HttpOnly = false,
            SameSite = SameSiteMode.Lax,
            Secure = secure,
            Path = "/"
        });
    }
}
