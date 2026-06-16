using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Services;
using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using MediatR;

namespace Fructus.Application.Handlers;

public class GetGameStateHandler(IUnitOfWork uow, UserOrchardService userOrchard)
    : IRequestHandler<GetGameStateQuery, GameStateDto>
{
    public async Task<GameStateDto> Handle(GetGameStateQuery _, CancellationToken ct)
    {
        var orchard = await userOrchard.GetOrCreateAsync(ct);
        var fields = await uow.Fields.GetByOrchardIdAsync(orchard.Id, ct);

        foreach (var field in fields)
            field.UpdateAllTreeGrowth();

        var fieldDtos = fields.Select(MapField).ToList();
        var warehouse = orchard.Warehouse.ToDictionary()
            .ToDictionary(kv => char.ToUpper(kv.Key[0]) + kv.Key[1..].ToLower(), kv => kv.Value);

        return new GameStateDto(fieldDtos, warehouse, orchard.Coins);
    }

    private static FieldDto MapField(Field f) => new(
        f.Id.ToString(),
        f.Name,
        f.Slots.Select(s => new TreeSlotDto(
            s.SlotNumber,
            s.SlotNumber,
            s.Tree is null ? null : new FruitTreeDto(
                s.Tree.Id.ToString(),
                s.Tree.FruitType.ToString(),
                s.Tree.PlantedAt,
                s.Tree.GrowthStage.ToString(),
                s.Tree.FruitsProduced
            )
        )).ToList()
    );
}
