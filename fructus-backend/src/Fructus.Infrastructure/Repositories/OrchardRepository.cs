using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Repositories;

public class OrchardRepository(FructusDbContext db) : IOrchardRepository
{
    public async Task<Orchard?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var orchard = await db.Orchards.FirstOrDefaultAsync(o => o.Id == id, ct);
        if (orchard is not null)
            orchard.Warehouse.SyncFromItems();
        return orchard;
    }

    public async Task<Orchard?> GetByOwnerNameAsync(string ownerName, CancellationToken ct = default)
    {
        var orchard = await db.Orchards.FirstOrDefaultAsync(o => o.OwnerName == ownerName, ct);
        if (orchard is not null)
            orchard.Warehouse.SyncFromItems();
        return orchard;
    }

    public async Task<Orchard> AddAsync(Orchard orchard, CancellationToken ct = default)
    {
        await db.Orchards.AddAsync(orchard, ct);
        return orchard;
    }

    public Task UpdateAsync(Orchard orchard, CancellationToken ct = default)
    {
        db.Entry(orchard).State = EntityState.Modified;

        var stock = orchard.Warehouse.ToDictionary();
        var existingItems = orchard.Warehouse.Items;

        foreach (var (fruit, qty) in stock)
        {
            var existing = existingItems.FirstOrDefault(i =>
                i.FruitType.Equals(fruit, StringComparison.OrdinalIgnoreCase));
            if (existing is not null)
            {
                existing.FruitType = fruit;
                existing.Quantity = qty;
                db.Entry(existing).State = EntityState.Modified;
            }
            else
            {
                var newItem = new WarehouseItem
                {
                    Id = Guid.NewGuid(),
                    WarehouseId = orchard.Warehouse.Id,
                    FruitType = fruit,
                    Quantity = qty
                };
                existingItems.Add(newItem);
                db.Entry(newItem).State = EntityState.Added;
            }
        }

        var toRemove = existingItems.Where(i =>
            !stock.Keys.Any(k => k.Equals(i.FruitType, StringComparison.OrdinalIgnoreCase))).ToList();
        foreach (var item in toRemove)
        {
            existingItems.Remove(item);
            db.Entry(item).State = EntityState.Deleted;
        }

        return Task.CompletedTask;
    }
}
