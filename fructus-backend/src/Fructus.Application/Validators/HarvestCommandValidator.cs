using Fructus.Application.Commands;
using Fructus.Application.Decorators;

namespace Fructus.Application.Validators;

public class HarvestCommandValidator : IValidator<HarvestCommand>
{
    public IEnumerable<string> Validate(HarvestCommand request)
    {
        if (string.IsNullOrWhiteSpace(request.FieldId))
            yield return "FieldId is required.";
        if (request.SlotNumber < 1 || request.SlotNumber > 12)
            yield return "SlotNumber must be between 1 and 12.";
        if (!Guid.TryParse(request.FieldId, out _))
            yield return "FieldId must be a valid GUID.";
    }
}
