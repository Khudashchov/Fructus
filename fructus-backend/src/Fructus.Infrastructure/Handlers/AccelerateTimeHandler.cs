using Fructus.Application.Commands;
using Fructus.Application.Services;
using Fructus.Application.Strategies;
using Fructus.Domain.Interfaces;
using Fructus.Infrastructure.Persistence;
using Fructus.Shared.Exceptions;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Fructus.Infrastructure.Handlers;

public class AccelerateTimeHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    FructusDbContext db)
    : IRequestHandler<AccelerateTimeCommand, AccelerateTimeResult>
{
    public async Task<AccelerateTimeResult> Handle(AccelerateTimeCommand cmd, CancellationToken ct)
    {
        if (!Guid.TryParse(cmd.FieldId, out var fieldId))
            throw new BusinessRuleViolationException("Invalid fieldId.");

        var field = await uow.Fields.GetByIdAsync(fieldId, ct)
            ?? throw new NotFoundException("Field", cmd.FieldId);

        var orchard = await userOrchard.GetOrCreateAsync(ct);
        if (field.OrchardId != orchard.Id)
            throw new BusinessRuleViolationException("You do not have access to this field.");

        var interval = $"-{cmd.MinutesBack} minutes";
        var treesAffected = 0;

        foreach (var slot in field.Slots)
        {
            if (slot.Tree is null) continue;

            await db.Database.ExecuteSqlRawAsync(
                @"UPDATE ""FruitTrees"" SET
                    ""PlantedAt"" = ""PlantedAt"" + {0}::interval,
                    ""LastHarvestedAt"" = CASE WHEN ""LastHarvestedAt"" IS NULL THEN NULL
                                            ELSE ""LastHarvestedAt"" + {0}::interval END,
                    ""FruitsProduced"" = 0
                WHERE ""Id"" = {1}",
                interval, slot.Tree.Id);

            treesAffected++;
        }

        await uow.SaveChangesAsync(ct);

        return new AccelerateTimeResult(treesAffected, cmd.MinutesBack);
    }
}
