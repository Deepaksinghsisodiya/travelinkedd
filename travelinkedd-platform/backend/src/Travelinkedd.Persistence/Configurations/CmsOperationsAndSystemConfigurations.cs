using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Travelinkedd.Domain.Entities.Cms;
using Travelinkedd.Domain.Entities.Operations;
using Travelinkedd.Domain.Entities.System;

namespace Travelinkedd.Persistence.Configurations;

public sealed class CmsEntryConfiguration : IEntityTypeConfiguration<CmsEntry>
{
    public void Configure(EntityTypeBuilder<CmsEntry> builder)
    {
        builder.ToTable("cms_entries");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.ContentType).HasMaxLength(60).IsRequired();
        builder.Property(c => c.Slug).HasMaxLength(200).IsRequired();
        builder.Property(c => c.Title).HasMaxLength(240).IsRequired();
        builder.HasIndex(c => new { c.ContentType, c.Slug }).IsUnique();
    }
}

public sealed class CmsEntryVersionConfiguration : IEntityTypeConfiguration<CmsEntryVersion>
{
    public void Configure(EntityTypeBuilder<CmsEntryVersion> builder)
    {
        builder.ToTable("cms_entry_versions");
        builder.HasKey(v => v.Id);
        builder.HasOne(v => v.CmsEntry).WithMany(c => c.Versions).HasForeignKey(v => v.CmsEntryId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class MediaFolderConfiguration : IEntityTypeConfiguration<MediaFolder>
{
    public void Configure(EntityTypeBuilder<MediaFolder> builder)
    {
        builder.ToTable("media_folders");
        builder.HasKey(f => f.Id);
        builder.Property(f => f.Name).HasMaxLength(140).IsRequired();
    }
}

public sealed class MediaFileConfiguration : IEntityTypeConfiguration<MediaFile>
{
    public void Configure(EntityTypeBuilder<MediaFile> builder)
    {
        builder.ToTable("media_files");
        builder.HasKey(m => m.Id);
        builder.Property(m => m.FileName).HasMaxLength(260).IsRequired();
        builder.Property(m => m.StorageKey).HasMaxLength(400).IsRequired();
        builder.Property(m => m.ContentType).HasMaxLength(120).IsRequired();
        builder.Property(m => m.Sha256Hash).HasMaxLength(128).IsRequired();
        builder.HasIndex(m => m.StorageKey).IsUnique();
        builder.HasIndex(m => m.Sha256Hash);
    }
}

public sealed class NotificationTemplateConfiguration : IEntityTypeConfiguration<NotificationTemplate>
{
    public void Configure(EntityTypeBuilder<NotificationTemplate> builder)
    {
        builder.ToTable("notification_templates");
        builder.HasKey(t => t.Id);
        builder.Property(t => t.TemplateKey).HasMaxLength(100).IsRequired();
        builder.Property(t => t.Channel).HasMaxLength(30).IsRequired();
        builder.HasIndex(t => new { t.TemplateKey, t.Channel }).IsUnique();
    }
}

public sealed class NotificationRecordConfiguration : IEntityTypeConfiguration<NotificationRecord>
{
    public void Configure(EntityTypeBuilder<NotificationRecord> builder)
    {
        builder.ToTable("notifications");
        builder.HasKey(n => n.Id);
        builder.Property(n => n.IdempotencyKey).HasMaxLength(140).IsRequired();
        builder.HasIndex(n => n.IdempotencyKey).IsUnique();
    }
}

public sealed class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable("employees");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.FullName).HasMaxLength(160).IsRequired();
        builder.Property(e => e.Email).HasMaxLength(256).IsRequired();
        builder.HasIndex(e => e.Email).IsUnique();
    }
}

public sealed class DepartureOperationAssignmentConfiguration : IEntityTypeConfiguration<DepartureOperationAssignment>
{
    public void Configure(EntityTypeBuilder<DepartureOperationAssignment> builder)
    {
        builder.ToTable("departure_operation_assignments");
        builder.HasKey(a => a.Id);
        builder.HasOne(a => a.Departure).WithMany().HasForeignKey(a => a.DepartureId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(a => a.Employee).WithMany().HasForeignKey(a => a.EmployeeId).OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class OperationalChecklistItemConfiguration : IEntityTypeConfiguration<OperationalChecklistItem>
{
    public void Configure(EntityTypeBuilder<OperationalChecklistItem> builder)
    {
        builder.ToTable("operational_checklists");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Title).HasMaxLength(220).IsRequired();
        builder.HasOne(c => c.Departure).WithMany().HasForeignKey(c => c.DepartureId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class BookingDocumentConfiguration : IEntityTypeConfiguration<BookingDocument>
{
    public void Configure(EntityTypeBuilder<BookingDocument> builder)
    {
        builder.ToTable("booking_documents");
        builder.HasKey(d => d.Id);
        builder.Property(d => d.DocumentType).HasMaxLength(80).IsRequired();
        builder.HasOne(d => d.Booking).WithMany().HasForeignKey(d => d.BookingId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(d => d.MediaFile).WithMany().HasForeignKey(d => d.MediaFileId).OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class SystemSettingConfiguration : IEntityTypeConfiguration<SystemSetting>
{
    public void Configure(EntityTypeBuilder<SystemSetting> builder)
    {
        builder.ToTable("system_settings");
        builder.HasKey(s => s.Id);
        builder.Property(s => s.Section).HasMaxLength(60).IsRequired();
        builder.Property(s => s.Key).HasMaxLength(120).IsRequired();
        builder.HasIndex(s => new { s.Section, s.Key }).IsUnique();
    }
}
