using Fructus.Application.Commands;
using Fructus.Application.Strategies;
using Fructus.Infrastructure.Services;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fructus.Api.Controllers;

/// <summary>
/// Debug endpoints — тільки для демо/тестування, не для продакшн.
/// </summary>
[ApiController]
[Route("api/debug")]
[Authorize]
public class DebugController(IMediator mediator, VirtualClock clock) : ControllerBase
{
    /// <summary>
    /// Прискорює час росту всіх дерев у полі — переміщує PlantedAt назад.
    /// POST /api/debug/fields/{fieldId}/accelerate-time?minutesBack=120
    /// </summary>
    [HttpPost("fields/{fieldId}/accelerate-time")]
    public async Task<IActionResult> AccelerateTime(
        string fieldId,
        [FromQuery] int minutesBack = 120,
        CancellationToken ct = default)
    {
        var result = await mediator.Send(new AccelerateTimeCommand(fieldId, minutesBack), ct);
        return Ok(new
        {
            message = $"✅ Перенесено час {result.TreesAffected} дерев на -{result.MinutesBack} хвилин назад",
            result.TreesAffected,
            result.MinutesBack,
        });
    }

    /// <summary>
    /// Просуває віртуальний годинник вперед на вказану кількість хвилин.
    /// Викликати один раз після accelerate-time для всіх полів.
    /// POST /api/debug/advance-clock?minutesBack=120
    /// </summary>
    [HttpPost("advance-clock")]
    public IActionResult AdvanceClock([FromQuery] int minutesBack = 120)
    {
        clock.Advance(minutesBack);
        return Ok(new { message = $"✅ Годинник просунуто на {minutesBack} хвилин" });
    }

    /// <summary>
    /// Негайно змінює базові ціни — симулює наступний годинний тік.
    /// POST /api/debug/fluctuate-prices
    /// </summary>
    [HttpPost("fluctuate-prices")]
    public IActionResult FluctuatePrices()
    {
        FruitBasePrices.Randomize(Random.Shared, 0.80m, 1.20m);
        return Ok(new
        {
            message = "✅ Ціни оновлено",
            prices = FruitBasePrices.GetAll(),
        });
    }
}
