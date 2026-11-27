using DerivadaTech.Domain.Aggregates.Work;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DerivadaTech.Infrastructure.Persistence.Mappings;

public class ExtraCostMapping : IEntityTypeConfiguration<ExtraCost>
{
    public void Configure(EntityTypeBuilder<ExtraCost> builder)
    {
        builder.ToTable("extracost_work");
        builder.Property(e => e.Id).ValueGeneratedNever();
    }
}