using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Observers;
using Fructus.Application.Services;
using Fructus.Application.Strategies;
using Fructus.Domain.Events;
using Fructus.Domain.Interfaces;
using MediatR;

namespace Fructus.Application.Handlers;

public class SellFruitsHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    IDomainEventDispatcher dispatcher,
    PricingContext pricingContext) : IRequestHandler<SellFruitsCommand, SellResultDto>
{
    public async Task<SellResultDto> Handle(SellFruitsCommand cmd, CancellationToken ct)
    {
        var orchard = await userOrchard.GetOrCreateAsync(ct);
        orchard.DeductFromWarehouse(cmd.FruitType, cmd.Amount);

        var volumes = await uow.SaleVolumes.GetAllVolumesAsync(ct);
        var fruitKey = char.ToUpper(cmd.FruitType[0]) + cmd.FruitType[1..].ToLower();
        var alreadySold = volumes.GetValueOrDefault(fruitKey, 0);

        var basePrice = FruitBasePrices.Get(cmd.FruitType);
        var pricePerUnit = pricingContext.GetPrice("dynamic", cmd.FruitType, alreadySold, basePrice);
        var earned = pricePerUnit * cmd.Amount;
        orchard.AddCoins(earned);

        await uow.SaleVolumes.IncrementAsync(cmd.FruitType, cmd.Amount, ct);

        await uow.Orchards.UpdateAsync(orchard, ct);
        await uow.SaveChangesAsync(ct);

        await dispatcher.DispatchAsync([new FruitSoldEvent
        {
            FruitType = cmd.FruitType,
            Quantity = cmd.Amount,
            TotalCoins = earned
        }], ct);

        return new SellResultDto(cmd.Amount, earned);
    }
}
