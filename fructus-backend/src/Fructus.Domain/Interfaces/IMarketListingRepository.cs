using Fructus.Domain.Entities;
using Fructus.Domain.Specifications;

namespace Fructus.Domain.Interfaces;

public interface IMarketListingRepository
{
    Task<List<MarketListing>> GetAllActiveAsync(CancellationToken ct = default);
    Task<List<MarketListing>> GetBySpecificationAsync(Specification<MarketListing> spec, CancellationToken ct = default);
    Task<MarketListing?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<MarketListing> AddAsync(MarketListing listing, CancellationToken ct = default);
    Task UpdateAsync(MarketListing listing, CancellationToken ct = default);
}
