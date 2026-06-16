using Fructus.Domain.Entities;

namespace Fructus.Domain.Interfaces;

public interface IOrchardRepository
{
    Task<Orchard?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<Orchard?> GetByOwnerNameAsync(string ownerName, CancellationToken ct = default);
    Task<Orchard> AddAsync(Orchard orchard, CancellationToken ct = default);
    Task UpdateAsync(Orchard orchard, CancellationToken ct = default);
}
