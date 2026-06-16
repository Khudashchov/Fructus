using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class OrchardConfiguration : IEntityTypeConfiguration<Orchard>
{
    public void Configure(EntityTypeBuilder<Orchard> b)
    {
        b.HasKey(o => o.Id);
        b.Property(o => o.OwnerName).HasMaxLength(200).IsRequired();
        b.Property(o => o.Coins).HasPrecision(18, 4);

        b.HasMany(o => o.Fields)
            .WithOne()
            .HasForeignKey(f => f.OrchardId)
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(o => o.Fields).AutoInclude();

        b.HasOne(o => o.Warehouse)
            .WithOne()
            .HasForeignKey<WarehouseState>(w => w.OrchardId)
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(o => o.Warehouse).AutoInclude();
        b.Ignore(o => o.DomainEvents);
    }
}
