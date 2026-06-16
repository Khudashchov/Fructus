using Fructus.Application.Commands;
using Fructus.Application.Decorators;

namespace Fructus.Application.Validators;

public class SellFruitsCommandValidator : IValidator<SellFruitsCommand>
{
    public IEnumerable<string> Validate(SellFruitsCommand request)
    {
        if (string.IsNullOrWhiteSpace(request.FruitType))
            yield return "FruitType is required.";
        if (request.Amount <= 0)
            yield return "Amount must be positive.";
    }
}
