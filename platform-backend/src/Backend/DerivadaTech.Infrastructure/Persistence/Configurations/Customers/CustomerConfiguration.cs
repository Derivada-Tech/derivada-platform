using DerivadaTech.Domain.Aggregates.Customers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Configurations.Customers;

public class CustomerConfiguration : IEntityTypeConfiguration<Customer>
{
    public void Configure(EntityTypeBuilder<Customer> builder)
    {
        builder.ToTable("customers");

        builder.HasKey(c => c.Id);

        builder.Property(c => c.Id)
            .HasColumnName("id");

        builder.Property(c => c.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        builder.HasIndex(c => c.UserId);

        builder.Property(c => c.Name)
            .HasColumnName("name")
            .HasMaxLength(150)
            .IsRequired();

        builder.Property(c => c.Cnpj)
            .HasColumnName("cnpj")
            .HasMaxLength(20);

        builder.Property(c => c.Email)
            .HasColumnName("email")
            .HasMaxLength(255);

        builder.Property(c => c.Phone)
            .HasColumnName("phone")
            .HasMaxLength(30);

        builder.Property(c => c.DeletedAtUtc)
            .HasColumnName("deleted_at_utc")
            .HasColumnType("timestamp with time zone");

        builder.Property(c => c.CreatedAtUtc)
            .HasColumnName("created_at_utc")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        builder.Property(c => c.UpdatedAtUtc)
            .HasColumnName("updated_at_utc")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        builder.OwnsOne(c => c.Address, address =>
        {
            address.ToTable("customers");

            address.Property(a => a.Street)
                .HasColumnName("address_street")
                .IsRequired(false)
                .HasMaxLength(200);

            address.Property(a => a.Number)
                .HasColumnName("address_number")
                .IsRequired(false)
                .HasMaxLength(20);

            address.Property(a => a.Complement)
                .HasColumnName("address_complement")
                .IsRequired(false)
                .HasMaxLength(100);

            address.Property(a => a.Neighborhood)
                .HasColumnName("address_neighborhood")
                .IsRequired(false)
                .HasMaxLength(100);

            address.Property(a => a.PostalCode)
                .HasColumnName("address_postal_code")
                .IsRequired(false)
                .HasMaxLength(20);

            address.Property(a => a.City)
                .HasColumnName("address_city")
                .IsRequired(false)
                .HasMaxLength(100);
        });
    }
}
