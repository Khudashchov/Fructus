using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace Fructus.Infrastructure.Repositories;

public class CachingOrchardRepositoryProxy(
    OrchardRepository inner,
    ILogger<CachingOrchardRepositoryProxy> logger) : IOrchardRepository
{
    public async Task<Orchard?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        logger.LogDebug("[Proxy] GetByIdAsync({Id})", id);
        return await inner.GetByIdAsync(id, ct);
    }

    public async Task<Orchard?> GetByOwnerNameAsync(string ownerName, CancellationToken ct = default)
    {
        logger.LogDebug("[Proxy] GetByOwnerNameAsync({Name})", ownerName);
        return await inner.GetByOwnerNameAsync(ownerName, ct);
    }

    public Task<Orchard> AddAsync(Orchard orchard, CancellationToken ct = default)
    {
        logger.LogDebug("[Proxy] AddAsync({Id})", orchard.Id);
        return inner.AddAsync(orchard, ct);
    }

    public Task UpdateAsync(Orchard orchard, CancellationToken ct = default)
    {
        logger.LogDebug("[Proxy] UpdateAsync({Id})", orchard.Id);
        return inner.UpdateAsync(orchard, ct);
    }
}
