using Fructus.Application.Commands;
using Fructus.Application.Configuration;
using Fructus.Application.DTOs;
using MediatR;
using Microsoft.Extensions.Options;

namespace Fructus.Application.Handlers;

public class GetGameConfigHandler(IOptions<GameOptions> gameOptions) : IRequestHandler<GetGameConfigQuery, GameConfigDto>
{
    public Task<GameConfigDto> Handle(GetGameConfigQuery _, CancellationToken ct)
        => Task.FromResult(new GameConfigDto(gameOptions.Value.FieldCost, gameOptions.Value.PlantCost));
}
