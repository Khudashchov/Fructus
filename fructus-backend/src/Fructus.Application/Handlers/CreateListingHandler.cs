using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Observers;
using Fructus.Application.Strategies;
using Fructus.Domain.Builders;
using Fructus.Domain.Events;
using Fructus.Domain.Interfaces;
using MediatR;

namespace Fructus.Application.Handlers;

public class CreateListingHandler(
    IUnitOfWork uow,
    PricingContext pricingContext,
    IDomainEventDispatcher dispatcher)
    : IRequestHandler<CreateListingCommand, MarketListingDto>
{
    public async Task<MarketListingDto> Handle(CreateListingCommand cmd, CancellationToken ct)
    {
        var basePrice = FruitBasePrices.Get(cmd.FruitType);
        var strategyName = cmd.UseDynamicPricing ? "dynamic" : "fixed";
        var finalPrice = pricingContext.GetPrice(strategyName, cmd.FruitType, cmd.Quantity, basePrice);
        var effectivePrice = cmd.PricePerUnit > 0 && !cmd.UseDynamicPricing
            ? cmd.PricePerUnit
            : finalPrice;

        var listing = new MarketListingBuilder()
            .WithFruitType(cmd.FruitType)
            .WithQuantity(cmd.Quantity)
            .WithPricePerUnit(effectivePrice)
            .WithSeller(cmd.SellerName)
            .AsActive()
            .Build();

        var created = await uow.MarketListings.AddAsync(listing, ct);
        await uow.SaveChangesAsync(ct);

        await dispatcher.DispatchAsync([new MarketListingCreatedEvent
        {
            ListingId = created.Id,
            FruitType = created.FruitType,
            Quantity = created.Quantity,
            PricePerUnit = created.PricePerUnit
        }], ct);

        return new MarketListingDto(created.Id, created.FruitType, created.Quantity, created.PricePerUnit, created.SellerName, created.CreatedAt);
    }
}
