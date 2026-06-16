using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Facades;

public interface IGameFacade
{
    Task<GameStateDto> GetStateAsync(CancellationToken ct);
    Task<GameConfigDto> GetConfigAsync(CancellationToken ct);
    Task PlantTreeAsync(string fieldId, int slotNumber, string fruitType, decimal extraCost, CancellationToken ct);
    Task RemoveTreeAsync(string fieldId, int slotNumber, CancellationToken ct);
    Task<HarvestResultDto> HarvestAsync(string fieldId, int slotNumber, CancellationToken ct);
    Task<SellResultDto> SellFruitsAsync(string fruitType, int amount, CancellationToken ct);
    Task<FieldDto> BuyFieldAsync(string name, CancellationToken ct);
}

public class GameFacade(IMediator mediator) : IGameFacade
{
    public Task<GameStateDto> GetStateAsync(CancellationToken ct)
        => mediator.Send(new GetGameStateQuery(), ct);

    public Task<GameConfigDto> GetConfigAsync(CancellationToken ct)
        => mediator.Send(new GetGameConfigQuery(), ct);

    public Task PlantTreeAsync(string fieldId, int slotNumber, string fruitType, decimal extraCost, CancellationToken ct)
        => mediator.Send(new PlantTreeCommand(fieldId, slotNumber, fruitType, extraCost), ct);

    public Task RemoveTreeAsync(string fieldId, int slotNumber, CancellationToken ct)
        => mediator.Send(new RemoveTreeCommand(fieldId, slotNumber), ct);

    public Task<HarvestResultDto> HarvestAsync(string fieldId, int slotNumber, CancellationToken ct)
        => mediator.Send(new HarvestCommand(fieldId, slotNumber), ct);

    public Task<SellResultDto> SellFruitsAsync(string fruitType, int amount, CancellationToken ct)
        => mediator.Send(new SellFruitsCommand(fruitType, amount), ct);

    public Task<FieldDto> BuyFieldAsync(string name, CancellationToken ct)
        => mediator.Send(new BuyFieldCommand(name), ct);

}
