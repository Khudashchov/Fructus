using Fructus.Shared.Exceptions;

namespace Fructus.Domain.Entities;

public class Orchard : AggregateRoot
{
    public Guid Id { get; private set; }
    public string OwnerName { get; private set; } = default!;
    public decimal Coins { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private readonly List<Field> _fields = [];
    public IReadOnlyCollection<Field> Fields => _fields.AsReadOnly();

    public WarehouseState Warehouse { get; private set; } = default!;

    private Orchard() { }

    public static Orchard Create(string ownerName, decimal startingCoins = 150m)
    {
        var orchard = new Orchard
        {
            Id = Guid.NewGuid(),
            OwnerName = ownerName,
            Coins = startingCoins,
            CreatedAt = DateTime.UtcNow
        };
        orchard.Warehouse = WarehouseState.CreateFor(orchard.Id);
        return orchard;
    }

    public static Orchard CreateWithId(Guid id, string ownerName, decimal startingCoins = 150m)
    {
        var orchard = new Orchard
        {
            Id = id,
            OwnerName = ownerName,
            Coins = startingCoins,
            CreatedAt = DateTime.UtcNow
        };
        orchard.Warehouse = WarehouseState.CreateFor(orchard.Id);
        return orchard;
    }

    public Field AddField(string name)
    {
        var field = Field.Create(Id, name);
        _fields.Add(field);
        return field;
    }

    public void AddCoins(decimal amount)
    {
        if (amount <= 0) throw new BusinessRuleViolationException("Coin amount must be positive.");
        Coins += amount;
    }

    public void SpendCoins(decimal amount)
    {
        if (amount > Coins) throw new InsufficientFundsException(amount, Coins);
        Coins -= amount;
    }

    public void AddToWarehouse(string fruitType, int amount) => Warehouse.Add(fruitType, amount);

    public void DeductFromWarehouse(string fruitType, int amount) => Warehouse.Deduct(fruitType, amount);
}