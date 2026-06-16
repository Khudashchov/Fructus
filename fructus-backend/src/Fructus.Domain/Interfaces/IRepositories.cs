namespace Fructus.Domain.Interfaces;

public interface IUnitOfWork
{
    IOrchardRepository Orchards { get; }
    IFieldRepository Fields { get; }
    IMarketListingRepository MarketListings { get; }
    IMarketTransactionRepository MarketTransactions { get; }
    IFruitSaleVolumeRepository SaleVolumes { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
