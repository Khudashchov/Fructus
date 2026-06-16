using Fructus.Application.Commands;
using Fructus.Application.Observers;
using Fructus.Application.Services;
using Fructus.Domain.Interfaces;
using MediatR;

namespace Fructus.Application.Handlers;

public class RemoveTreeHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    IDomainEventDispatcher dispatcher)
    : IRequestHandler<RemoveTreeCommand, Unit>
{
    public async Task<Unit> Handle(RemoveTreeCommand cmd, CancellationToken ct)
    {
        var field = await userOrchard.GetOwnedFieldAsync(cmd.FieldId, ct);
        field.RemoveTree(cmd.SlotNumber);

        await uow.Fields.UpdateAsync(field, ct);
        await uow.SaveChangesAsync(ct);
        await dispatcher.DispatchAsync(field.DomainEvents, ct);
        field.ClearDomainEvents();

        return Unit.Value;
    }
}
