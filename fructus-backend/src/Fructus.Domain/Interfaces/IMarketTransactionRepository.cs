using Fructus.Domain.Entities;

namespace Fructus.Domain.Interfaces;

public interface IMarketTransactionRepository
{
    Task<MarketTransaction> AddAsync(MarketTransaction transaction, CancellationToken ct = default);
    Task<List<MarketTransaction>> GetRecentAsync(int count = 20, CancellationToken ct = default);
}
