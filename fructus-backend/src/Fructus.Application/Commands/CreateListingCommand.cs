using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Commands;

public record CreateListingCommand(
    string FruitType,
    int Quantity,
    decimal PricePerUnit,
    string SellerName,
    bool UseDynamicPricing
) : IRequest<MarketListingDto>;
