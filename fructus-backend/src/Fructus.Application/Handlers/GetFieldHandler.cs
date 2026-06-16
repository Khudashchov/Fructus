using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Services;
using MediatR;

namespace Fructus.Application.Handlers;

public class GetFieldHandler(UserOrchardService userOrchard)
    : IRequestHandler<GetFieldQuery, FieldDto>
{
    public async Task<FieldDto> Handle(GetFieldQuery query, CancellationToken ct)
    {
        var field = await userOrchard.GetOwnedFieldAsync(query.FieldId, ct);
        field.UpdateAllTreeGrowth();

        return new FieldDto(
            field.Id.ToString(),
            field.Name,
            field.Slots.Select(s => new TreeSlotDto(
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
}
