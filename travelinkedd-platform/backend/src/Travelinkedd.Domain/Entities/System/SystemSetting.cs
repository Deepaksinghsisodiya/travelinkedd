using Travelinkedd.Domain.Common;

namespace Travelinkedd.Domain.Entities.System;

public class SystemSetting : BaseEntity
{
    public string Section { get; set; } = "General"; // General, Business, Financial, Communication, Storage, Security
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public bool IsSecret { get; set; }
    public string? Description { get; set; }
}
