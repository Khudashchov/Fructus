using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Services;
using Fructus.Application.Strategies;
using Fructus.Domain.Interfaces;
using MediatR;

namespace Fructus.Application.Handlers;

public class GetMarketPricesHandler(
    IUnitOfWork uow,
    PricingContext pricingContext,
    IGameClock clock) : IRequestHandler<GetMarketPricesQuery, MarketPricesDto>
{
    public async Task<MarketPricesDto> Handle(GetMarketPricesQuery _, CancellationToken ct)
    {
        var volumes = await uow.SaleVolumes.GetAllVolumesAsync(ct);

        var prices = FruitBasePrices.GetAll()
            .ToDictionary(
                kv => char.ToUpper(kv.Key[0]) + kv.Key[1..],
                kv =>
                {
                    var fruitKey = char.ToUpper(kv.Key[0]) + kv.Key[1..].ToLower();
                    var sold = volumes.GetValueOrDefault(fruitKey, 0);
                    return pricingContext.GetPrice("dynamic", kv.Key, sold, kv.Value);
                });

        var realNextUpdate = clock.GetRealNextUpdate();

        return new MarketPricesDto(prices, realNextUpdate);
    }
}
