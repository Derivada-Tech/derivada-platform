using DerivadaTech.Domain.Aggregates.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Configurations.Users;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");

        builder.HasKey(user => user.Id);

        builder.Property(user => user.Id)
            .HasColumnName("id");

        builder.Property(user => user.Name)
            .HasColumnName("name")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(user => user.Email)
            .HasColumnName("email")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(user => user.Phone)
            .HasColumnName("phone")
            .HasMaxLength(30)
            .HasDefaultValue(string.Empty)
            .IsRequired();

        builder.Property(user => user.HourlyRate)
            .HasColumnName("hourly_rate")
            .HasColumnType("numeric")
            .HasDefaultValue(0m)
            .IsRequired();

        builder.Property(user => user.PasswordHash)
            .HasColumnName("password_hash")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(user => user.Role)
            .HasColumnName("role")
            .HasMaxLength(50)
            .HasDefaultValue(string.Empty)
            .IsRequired();

        builder.Property(user => user.RefreshTokenHash)
            .HasColumnName("refresh_token")
            .HasColumnType("text");

        builder.Property(user => user.RefreshTokenExpiryUtc)
            .HasColumnName("refresh_token_expiry_utc")
            .HasColumnType("timestamp with time zone");

        builder.Property(user => user.DeletedAtUtc)
            .HasColumnName("deleted_at_utc")
            .HasColumnType("timestamp with time zone");

        builder.Property(user => user.CreatedAtUtc)
            .HasColumnName("created_at_utc")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        builder.Property(user => user.UpdatedAtUtc)
            .HasColumnName("updated_at_utc")
            .HasColumnType("timestamp with time zone")
            .IsRequired();

        builder.HasIndex(user => user.Email)
            .IsUnique();
    }
}
