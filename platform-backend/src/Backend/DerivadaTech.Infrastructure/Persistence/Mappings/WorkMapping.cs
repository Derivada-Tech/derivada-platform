using DerivadaTech.Domain.Aggregates.Work;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Mappings;

public class WorkMapping : IEntityTypeConfiguration<Work>
{
    public void Configure(EntityTypeBuilder<Work> builder)
    {
        builder.ToTable("work");
        builder.HasKey(w => w.Id);

        builder.Property(w => w.Name)
            .IsRequired()
            .HasMaxLength(150);

        builder.HasMany(w => w.Materials)
            .WithOne()
            .HasForeignKey("WorkId")
            .OnDelete(DeleteBehavior.Cascade);

        
        var navigationMaterials = builder.Metadata.FindNavigation(nameof(Work.Materials));
        navigationMaterials!.SetPropertyAccessMode(PropertyAccessMode.Field);

        builder.HasMany(w => w.ExtraCosts)
            .WithOne()
            .HasForeignKey("WorkId")
            .OnDelete(DeleteBehavior.Cascade);

        var navigationCosts = builder.Metadata.FindNavigation(nameof(Work.ExtraCosts));
        navigationCosts!.SetPropertyAccessMode(PropertyAccessMode.Field);

        builder.HasMany(w => w.Allocations)
            .WithOne()
            .HasForeignKey("WorkId")
            .OnDelete(DeleteBehavior.Cascade);

        var navigationAllocations = builder.Metadata.FindNavigation(nameof(Work.Allocations));
        navigationAllocations!.SetPropertyAccessMode(PropertyAccessMode.Field);
    }
}