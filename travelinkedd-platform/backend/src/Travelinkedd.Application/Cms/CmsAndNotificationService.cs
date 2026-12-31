using System.Security.Cryptography;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using Travelinkedd.Application.Common.Interfaces;
using Travelinkedd.Domain.Entities.Cms;
using Travelinkedd.Domain.Enums;
using Travelinkedd.Domain.Exceptions;

namespace Travelinkedd.Application.Cms;

public sealed record CmsEntryDto(
    Guid Id,
    string ContentType,
    string Slug,
    string Title,
    string? Subtitle,
    string? Summary,
    string? BodyHtml,
    string? MetadataJson,
    string? SeoTitle,
    string? SeoDescription,
    string? CanonicalUrl,
    PublicationStatus Status,
    DateTime? ScheduledPublishAtUtc,
    DateTime? PublishedAtUtc,
    int DisplayOrder,
    int VersionNumber);

public sealed record UpsertCmsEntryRequest(
    string ContentType,
    string Slug,
    string Title,
    string? Subtitle,
    string? Summary,
    string? BodyHtml,
    string? MetadataJson,
    string? SeoTitle,
    string? SeoDescription,
    string? CanonicalUrl,
    PublicationStatus Status,
    DateTime? ScheduledPublishAtUtc,
    int DisplayOrder);

public sealed record CmsVersionDto(Guid Id, int VersionNumber, string Title, string? BodyHtml, DateTime CreatedAtUtc);

public sealed record MediaFileDto(
    Guid Id,
    Guid? FolderId,
    string FileName,
    string ContentType,
    long SizeBytes,
    string Sha256Hash,
    string? Category,
    string? AltText,
    string? Caption,
    bool IsPrivate,
    DateTime CreatedAtUtc,
    string? PublicUrl = null);

public sealed record NotificationTemplateDto(Guid Id, string TemplateKey, string Channel, string Subject, string BodyTemplate, bool IsActive);
public sealed record UpsertNotificationTemplateRequest(string Subject, string BodyTemplate, bool IsActive);
public sealed record TestNotificationRequest(string Recipient);
public sealed record NotificationRecordDto(Guid Id, string TemplateKey, string Channel, string Recipient, string Subject, string Status, int RetryCount, DateTime? SentAtUtc, DateTime CreatedAtUtc);

public sealed class UpsertCmsEntryValidator : AbstractValidator<UpsertCmsEntryRequest>
{
    public UpsertCmsEntryValidator()
    {
        RuleFor(x => x.ContentType).NotEmpty().MaximumLength(60);
        RuleFor(x => x.Slug).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Title).NotEmpty().MaximumLength(240);
    }
}

public interface ICmsAndNotificationService
{
    Task<IReadOnlyCollection<CmsEntryDto>> GetCmsEntriesAsync(string? contentType, CancellationToken ct);
    Task<CmsEntryDto> CreateCmsEntryAsync(UpsertCmsEntryRequest req, CancellationToken ct);
    Task<CmsEntryDto> UpdateCmsEntryAsync(Guid id, UpsertCmsEntryRequest req, CancellationToken ct);
    Task<CmsEntryDto> PublishCmsEntryAsync(Guid id, CancellationToken ct);
    Task<IReadOnlyCollection<CmsVersionDto>> GetCmsVersionsAsync(Guid id, CancellationToken ct);
    Task<CmsEntryDto> RestoreCmsVersionAsync(Guid id, Guid versionId, CancellationToken ct);
    Task DeleteCmsEntryAsync(Guid id, CancellationToken ct);

    Task<IReadOnlyCollection<MediaFileDto>> GetMediaFilesAsync(string? category, bool includePrivate, CancellationToken ct);
    Task<(MediaFileDto File, bool IsDuplicate)> UploadMediaAsync(string fileName, string contentType, Stream content, string? category, string? altText, bool isPrivate, CancellationToken ct);
    Task<(string SignedUrl, DateTime ExpiresAtUtc)> GetSignedUrlAsync(Guid id, CancellationToken ct);
    Task DeleteMediaAsync(Guid id, CancellationToken ct);

    Task<IReadOnlyCollection<NotificationTemplateDto>> GetTemplatesAsync(CancellationToken ct);
    Task<NotificationTemplateDto> UpdateTemplateAsync(Guid id, UpsertNotificationTemplateRequest req, CancellationToken ct);
    Task<NotificationRecordDto> SendTestNotificationAsync(Guid id, TestNotificationRequest req, CancellationToken ct);
    Task<IReadOnlyCollection<NotificationRecordDto>> GetNotificationHistoryAsync(CancellationToken ct);
}

