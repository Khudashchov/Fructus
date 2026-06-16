using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Repositories;

public class FruitSaleVolumeRepository(FructusDbContext db) : IFruitSaleVolumeRepository
{
    public async Task<Dictionary<string, int>> GetAllVolumesAsync(CancellationToken ct = default)
    {
        var volumes = await db.FruitSaleVolumes.ToListAsync(ct);
        return volumes.ToDictionary(
            v => char.ToUpper(v.FruitType[0]) + v.FruitType[1..].ToLower(),
            v => v.TotalSold);
    }

    public async Task IncrementAsync(string fruitType, int amount, CancellationToken ct = default)
    {
        var key = fruitType.ToLower();
        var existing = await db.FruitSaleVolumes
            .FirstOrDefaultAsync(v => v.FruitType == key, ct);

        if (existing is not null)
        {
            existing.TotalSold += amount;
            existing.LastUpdatedAt = DateTime.UtcNow;
        }
        else
        {
            db.FruitSaleVolumes.Add(new FruitSaleVolume
            {
                FruitType = key,
                TotalSold = amount,
                LastUpdatedAt = DateTime.UtcNow,
            });
        }
    }
}
