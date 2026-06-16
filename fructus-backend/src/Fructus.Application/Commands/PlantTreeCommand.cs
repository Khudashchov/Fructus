using MediatR;

namespace Fructus.Application.Commands;

public record PlantTreeCommand(string FieldId, int SlotNumber, string FruitType, decimal ExtraCost)
    : IRequest<Unit>;
