namespace Fructus.Domain.Entities;

public class FruitSaleVolume
{
    public int Id { get; set; }
    public string FruitType { get; set; } = default!;
    public int TotalSold { get; set; }
    public DateTime LastUpdatedAt { get; set; } = DateTime.UtcNow;
}
