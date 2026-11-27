using DerivadaTech.Domain.Aggregates.Employee;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Mappings;

public class EmployeeMapping : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable("employee", table =>
            table.HasCheckConstraint(
                "ck_employee_access_level",
                "access_level IN ('Read', 'Write', 'Execute')"));
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).ValueGeneratedNever();

        builder.Property(e => e.UserId).HasColumnName("user_id").IsRequired();
        builder.HasIndex(e => e.UserId);

        builder.Property(e => e.Name).IsRequired().HasMaxLength(150);
        builder.Property(e => e.Email).IsRequired().HasMaxLength(255);
        builder.HasIndex(e => e.Email).IsUnique();
        builder.Property(e => e.HourlyRate).HasColumnType("decimal(18,2)");

        builder.Property(e => e.AccessLevel)
            .HasColumnName("access_level")
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(AccessLevel.Read)
            .IsRequired();

        builder.Property(e => e.PasswordHash).HasColumnName("password_hash");
        builder.Property(e => e.RefreshTokenHash).HasColumnName("refresh_token");
        builder.Property(e => e.RefreshTokenExpiryUtc).HasColumnName("refresh_token_expiry_utc");
        builder.Property(e => e.InviteTokenHash).HasColumnName("invite_token");
        builder.Property(e => e.InviteTokenExpiryUtc).HasColumnName("invite_token_expiry_utc");
    }
}
