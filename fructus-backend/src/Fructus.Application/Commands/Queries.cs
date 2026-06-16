using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Commands;

public record GetGameStateQuery : IRequest<GameStateDto>;
public record GetFieldQuery(string FieldId) : IRequest<FieldDto>;
public record GetMarketListingsQuery : IRequest<IReadOnlyCollection<MarketListingDto>>;
public record GetMarketPricesQuery : IRequest<MarketPricesDto>;
public record GetGameConfigQuery : IRequest<GameConfigDto>;