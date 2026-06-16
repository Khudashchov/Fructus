using MediatR;

namespace Fructus.Application.Commands;

public record RemoveTreeCommand(string FieldId, int SlotNumber) : IRequest<Unit>;