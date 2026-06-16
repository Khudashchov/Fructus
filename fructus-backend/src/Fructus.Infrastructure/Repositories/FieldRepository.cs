using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Repositories;

public class FieldRepository(FructusDbContext db) : IFieldRepository
{
    public Task<Field?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        db.Fields.FirstOrDefaultAsync(f => f.Id == id, ct);

    public Task<List<Field>> GetByOrchardIdAsync(Guid orchardId, CancellationToken ct = default) =>
        db.Fields.Where(f => f.OrchardId == orchardId).ToListAsync(ct);

    public async Task<Field> AddAsync(Field field, CancellationToken ct = default)
    {
        await db.Fields.AddAsync(field, ct);
        return field;
    }

    public Task UpdateAsync(Field field, CancellationToken ct = default)
    {
        foreach (var slot in field.Slots)
        {
            if (slot.Tree is not null)
            {
                var entry = db.Entry(slot.Tree);
                if (entry.State == EntityState.Detached)
                    db.FruitTrees.Add(slot.Tree);
                else
                    entry.State = EntityState.Modified;
            }
        }

        return Task.CompletedTask;
    }
}
