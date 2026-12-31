using System.Text.Json;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.System;

namespace Travelinkedd.Infrastructure.Services;

public sealed class SystemDateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;
}

public sealed class AuditLogger(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock) : IAuditLogger
{
    public async Task LogAsync(
        string action,
        string module,
        string? entityName = null,
        string? entityId = null,
        object? before = null,
        object? after = null,
        Guid? userIdOverride = null,
        CancellationToken cancellationToken = default)
    {
        var log = new AuditLog
        {
            UserId = userIdOverride ?? currentUser.UserId,
            Action = action,
            Module = module,
            EntityName = entityName,
            EntityId = entityId,
            BeforeValuesJson = before is null ? null : JsonSerializer.Serialize(before),
            AfterValuesJson = after is null ? null : JsonSerializer.Serialize(after),
            CorrelationId = currentUser.CorrelationId,
            IpAddress = currentUser.IpAddress,
            CreatedAtUtc = clock.UtcNow
        };

        db.AuditLogs.Add(log);
        await db.SaveChangesAsync(cancellationToken);
    }
}
