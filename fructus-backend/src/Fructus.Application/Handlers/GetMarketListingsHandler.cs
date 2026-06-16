using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Domain.Interfaces;
using Fructus.Domain.Specifications;
using MediatR;

namespace Fructus.Application.Handlers;

public class GetMarketListingsHandler(IUnitOfWork uow)
    : IRequestHandler<GetMarketListingsQuery, IReadOnlyCollection<MarketListingDto>>
{
    public async Task<IReadOnlyCollection<MarketListingDto>> Handle(
        GetMarketListingsQuery _, CancellationToken ct)
    {
        var spec = new ActiveListingSpecification();
        var listings = await uow.MarketListings.GetBySpecificationAsync(spec, ct);

        return listings.Select(l => new MarketListingDto(
            l.Id, l.FruitType, l.Quantity, l.PricePerUnit, l.SellerName, l.CreatedAt
        )).ToList();
    }
}
