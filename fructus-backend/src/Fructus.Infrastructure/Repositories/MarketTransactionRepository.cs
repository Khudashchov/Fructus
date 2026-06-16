using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Repositories;

public class MarketTransactionRepository(FructusDbContext db) : IMarketTransactionRepository
{
    public async Task<MarketTransaction> AddAsync(MarketTransaction transaction, CancellationToken ct = default)
    {
        await db.MarketTransactions.AddAsync(transaction, ct);
        return transaction;
    }

    public Task<List<MarketTransaction>> GetRecentAsync(int count = 20, CancellationToken ct = default) =>
        db.MarketTransactions
            .OrderByDescending(t => t.CreatedAt)
            .Take(count)
            .ToListAsync(ct);
}
