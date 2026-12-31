using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;
using Travelinkedd.Application.Common.Interfaces;

namespace Travelinkedd.API.Security;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public sealed class RequirePermissionAttribute(string permission) : AuthorizeAttribute($"Permission:{permission}");

public sealed class PermissionRequirement(string permission) : IAuthorizationRequirement
{
    public string Permission { get; } = permission;
}

public sealed class PermissionAuthorizationPolicyProvider(IOptions<AuthorizationOptions> options)
    : DefaultAuthorizationPolicyProvider(options)
{
    private const string Prefix = "Permission:";

    public override async Task<AuthorizationPolicy?> GetPolicyAsync(string policyName)
    {
        if (policyName.StartsWith(Prefix, StringComparison.OrdinalIgnoreCase))
        {
            var permission = policyName[Prefix.Length..];
            return new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .AddRequirements(new PermissionRequirement(permission))
                .Build();
        }
        return await base.GetPolicyAsync(policyName);
    }
}

public sealed class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        PermissionRequirement requirement)
    {
        if (context.User.Claims.Any(c =>
                c.Type == "permission" &&
                string.Equals(c.Value, requirement.Permission, StringComparison.OrdinalIgnoreCase)))
        {
            context.Succeed(requirement);
        }
        return Task.CompletedTask;
    }
}

public sealed class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private HttpContext? HttpContext => httpContextAccessor.HttpContext;

    public Guid? UserId
    {
        get
        {
            var sub = HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(sub, out var id) ? id : null;
        }
    }

    public string? Email => HttpContext?.User.FindFirstValue(ClaimTypes.Email);
    public string? IpAddress => HttpContext?.Connection.RemoteIpAddress?.ToString();
    public string? UserAgent => HttpContext?.Request.Headers.UserAgent.ToString();
    public string? CorrelationId => HttpContext?.Items["CorrelationId"]?.ToString();
    public bool IsAuthenticated => HttpContext?.User.Identity?.IsAuthenticated ?? false;

    public IReadOnlyCollection<string> Permissions =>
        HttpContext?.User.FindAll("permission").Select(c => c.Value).ToList() ?? [];
}
