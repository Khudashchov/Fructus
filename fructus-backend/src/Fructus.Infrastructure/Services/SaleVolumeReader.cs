using Fructus.Application.Strategies;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Services;

public class SaleVolumeReader(FructusDbContext db) : ISaleVolumeReader
{
    public int GetTotalSold(string fruitType)
    {
        var key = fruitType.ToLower();
        return db.FruitSaleVolumes
            .Where(v => v.FruitType == key)
            .Select(v => v.TotalSold)
            .FirstOrDefault();
    }
}
