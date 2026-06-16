using Fructus.Application.Commands;
using Fructus.Application.Decorators;

namespace Fructus.Application.Validators;

public class CreateListingCommandValidator : IValidator<CreateListingCommand>
{
    public IEnumerable<string> Validate(CreateListingCommand request)
    {
        if (string.IsNullOrWhiteSpace(request.FruitType))
            yield return "FruitType is required.";
        if (request.Quantity <= 0)
            yield return "Quantity must be positive.";
        if (request.PricePerUnit < 0)
            yield return "PricePerUnit cannot be negative.";
        if (string.IsNullOrWhiteSpace(request.SellerName))
            yield return "SellerName is required.";
    }
}
