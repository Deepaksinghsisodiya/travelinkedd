using Travelinkedd.Domain.Common;

namespace Travelinkedd.Domain.Entities.System;

public class AuditLog : BaseEntity
{
    public Guid? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string Module { get; set; } = string.Empty;
    public string? EntityName { get; set; }
    public string? EntityId { get; set; }
    public string? BeforeValuesJson { get; set; }
    public string? AfterValuesJson { get; set; }
    public string? CorrelationId { get; set; }
    public string? IpAddress { get; set; }
}