public sealed class CmsAndNotificationService(
    IApplicationDbContext db,
    ICurrentUserService currentUser,
    IDateTimeProvider clock,
    IAuditLogger audit,
    IObjectStorageService storage) : ICmsAndNotificationService
{
    private static readonly string[] AllowedContentTypes =
        ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "application/pdf", "text/plain"];

    public async Task<IReadOnlyCollection<CmsEntryDto>> GetCmsEntriesAsync(string? contentType, CancellationToken ct)
    {
        var query = db.CmsEntries.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(contentType))
            query = query.Where(c => c.ContentType == contentType);
        var entries = await query.OrderBy(c => c.ContentType).ThenBy(c => c.DisplayOrder).ThenBy(c => c.Title)
            .ToListAsync(ct);
        return entries.Select(MapCms).ToList();
    }

    public async Task<CmsEntryDto> CreateCmsEntryAsync(UpsertCmsEntryRequest req, CancellationToken ct)
    {
        var slug = req.Slug.Trim().ToLowerInvariant();
        if (await db.CmsEntries.AnyAsync(c => c.ContentType == req.ContentType && c.Slug == slug, ct))
            throw new ConflictException($"CMS entry '{req.ContentType}:{slug}' already exists.");

        var entry = new CmsEntry
        {
            ContentType = req.ContentType.Trim(),
            Slug = slug,
            Title = req.Title.Trim(),
            Subtitle = req.Subtitle?.Trim(),
            Summary = req.Summary?.Trim(),
            BodyHtml = req.BodyHtml,
            MetadataJson = req.MetadataJson,
            SeoTitle = req.SeoTitle?.Trim(),
            SeoDescription = req.SeoDescription?.Trim(),
            CanonicalUrl = req.CanonicalUrl?.Trim(),
            Status = req.Status,
            ScheduledPublishAtUtc = req.ScheduledPublishAtUtc,
            PublishedAtUtc = req.Status == PublicationStatus.Published ? clock.UtcNow : null,
            DisplayOrder = req.DisplayOrder,
            VersionNumber = 1
        };
        db.CmsEntries.Add(entry);
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CmsCreated", "CMS", nameof(CmsEntry), entry.Id.ToString(), cancellationToken: ct);
        return MapCms(entry);
    }

    public async Task<CmsEntryDto> UpdateCmsEntryAsync(Guid id, UpsertCmsEntryRequest req, CancellationToken ct)
    {
        var entry = await db.CmsEntries.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(CmsEntry), id);

        db.CmsEntryVersions.Add(new CmsEntryVersion
        {
            CmsEntryId = entry.Id,
            VersionNumber = entry.VersionNumber,
            Title = entry.Title,
            BodyHtml = entry.BodyHtml,
            MetadataJson = entry.MetadataJson,
            CreatedByUserId = currentUser.UserId
        });

        entry.Title = req.Title.Trim();
        entry.Subtitle = req.Subtitle?.Trim();
        entry.Summary = req.Summary?.Trim();
        entry.BodyHtml = req.BodyHtml;
        entry.MetadataJson = req.MetadataJson;
        entry.SeoTitle = req.SeoTitle?.Trim();
        entry.SeoDescription = req.SeoDescription?.Trim();
        entry.CanonicalUrl = req.CanonicalUrl?.Trim();
        entry.Status = req.Status;
        entry.ScheduledPublishAtUtc = req.ScheduledPublishAtUtc;
        if (req.Status == PublicationStatus.Published && entry.PublishedAtUtc is null) entry.PublishedAtUtc = clock.UtcNow;
        entry.DisplayOrder = req.DisplayOrder;
        entry.VersionNumber++;

        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CmsUpdated", "CMS", nameof(CmsEntry), entry.Id.ToString(), cancellationToken: ct);
        return MapCms(entry);
    }

    public async Task<CmsEntryDto> PublishCmsEntryAsync(Guid id, CancellationToken ct)
    {
        var entry = await db.CmsEntries.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(CmsEntry), id);
        entry.Status = PublicationStatus.Published;
        entry.PublishedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
        await audit.LogAsync("CmsPublished", "CMS", nameof(CmsEntry), entry.Id.ToString(), cancellationToken: ct);
        return MapCms(entry);
    }

    public async Task<IReadOnlyCollection<CmsVersionDto>> GetCmsVersionsAsync(Guid id, CancellationToken ct)
    {
        return await db.CmsEntryVersions.AsNoTracking()
            .Where(v => v.CmsEntryId == id)
            .OrderByDescending(v => v.VersionNumber)
            .Select(v => new CmsVersionDto(v.Id, v.VersionNumber, v.Title, v.BodyHtml, v.CreatedAtUtc))
            .ToListAsync(ct);
    }

    public async Task<CmsEntryDto> RestoreCmsVersionAsync(Guid id, Guid versionId, CancellationToken ct)
    {
        var entry = await db.CmsEntries.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(CmsEntry), id);
        var ver = await db.CmsEntryVersions.FirstOrDefaultAsync(v => v.Id == versionId && v.CmsEntryId == id, ct)
            ?? throw new NotFoundException(nameof(CmsEntryVersion), versionId);

        db.CmsEntryVersions.Add(new CmsEntryVersion
        {
            CmsEntryId = entry.Id,
            VersionNumber = entry.VersionNumber,
            Title = entry.Title,
            BodyHtml = entry.BodyHtml,
            MetadataJson = entry.MetadataJson,
            CreatedByUserId = currentUser.UserId
        });

        entry.Title = ver.Title;
        entry.BodyHtml = ver.BodyHtml;
        entry.MetadataJson = ver.MetadataJson;
        entry.VersionNumber++;
        await db.SaveChangesAsync(ct);
        return MapCms(entry);
    }

    public async Task DeleteCmsEntryAsync(Guid id, CancellationToken ct)
    {
        var entry = await db.CmsEntries.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException(nameof(CmsEntry), id);
        entry.IsDeleted = true;
        entry.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyCollection<MediaFileDto>> GetMediaFilesAsync(string? category, bool includePrivate, CancellationToken ct)
    {
        var query = db.MediaFiles.AsNoTracking().AsQueryable();
        if (!includePrivate) query = query.Where(m => !m.IsPrivate);
        if (!string.IsNullOrWhiteSpace(category)) query = query.Where(m => m.Category == category);
        var files = await query.OrderByDescending(m => m.CreatedAtUtc).ToListAsync(ct);
        return files.Select(MapMedia).ToList();
    }

    public async Task<(MediaFileDto File, bool IsDuplicate)> UploadMediaAsync(
        string fileName, string contentType, Stream content, string? category, string? altText, bool isPrivate, CancellationToken ct)
    {
        if (!AllowedContentTypes.Contains(contentType.ToLowerInvariant()))
            throw new DomainException($"Unsupported file type '{contentType}'.");

        using var ms = new MemoryStream();
        await content.CopyToAsync(ms, ct);
        if (ms.Length == 0 || ms.Length > 15 * 1024 * 1024)
            throw new DomainException("File size must be between 1 byte and 15 MB.");

        ms.Position = 0;
        var hash = Convert.ToHexString(await SHA256.HashDataAsync(ms, ct)).ToLowerInvariant();
        var existing = await db.MediaFiles.FirstOrDefaultAsync(m => m.Sha256Hash == hash && m.IsPrivate == isPrivate, ct);
        if (existing is not null)
            return (MapMedia(existing), true);

        var safeName = Path.GetFileName(fileName);
        var key = $"{(isPrivate ? "private" : "public")}/{clock.UtcNow:yyyy/MM}/{Guid.NewGuid():N}-{safeName}";
        ms.Position = 0;
        await storage.SaveObjectAsync(key, ms, ct);

        var file = new MediaFile
        {
            FileName = safeName,
            StorageKey = key,
            ContentType = contentType,
            SizeBytes = ms.Length,
            Sha256Hash = hash,
            Category = category?.Trim(),
            AltText = altText?.Trim(),
            IsPrivate = isPrivate,
            UploadedByUserId = currentUser.UserId
        };
        db.MediaFiles.Add(file);
        await db.SaveChangesAsync(ct);
        return (MapMedia(file), false);
    }

    public async Task<(string SignedUrl, DateTime ExpiresAtUtc)> GetSignedUrlAsync(Guid id, CancellationToken ct)
    {
        if (!await db.MediaFiles.AnyAsync(m => m.Id == id, ct))
            throw new NotFoundException(nameof(MediaFile), id);

        var (url, exp) = storage.GenerateSignedUrl(id, TimeSpan.FromMinutes(15));
        await audit.LogAsync("MediaSignedUrlIssued", "Media", nameof(MediaFile), id.ToString(), cancellationToken: ct);
        return (url, exp);
    }

    public async Task DeleteMediaAsync(Guid id, CancellationToken ct)
    {
        var file = await db.MediaFiles.FirstOrDefaultAsync(m => m.Id == id, ct)
            ?? throw new NotFoundException(nameof(MediaFile), id);
        await storage.DeleteObjectAsync(file.StorageKey, ct);
        file.IsDeleted = true;
        file.DeletedAtUtc = clock.UtcNow;
        await db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyCollection<NotificationTemplateDto>> GetTemplatesAsync(CancellationToken ct)
    {
        return await db.NotificationTemplates.AsNoTracking().OrderBy(t => t.TemplateKey)
            .Select(t => new NotificationTemplateDto(t.Id, t.TemplateKey, t.Channel, t.Subject, t.BodyTemplate, t.IsActive))
            .ToListAsync(ct);
    }

    public async Task<NotificationTemplateDto> UpdateTemplateAsync(Guid id, UpsertNotificationTemplateRequest req, CancellationToken ct)
    {
        var tpl = await db.NotificationTemplates.FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new NotFoundException(nameof(NotificationTemplate), id);
        tpl.Subject = req.Subject.Trim();
        tpl.BodyTemplate = req.BodyTemplate;
        tpl.IsActive = req.IsActive;
        await db.SaveChangesAsync(ct);
        return new NotificationTemplateDto(tpl.Id, tpl.TemplateKey, tpl.Channel, tpl.Subject, tpl.BodyTemplate, tpl.IsActive);
    }

    public async Task<NotificationRecordDto> SendTestNotificationAsync(Guid id, TestNotificationRequest req, CancellationToken ct)
    {
        var tpl = await db.NotificationTemplates.FirstOrDefaultAsync(t => t.Id == id, ct)
            ?? throw new NotFoundException(nameof(NotificationTemplate), id);

        var rec = new NotificationRecord
        {
            TemplateKey = tpl.TemplateKey,
            Channel = tpl.Channel,
            Recipient = req.Recipient.Trim(),
            Subject = $"[TEST] {tpl.Subject}",
            RenderedBody = tpl.BodyTemplate.Replace("{{customerName}}", "Test Traveller").Replace("{{bookingReference}}", "TLK-TEST-001"),
            IdempotencyKey = $"test-{tpl.Id}-{Guid.NewGuid():N}",
            Status = "Queued",
            SentAtUtc = null
        };
        db.NotificationRecords.Add(rec);
        await db.SaveChangesAsync(ct);
        return new NotificationRecordDto(rec.Id, rec.TemplateKey, rec.Channel, rec.Recipient, rec.Subject, rec.Status, rec.RetryCount, rec.SentAtUtc, rec.CreatedAtUtc);
    }

    public async Task<IReadOnlyCollection<NotificationRecordDto>> GetNotificationHistoryAsync(CancellationToken ct)
    {
        return await db.NotificationRecords.AsNoTracking().OrderByDescending(n => n.CreatedAtUtc).Take(100)
            .Select(n => new NotificationRecordDto(n.Id, n.TemplateKey, n.Channel, n.Recipient, n.Subject, n.Status, n.RetryCount, n.SentAtUtc, n.CreatedAtUtc))
            .ToListAsync(ct);
    }

    private static CmsEntryDto MapCms(CmsEntry c) => new(c.Id, c.ContentType, c.Slug, c.Title, c.Subtitle, c.Summary, c.BodyHtml, c.MetadataJson, c.SeoTitle, c.SeoDescription, c.CanonicalUrl, c.Status, c.ScheduledPublishAtUtc, c.PublishedAtUtc, c.DisplayOrder, c.VersionNumber);
    private static MediaFileDto MapMedia(MediaFile m) => new(m.Id, m.FolderId, m.FileName, m.ContentType, m.SizeBytes, m.Sha256Hash, m.Category, m.AltText, m.Caption, m.IsPrivate, m.CreatedAtUtc, m.IsPrivate ? null : $"/api/v1/public/media/{m.Id}");
}
