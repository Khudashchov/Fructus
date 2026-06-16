using Fructus.Domain.Events;
using Microsoft.Extensions.Logging;

namespace Fructus.Application.Observers;

// ── Observer pattern (патерн Спостерігач) ─────────────────────────────────────
// Компоненти підписуються на доменні події та реагують незалежно одне від одного.

public interface IDomainEventObserver<in TEvent> where TEvent : DomainEvent
{
    Task HandleAsync(TEvent @event, CancellationToken ct = default);
}

// ── Event dispatcher (Subject) ─────────────────────────────────────────────────
public interface IDomainEventDispatcher
{
    Task DispatchAsync(IEnumerable<DomainEvent> events, CancellationToken ct = default);
}

public class DomainEventDispatcher(IServiceProvider serviceProvider, ILogger<DomainEventDispatcher> logger)
    : IDomainEventDispatcher
{
    public async Task DispatchAsync(IEnumerable<DomainEvent> events, CancellationToken ct = default)
    {
        foreach (var @event in events)
        {
            logger.LogInformation("Dispatching domain event: {EventType}", @event.GetType().Name);
            var handlerType = typeof(IDomainEventObserver<>).MakeGenericType(@event.GetType());
            var handlers = (IEnumerable<object>?)serviceProvider.GetService(
                typeof(IEnumerable<>).MakeGenericType(handlerType)) ?? [];

            foreach (var handler in handlers)
            {
                var method = handlerType.GetMethod("HandleAsync")!;
                await (Task)method.Invoke(handler, [@event, ct])!;
            }
        }
    }
}

// ── Concrete observers ────────────────────────────────────────────────────────

public class TreePlantedObserver(ILogger<TreePlantedObserver> logger)
    : IDomainEventObserver<TreePlantedEvent>
{
    public Task HandleAsync(TreePlantedEvent @event, CancellationToken ct = default)
    {
        logger.LogInformation(
            "🌱 Tree planted: {FruitType} in field {FieldId}, slot {SlotId}",
            @event.FruitType, @event.FieldId, @event.SlotId);
        return Task.CompletedTask;
    }
}

public class FruitHarvestedObserver(ILogger<FruitHarvestedObserver> logger)
    : IDomainEventObserver<FruitHarvestedEvent>
{
    public Task HandleAsync(FruitHarvestedEvent @event, CancellationToken ct = default)
    {
        logger.LogInformation(
            "🍎 Harvested {Amount} {FruitType} from field {FieldId}, slot {SlotId}",
            @event.Amount, @event.FruitType, @event.FieldId, @event.SlotId);
        return Task.CompletedTask;
    }
}

public class FruitSoldObserver(ILogger<FruitSoldObserver> logger)
    : IDomainEventObserver<FruitSoldEvent>
{
    public Task HandleAsync(FruitSoldEvent @event, CancellationToken ct = default)
    {
        logger.LogInformation(
            "💰 Sold {Quantity} {FruitType} for {TotalCoins} coins",
            @event.Quantity, @event.FruitType, @event.TotalCoins);
        return Task.CompletedTask;
    }
}

public class MarketListingCreatedObserver(ILogger<MarketListingCreatedObserver> logger)
    : IDomainEventObserver<MarketListingCreatedEvent>
{
    public Task HandleAsync(MarketListingCreatedEvent @event, CancellationToken ct = default)
    {
        logger.LogInformation(
            "📋 New market listing #{Id}: {Qty} {FruitType} @ {Price}/unit",
            @event.ListingId, @event.Quantity, @event.FruitType, @event.PricePerUnit);
        return Task.CompletedTask;
    }
}

public class MarketPurchaseObserver(ILogger<MarketPurchaseObserver> logger)
    : IDomainEventObserver<MarketPurchaseEvent>
{
    public Task HandleAsync(MarketPurchaseEvent @event, CancellationToken ct = default)
    {
        logger.LogInformation(
            "🛒 {Buyer} bought {Qty} {FruitType} for {Total} coins (tx #{Id})",
            @event.BuyerName, @event.Quantity, @event.FruitType, @event.TotalPrice, @event.TransactionId);
        return Task.CompletedTask;
    }
}
