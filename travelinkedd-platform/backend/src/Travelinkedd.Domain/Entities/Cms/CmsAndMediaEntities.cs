using Travelinkedd.Domain.Common;
using Travelinkedd.Domain.Enums;

namespace Travelinkedd.Domain.Entities.Cms;

public class CmsEntry : BaseEntity
{
    public string ContentType { get; set; } = "Page"; // Page, Blog, Testimonial, Faq, Navigation, Redirect, HomepageSection
    public string Slug { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public string? Summary { get; set; }
    public string? BodyHtml { get; set; }
    public string? MetadataJson { get; set; }
    public string? SeoTitle { get; set; }
    public string? SeoDescription { get; set; }
    public string? CanonicalUrl { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
    public DateTime? ScheduledPublishAtUtc { get; set; }
    public DateTime? PublishedAtUtc { get; set; }
    public int DisplayOrder { get; set; }
    public int VersionNumber { get; set; } = 1;

    public ICollection<CmsEntryVersion> Versions { get; set; } = [];
}

public class CmsEntryVersion : BaseEntity
{
    public Guid CmsEntryId { get; set; }
    public CmsEntry CmsEntry { get; set; } = null!;
    public int VersionNumber { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? BodyHtml { get; set; }
    public string? MetadataJson { get; set; }
    public Guid? CreatedByUserId { get; set; }
}

public class MediaFolder : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public Guid? ParentFolderId { get; set; }
}

public class MediaFile : BaseEntity
{
    public Guid? FolderId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string StorageKey { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string Sha256Hash { get; set; } = string.Empty;
    public string? Category { get; set; }
    public string? AltText { get; set; }
    public string? Caption { get; set; }
    public bool IsPrivate { get; set; }
    public Guid? UploadedByUserId { get; set; }
}

public class NotificationTemplate : BaseEntity
{
    public string TemplateKey { get; set; } = string.Empty;
    public string Channel { get; set; } = "Email"; // Email, WhatsApp, SMS, InApp
    public string Subject { get; set; } = string.Empty;
    public string BodyTemplate { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class NotificationRecord : BaseEntity
{
    public string TemplateKey { get; set; } = string.Empty;
    public string Channel { get; set; } = "Email";
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string RenderedBody { get; set; } = string.Empty;
    public string IdempotencyKey { get; set; } = string.Empty;
    public string Status { get; set; } = "Queued"; // Queued, Sent, Failed
    public int RetryCount { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime? SentAtUtc { get; set; }
}
