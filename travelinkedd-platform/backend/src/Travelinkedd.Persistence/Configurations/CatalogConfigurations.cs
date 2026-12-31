using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Travelinkedd.Domain.Entities.Catalog;

namespace Travelinkedd.Persistence.Configurations;

public sealed class DestinationConfiguration : IEntityTypeConfiguration<Destination>
{
    public void Configure(EntityTypeBuilder<Destination> builder)
    {
        builder.ToTable("destinations");
        builder.HasKey(d => d.Id);
        builder.Property(d => d.Name).HasMaxLength(160).IsRequired();
        builder.Property(d => d.Slug).HasMaxLength(180).IsRequired();
        builder.Property(d => d.Country).HasMaxLength(100).IsRequired();
        builder.Property(d => d.Region).HasMaxLength(100);
        builder.HasIndex(d => d.Slug).IsUnique();
    }
}

public sealed class ExpeditionCategoryConfiguration : IEntityTypeConfiguration<ExpeditionCategory>
{
    public void Configure(EntityTypeBuilder<ExpeditionCategory> builder)
    {
        builder.ToTable("expedition_categories");
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Name).HasMaxLength(140).IsRequired();
        builder.Property(c => c.Slug).HasMaxLength(160).IsRequired();
        builder.HasIndex(c => c.Slug).IsUnique();
    }
}

public sealed class ExpeditionConfiguration : IEntityTypeConfiguration<Expedition>
{
    public void Configure(EntityTypeBuilder<Expedition> builder)
    {
        builder.ToTable("expeditions");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Name).HasMaxLength(200).IsRequired();
        builder.Property(e => e.Slug).HasMaxLength(200).IsRequired();
        builder.Property(e => e.BasePrice).HasColumnType("numeric(18,2)");
        builder.Property(e => e.Currency).HasMaxLength(3).IsRequired();
        builder.HasIndex(e => e.Slug).IsUnique();
        builder.HasOne(e => e.Category).WithMany(c => c.Expeditions).HasForeignKey(e => e.CategoryId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(e => e.Destination).WithMany(d => d.Expeditions).HasForeignKey(e => e.DestinationId).OnDelete(DeleteBehavior.Restrict);
    }
}

public sealed class ExpeditionVersionConfiguration : IEntityTypeConfiguration<ExpeditionVersion>
{
    public void Configure(EntityTypeBuilder<ExpeditionVersion> builder)
    {
        builder.ToTable("expedition_versions");
        builder.HasKey(v => v.Id);
        builder.HasOne(v => v.Expedition).WithMany(e => e.Versions).HasForeignKey(v => v.ExpeditionId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class ItineraryDayConfiguration : IEntityTypeConfiguration<ItineraryDay>
{
    public void Configure(EntityTypeBuilder<ItineraryDay> builder)
    {
        builder.ToTable("itinerary_days");
        builder.HasKey(i => i.Id);
        builder.Property(i => i.Title).HasMaxLength(220).IsRequired();
        builder.HasIndex(i => new { i.ExpeditionId, i.DayNumber });
        builder.HasOne(i => i.Expedition).WithMany(e => e.ItineraryDays).HasForeignKey(i => i.ExpeditionId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class DepartureScheduleConfiguration : IEntityTypeConfiguration<DepartureSchedule>
{
    public void Configure(EntityTypeBuilder<DepartureSchedule> builder)
    {
        builder.ToTable("departure_schedules", t =>
        {
            t.HasCheckConstraint("ck_departure_capacity", "\"ConfirmedSeats\" + \"ReservedSeats\" <= \"MaxCapacity\" AND \"MaxCapacity\" > 0");
        });
        builder.HasKey(d => d.Id);
        builder.Property(d => d.DepartureName).HasMaxLength(200).IsRequired();
        builder.Property(d => d.BasePriceOverride).HasColumnType("numeric(18,2)");
        builder.Property(d => d.Currency).HasMaxLength(3).IsRequired();
        builder.Property(d => d.ConcurrencyStamp).IsConcurrencyToken();
        builder.HasIndex(d => new { d.ExpeditionId, d.StartDateUtc, d.Status });
        builder.HasOne(d => d.Expedition).WithMany(e => e.Departures).HasForeignKey(d => d.ExpeditionId).OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class DepartureCapacityHistoryConfiguration : IEntityTypeConfiguration<DepartureCapacityHistory>
{
    public void Configure(EntityTypeBuilder<DepartureCapacityHistory> builder)
    {
        builder.ToTable("departure_capacity_history");
        builder.HasKey(h => h.Id);
        builder.Property(h => h.Reason).HasMaxLength(300).IsRequired();
        builder.HasOne(h => h.Departure).WithMany(d => d.CapacityHistories).HasForeignKey(h => h.DepartureId).OnDelete(DeleteBehavior.Cascade);
    }
}
