using Fructus.Domain.Entities;

namespace Fructus.Domain.Interfaces;

public interface IFieldRepository
{
    Task<Field?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<List<Field>> GetByOrchardIdAsync(Guid orchardId, CancellationToken ct = default);
    Task<Field> AddAsync(Field field, CancellationToken ct = default);
    Task UpdateAsync(Field field, CancellationToken ct = default);
}
