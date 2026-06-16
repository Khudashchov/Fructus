using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class WarehouseConfiguration : IEntityTypeConfiguration<WarehouseState>
{
    public void Configure(EntityTypeBuilder<WarehouseState> b)
    {
        b.HasKey(w => w.Id);

        b.HasMany(w => w.Items)
            .WithOne()
            .HasForeignKey(i => i.WarehouseId)
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(w => w.Items).AutoInclude();
        b.Ignore(w => w.Stock);
    }
}
