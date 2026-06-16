using Fructus.Shared.Exceptions;
using System.Text.Json;

namespace Fructus.Api.Middleware;

public class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext ctx)
    {
        try
        {
            await next(ctx);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await WriteErrorAsync(ctx, ex);
        }
    }

    private static Task WriteErrorAsync(HttpContext ctx, Exception ex)
    {
        ctx.Response.ContentType = "application/json";
        ctx.Response.StatusCode = ex switch
        {
            UnauthorizedAccessException => StatusCodes.Status401Unauthorized,
            NotFoundException => StatusCodes.Status404NotFound,
            FruitNotReadyException => StatusCodes.Status422UnprocessableEntity,
            BusinessRuleViolationException => StatusCodes.Status400BadRequest,
            InsufficientFundsException => StatusCodes.Status402PaymentRequired,
            _ => StatusCodes.Status500InternalServerError
        };

        var payload = JsonSerializer.Serialize(new
        {
            error = ex.Message,
            type = ex.GetType().Name,
            // friendlyMessage виставляємо для FruitNotReadyException щоб фронтенд показував як warning, не error
            severity = ex is FruitNotReadyException ? "warning" : "error"
        });

        return ctx.Response.WriteAsync(payload);
    }
}
