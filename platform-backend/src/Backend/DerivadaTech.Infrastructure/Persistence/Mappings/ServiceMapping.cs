using DerivadaTech.Domain.Aggregates.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Mappings;

public class ServiceMapping : IEntityTypeConfiguration<Service>
{
    public void Configure(EntityTypeBuilder<Service> builder)
    {
        builder.ToTable("service", table =>
            table.HasCheckConstraint(
                "ck_service_status",
                "status IN ('pending', 'completed', 'cancelled', 'in_progress')"));
        builder.HasKey(s => s.Id);

        builder.Property(s => s.UserId).HasColumnName("user_id").IsRequired();
        builder.HasIndex(s => s.UserId);

        builder.Property(s => s.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(ServiceStatus.pending)
            .IsRequired();

        builder.Property(s => s.CustomerId).HasColumnName("customer_id");
        builder.HasIndex(s => s.CustomerId);

        builder.HasOne(s => s.Customer)
            .WithMany()
            .HasForeignKey(s => s.CustomerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasMany(s => s.Items)
            .WithOne()
            .HasForeignKey("service_id")
            .OnDelete(DeleteBehavior.Cascade);

        var navigation = builder.Metadata.FindNavigation(nameof(Service.Items));
        navigation!.SetPropertyAccessMode(PropertyAccessMode.Field);
    }

}

public class ServiceWorkMapping : IEntityTypeConfiguration<ServiceWork>
{
    public void Configure(EntityTypeBuilder<ServiceWork> builder)
    {
        builder.ToTable("service_work");
        builder.HasKey(sw => sw.Id);
        builder.Property(sw => sw.Id).ValueGeneratedNever();

        builder.Property(sw => sw.Order).HasColumnName("order").IsRequired();
        builder.Property(sw => sw.WorkId).HasColumnName("work_id").IsRequired();
    }
}
