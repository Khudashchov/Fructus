using Fructus.Application.Commands;
using Fructus.Application.Decorators;

namespace Fructus.Application.Validators;

public class PlantTreeCommandValidator : IValidator<PlantTreeCommand>
{
    private static readonly HashSet<string> ValidTypes =
        ["apple", "cherry", "orange", "pear", "peach", "lemon"];

    public IEnumerable<string> Validate(PlantTreeCommand request)
    {
        if (string.IsNullOrWhiteSpace(request.FieldId))
            yield return "FieldId is required.";
        if (request.SlotNumber < 1 || request.SlotNumber > 12)
            yield return "SlotNumber must be between 1 and 12.";
        if (!Guid.TryParse(request.FieldId, out _))
            yield return "FieldId must be a valid GUID.";
        if (!ValidTypes.Contains(request.FruitType.ToLowerInvariant()))
            yield return $"Invalid fruit type '{request.FruitType}'.";
    }
}
