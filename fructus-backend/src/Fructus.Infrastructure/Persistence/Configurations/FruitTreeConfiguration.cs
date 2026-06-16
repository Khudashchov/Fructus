using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class FruitTreeConfiguration : IEntityTypeConfiguration<FruitTree>
{
    public void Configure(EntityTypeBuilder<FruitTree> b)
    {
        b.HasKey(t => t.Id);
        b.Property(t => t.FruitType).HasConversion<string>().HasMaxLength(50);
        b.Ignore(t => t.GrowthStage);
        b.Property(t => t.LastHarvestedAt).IsRequired(false);
    }
}
