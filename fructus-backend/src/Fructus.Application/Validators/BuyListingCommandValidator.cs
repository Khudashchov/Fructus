using Fructus.Application.Commands;
using Fructus.Application.Decorators;

namespace Fructus.Application.Validators;

public class BuyListingCommandValidator : IValidator<BuyListingCommand>
{
    public IEnumerable<string> Validate(BuyListingCommand request)
    {
        if (request.ListingId <= 0)
            yield return "ListingId must be positive.";
        if (request.Quantity <= 0)
            yield return "Quantity must be positive.";
        if (string.IsNullOrWhiteSpace(request.BuyerName))
            yield return "BuyerName is required.";
    }
}
