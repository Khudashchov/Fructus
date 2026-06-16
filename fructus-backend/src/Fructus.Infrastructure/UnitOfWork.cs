using Fructus.Domain.Interfaces;
using Fructus.Infrastructure.Persistence;
using Fructus.Infrastructure.Repositories;
using Fructus.Shared.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure;

// ── Unit of Work ──────────────────────────────────────────────────────────────
// Координує запис кількох репозиторіїв в одній транзакції.

public class UnitOfWork(
    FructusDbContext db,
    IOrchardRepository orchards) : IUnitOfWork
{
    public IOrchardRepository Orchards { get; } = orchards;
    public IFieldRepository Fields { get; } = new FieldRepository(db);
    public IMarketListingRepository MarketListings { get; } = new MarketListingRepository(db);
    public IMarketTransactionRepository MarketTransactions { get; } = new MarketTransactionRepository(db);
    public IFruitSaleVolumeRepository SaleVolumes { get; } = new FruitSaleVolumeRepository(db);

    public async Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        try
        {
            return await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateConcurrencyException ex)
        {
            throw new ConcurrencyException(
                "A concurrency conflict occurred. The record was modified or deleted by another request.", ex);
        }
    }
}
