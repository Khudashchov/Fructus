namespace Fructus.Domain.Events;

public abstract class DomainEvent
{
    public Guid Id { get; } = Guid.NewGuid();
    public DateTime OccurredAt { get; } = DateTime.UtcNow;
}

public sealed class TreePlantedEvent : DomainEvent
{
    public Guid FieldId { get; init; }
    public int SlotId { get; init; }
    public string FruitType { get; init; } = default!;
    public Guid TreeId { get; init; }
}

public sealed class FruitHarvestedEvent : DomainEvent
{
    public Guid FieldId { get; init; }
    public int SlotId { get; init; }
    public Guid TreeId { get; init; }
    public string FruitType { get; init; } = default!;
    public int Amount { get; init; }
}

public sealed class FruitSoldEvent : DomainEvent
{
    public string FruitType { get; init; } = default!;
    public int Quantity { get; init; }
    public decimal TotalCoins { get; init; }
}

public sealed class MarketListingCreatedEvent : DomainEvent
{
    public int ListingId { get; init; }
    public string FruitType { get; init; } = default!;
    public int Quantity { get; init; }
    public decimal PricePerUnit { get; init; }
}

public sealed class MarketPurchaseEvent : DomainEvent
{
    public int TransactionId { get; init; }
    public string BuyerName { get; init; } = default!;
    public string FruitType { get; init; } = default!;
    public int Quantity { get; init; }
    public decimal TotalPrice { get; init; }
}

public sealed class TreeRemovedEvent : DomainEvent
{
    public Guid FieldId { get; init; }
    public int SlotId { get; init; }
    public Guid TreeId { get; init; }
}
