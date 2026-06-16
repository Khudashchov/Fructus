using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class WarehouseItemConfiguration : IEntityTypeConfiguration<WarehouseItem>
{
    public void Configure(EntityTypeBuilder<WarehouseItem> b)
    {
        b.HasKey(i => i.Id);
        b.Property(i => i.FruitType).HasMaxLength(50).IsRequired();
    }
}
