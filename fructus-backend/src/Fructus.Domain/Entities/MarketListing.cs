namespace Fructus.Domain.Entities;

public class MarketListing
{
    public int Id { get; set; }
    public string FruitType { get; set; } = default!;
    public int Quantity { get; set; }
    public decimal PricePerUnit { get; set; }
    public string SellerName { get; set; } = default!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
}
