using Fructus.Shared.Exceptions;
using MediatR;
using Microsoft.Extensions.Logging;

namespace Fructus.Application.Handlers;

public abstract class BaseRetryHandler<TRequest, TResponse>(ILogger logger)
    : IRequestHandler<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    protected virtual int MaxRetries => 3;
    protected virtual int RetryDelayMs => 50;

    public async Task<TResponse> Handle(TRequest request, CancellationToken ct)
    {
        for (int attempt = 1; attempt <= MaxRetries; attempt++)
        {
            try
            {
                return await ExecuteAsync(request, ct);
            }
            catch (ConcurrencyException) when (attempt < MaxRetries)
            {
                logger.LogWarning(
                    "Concurrency conflict on attempt {Attempt}/{Max} for {Request}. Retrying...",
                    attempt, MaxRetries, typeof(TRequest).Name);

                await Task.Delay(RetryDelayMs * attempt, ct);
            }
        }

        return await ExecuteAsync(request, ct);
    }

    protected abstract Task<TResponse> ExecuteAsync(TRequest request, CancellationToken ct);
}
