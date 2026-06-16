using Fructus.Application.Strategies;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Fructus.Infrastructure.Services;

/// <summary>
/// Background service: щогодини змінює базові ціни на ±20%
/// та застосовує природне відновлення попиту.
///
/// Логіка відновлення:
///   Якщо фрукт не продавався > N годин — TotalSold зменшується на decay%,
///   симулюючи зростання попиту (і відповідно ціни) після паузи.
///   Наприклад: не продавали яблука 12 год → TotalSold -30% → ціна підіймається.
/// </summary>
public class HourlyPriceFluctuationService(
    ILogger<HourlyPriceFluctuationService> logger,
    IServiceScopeFactory scopeFactory,
    VirtualClock clock)
    : BackgroundService
{
    private const int RecoveryAfterHours = 3;
    private const double DecayPercentPerHour = 0.15;
    private static readonly Random _rng = Random.Shared;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            if (DateTime.UtcNow >= clock.GetRealNextUpdate())
            {
                try 
                {
                    await TickAsync(stoppingToken);
                    clock.ResetToNextHour();
                }
                catch (Exception ex)
                {
                    logger.LogError(ex, "Помилка під час фонового оновлення цін.");
                }
            }

            await Task.Delay(1000, stoppingToken);
        }
    }

    private async Task TickAsync(CancellationToken ct)
    {
        FruitBasePrices.Randomize(_rng, 0.80m, 1.20m);

        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<FructusDbContext>();
        
        var now = DateTime.UtcNow;
        var volumes = await db.FruitSaleVolumes.ToListAsync(ct);

        foreach (var vol in volumes)
        {
            var hoursSinceLastUpdate = (now - vol.LastUpdatedAt).TotalHours;
            if (hoursSinceLastUpdate < RecoveryAfterHours) continue;

            var hoursOverThreshold = hoursSinceLastUpdate - RecoveryAfterHours;
            var decayFactor = Math.Pow(1.0 - DecayPercentPerHour, hoursOverThreshold);
            vol.TotalSold = (int)Math.Floor(vol.TotalSold * decayFactor);
            vol.LastUpdatedAt = now;
        }

        await db.SaveChangesAsync(ct);
        logger.LogInformation("Ціни успішно оновлено за графіком.");
    }
}