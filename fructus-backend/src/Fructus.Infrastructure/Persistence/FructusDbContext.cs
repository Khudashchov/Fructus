using Fructus.Domain.Entities;
using Fructus.Domain.Events;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Persistence;

public class FructusDbContext(DbContextOptions<FructusDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Orchard> Orchards => Set<Orchard>();
    public DbSet<Field> Fields => Set<Field>();
    public DbSet<FruitTree> FruitTrees => Set<FruitTree>();
    public DbSet<TreeSlot> TreeSlots => Set<TreeSlot>();
    public DbSet<WarehouseState> Warehouses => Set<WarehouseState>();
    public DbSet<WarehouseItem> WarehouseItems => Set<WarehouseItem>();
    public DbSet<MarketListing> MarketListings => Set<MarketListing>();
    public DbSet<MarketTransaction> MarketTransactions => Set<MarketTransaction>();
    public DbSet<FruitSaleVolume> FruitSaleVolumes => Set<FruitSaleVolume>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        base.OnModelCreating(mb);

        mb.Ignore<DomainEvent>();
        mb.Ignore<TreePlantedEvent>();
        mb.Ignore<FruitHarvestedEvent>();
        mb.Ignore<FruitSoldEvent>();
        mb.Ignore<MarketListingCreatedEvent>();
        mb.Ignore<MarketPurchaseEvent>();
        mb.Ignore<TreeRemovedEvent>();

        mb.Entity<User>(e =>
        {
            e.HasKey(u => u.Id);
            e.HasIndex(u => u.Username).IsUnique();
            e.Property(u => u.Username).HasMaxLength(50).IsRequired();
            e.Property(u => u.PasswordHash).HasMaxLength(256);
            e.HasOne(u => u.Orchard)
             .WithOne()
             .HasForeignKey<User>(u => u.OrchardId);
        });

        mb.ApplyConfigurationsFromAssembly(typeof(FructusDbContext).Assembly);
    }
}
