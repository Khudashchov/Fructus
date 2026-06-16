using Fructus.Shared.Exceptions;

namespace Fructus.Domain.Entities;

public class WarehouseState
{
    public Guid Id { get; private set; }
    public Guid OrchardId { get; private set; }

    private readonly Dictionary<string, int> _stock = new();
    public IReadOnlyDictionary<string, int> Stock => _stock.AsReadOnly();

    public List<WarehouseItem> Items { get; private set; } = [];

    private WarehouseState() { }

    public static WarehouseState CreateFor(Guid orchardId) => new()
    {
        Id = Guid.NewGuid(),
        OrchardId = orchardId
    };

    public int GetAmount(string fruitType) => _stock.GetValueOrDefault(fruitType.ToLower(), 0);

    public void Add(string fruitType, int amount)
    {
        var key = fruitType.ToLower();
        _stock.TryGetValue(key, out var current);
        _stock[key] = current + amount;
    }

    public void Deduct(string fruitType, int amount)
    {
        var key = fruitType.ToLower();
        var current = GetAmount(key);
        if (current < amount)
            throw new BusinessRuleViolationException(
                $"Not enough {fruitType} in warehouse: {current} < {amount}.");
        _stock[key] = current - amount;
    }

    public void SyncFromItems()
    {
        _stock.Clear();
        foreach (var item in Items)
            _stock[item.FruitType.ToLower()] = item.Quantity;
    }

    public Dictionary<string, int> ToDictionary() =>
        _stock.ToDictionary(k => k.Key, v => v.Value);
}
