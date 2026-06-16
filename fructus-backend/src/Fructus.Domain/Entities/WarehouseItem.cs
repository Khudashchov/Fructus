namespace Fructus.Domain.Entities;

public class WarehouseItem
{
    public Guid Id { get; set; }
    public Guid WarehouseId { get; set; }
    public string FruitType { get; set; } = default!;
    public int Quantity { get; set; }
}
