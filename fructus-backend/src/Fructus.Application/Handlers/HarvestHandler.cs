using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Observers;
using Fructus.Application.Services;
using Fructus.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace Fructus.Application.Handlers;

public class HarvestHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    IDomainEventDispatcher dispatcher,
    ILogger<HarvestHandler> logger)
    : BaseRetryHandler<HarvestCommand, HarvestResultDto>(logger)
{
    protected override async Task<HarvestResultDto> ExecuteAsync(HarvestCommand cmd, CancellationToken ct)
    {
        var field = await userOrchard.GetOwnedFieldAsync(cmd.FieldId, ct);
        HarvestValidatorChain.Build().Validate(field, cmd.SlotNumber);

        var (amount, fruitType) = field.Harvest(cmd.SlotNumber);
        var orchard = await userOrchard.GetOrCreateAsync(ct);
        orchard.AddToWarehouse(fruitType, amount);

        await uow.Fields.UpdateAsync(field, ct);
        await uow.Orchards.UpdateAsync(orchard, ct);
        await uow.SaveChangesAsync(ct);
        await dispatcher.DispatchAsync(field.DomainEvents, ct);
        field.ClearDomainEvents();

        return new HarvestResultDto(amount, fruitType);
    }
}
