using Fructus.Application.Strategies;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Services;

public class MarketSupplyReader(FructusDbContext db) : IMarketSupplyReader
{
    public int GetTotalActiveQuantity(string fruitType)
    {
        return db.MarketListings
            .Where(l => l.FruitType == fruitType.ToLower() && l.IsActive)
            .Sum(l => (int?)l.Quantity) ?? 0;
    }
}
