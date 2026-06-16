using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Fructus.Domain.Specifications;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Repositories;

public class MarketListingRepository(FructusDbContext db) : IMarketListingRepository
{
    public Task<List<MarketListing>> GetAllActiveAsync(CancellationToken ct = default) =>
        db.MarketListings.Where(l => l.IsActive && l.Quantity > 0).ToListAsync(ct);

    public async Task<List<MarketListing>> GetBySpecificationAsync(
        Specification<MarketListing> spec, CancellationToken ct = default)
    {
        return await db.MarketListings
            .Where(spec.ToExpression())
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync(ct);
    }

    public Task<MarketListing?> GetByIdAsync(int id, CancellationToken ct = default) =>
        db.MarketListings.FirstOrDefaultAsync(l => l.Id == id, ct);

    public async Task<MarketListing> AddAsync(MarketListing listing, CancellationToken ct = default)
    {
        await db.MarketListings.AddAsync(listing, ct);
        return listing;
    }

    public Task UpdateAsync(MarketListing listing, CancellationToken ct = default)
    {
        db.MarketListings.Update(listing);
        return Task.CompletedTask;
    }
}
