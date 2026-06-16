using Fructus.Application.Commands;
using Fructus.Application.Configuration;
using Fructus.Application.DTOs;
using Fructus.Application.Services;
using Fructus.Domain.Interfaces;
using MediatR;
using Microsoft.Extensions.Options;

namespace Fructus.Application.Handlers;

public class BuyFieldHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    IOptions<GameOptions> gameOptions)
    : IRequestHandler<BuyFieldCommand, FieldDto>
{
    public async Task<FieldDto> Handle(BuyFieldCommand cmd, CancellationToken ct)
    {
        var options = gameOptions.Value;
        var orchard = await userOrchard.GetOrCreateAsync(ct);
        orchard.SpendCoins(options.FieldCost);
        await uow.Orchards.UpdateAsync(orchard, ct);

        var field = orchard.AddField(cmd.Name);
        await uow.Fields.AddAsync(field, ct); // explicitly track Field+Slots before save

        await uow.SaveChangesAsync(ct);

        return new FieldDto(
            field.Id.ToString(),
            field.Name,
            field.Slots.Select(s => new TreeSlotDto(s.SlotNumber, s.SlotNumber, null)).ToList()
        );
    }
}
