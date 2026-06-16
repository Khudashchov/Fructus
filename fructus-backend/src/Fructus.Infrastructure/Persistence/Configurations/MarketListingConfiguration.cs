using Fructus.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Fructus.Infrastructure.Persistence.Configurations;

public class MarketListingConfiguration : IEntityTypeConfiguration<MarketListing>
{
    public void Configure(EntityTypeBuilder<MarketListing> b)
    {
        b.HasKey(l => l.Id);
        b.Property(l => l.Id).ValueGeneratedOnAdd();
        b.Property(l => l.FruitType).HasMaxLength(50).IsRequired();
        b.Property(l => l.SellerName).HasMaxLength(200).IsRequired();
        b.Property(l => l.PricePerUnit).HasPrecision(18, 4);

        b.HasMany<MarketTransaction>()
            .WithOne(t => t.Listing)
            .HasForeignKey(t => t.ListingId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
