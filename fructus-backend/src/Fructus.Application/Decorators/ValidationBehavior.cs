using Fructus.Shared.Exceptions;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Fructus.Application.Decorators;

public class ValidationBehavior<TRequest, TResponse>(
    IEnumerable<IValidator<TRequest>> validators,
    ILogger<ValidationBehavior<TRequest, TResponse>> logger)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var errors = validators.SelectMany(v => v.Validate(request)).ToList();
        if (errors.Count > 0)
        {
            logger.LogWarning("Validation failed for {Request}: {Errors}",
                typeof(TRequest).Name, string.Join("; ", errors));
            throw new BusinessRuleViolationException(string.Join("; ", errors));
        }

        return await next();
    }
}
