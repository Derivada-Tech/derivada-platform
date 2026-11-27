using DerivadaTech.Domain.Aggregates.Work;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Mappings;

public class EmployeeWorkMapping : IEntityTypeConfiguration<EmployeeWork>
{
    public void Configure(EntityTypeBuilder<EmployeeWork> builder)
    {
        builder.ToTable("employee_work");
        builder.Property(e => e.Id).ValueGeneratedNever();
    }
}