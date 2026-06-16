using Fructus.Application.Commands;
using Fructus.Application.Configuration;
using Fructus.Application.DTOs;
using Fructus.Application.Observers;
using Fructus.Application.Services;
using Fructus.Domain.Enums;
using Fructus.Domain.Interfaces;
using Fructus.Shared.Exceptions;
using MediatR;
using Microsoft.Extensions.Options;

namespace Fructus.Application.Handlers;

public class PlantTreeHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    IOptions<GameOptions> gameOptions,
    IDomainEventDispatcher dispatcher)
    : IRequestHandler<PlantTreeCommand, Unit>
{
    public async Task<Unit> Handle(PlantTreeCommand cmd, CancellationToken ct)
    {
        if (!Enum.TryParse<FruitType>(cmd.FruitType, true, out var fruitType))
            throw new BusinessRuleViolationException($"Unknown fruit type: {cmd.FruitType}");

        var totalCost = gameOptions.Value.PlantCost + cmd.ExtraCost;

        var orchard = await userOrchard.GetOrCreateAsync(ct);
        orchard.SpendCoins(totalCost);
        await uow.Orchards.UpdateAsync(orchard, ct);

        var field = await userOrchard.GetOwnedFieldAsync(cmd.FieldId, ct);
        field.PlantTree(cmd.SlotNumber, fruitType);

        await uow.Fields.UpdateAsync(field, ct);
        await uow.SaveChangesAsync(ct);
        await dispatcher.DispatchAsync(field.DomainEvents, ct);
        field.ClearDomainEvents();

        return Unit.Value;
    }
}
