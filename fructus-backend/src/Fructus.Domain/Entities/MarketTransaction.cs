namespace Fructus.Domain.Entities;

public class MarketTransaction
{
    public int Id { get; set; }
    public int ListingId { get; set; }
    public string BuyerName { get; set; } = default!;
    public int QuantityBought { get; set; }
    public decimal TotalPrice { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public MarketListing Listing { get; set; } = default!;
}
