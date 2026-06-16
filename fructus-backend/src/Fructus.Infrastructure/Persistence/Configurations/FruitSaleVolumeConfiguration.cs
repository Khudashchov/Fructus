using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class FruitSaleVolumeConfiguration : IEntityTypeConfiguration<FruitSaleVolume>
{
    public void Configure(EntityTypeBuilder<FruitSaleVolume> b)
    {
        b.HasKey(v => v.Id);
        b.Property(v => v.Id).ValueGeneratedOnAdd();
        b.Property(v => v.FruitType).HasMaxLength(50).IsRequired();
        b.HasIndex(v => v.FruitType).IsUnique();
    }
}
