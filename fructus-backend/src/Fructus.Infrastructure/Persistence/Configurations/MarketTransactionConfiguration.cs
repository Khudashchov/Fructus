using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class MarketTransactionConfiguration : IEntityTypeConfiguration<MarketTransaction>
{
    public void Configure(EntityTypeBuilder<MarketTransaction> b)
    {
        b.HasKey(t => t.Id);
        b.Property(t => t.Id).ValueGeneratedOnAdd();
        b.Property(t => t.BuyerName).HasMaxLength(200).IsRequired();
        b.Property(t => t.TotalPrice).HasPrecision(18, 4);
    }
}
