using Fructus.Domain.Entities;

namespace Fructus.Domain.Builders;

public class MarketListingBuilder
{
    private string _fruitType = string.Empty;
    private int _quantity;
    private decimal _pricePerUnit;
    private string _sellerName = string.Empty;
    private bool _isActive = true;
    private DateTime _createdAt = DateTime.UtcNow;

    public MarketListingBuilder WithFruitType(string fruitType)
    {
        _fruitType = char.ToUpper(fruitType[0]) + fruitType[1..].ToLower();
        return this;
    }

    public MarketListingBuilder WithQuantity(int quantity)
    {
        _quantity = quantity;
        return this;
    }

    public MarketListingBuilder WithPricePerUnit(decimal price)
    {
        _pricePerUnit = price;
        return this;
    }

    public MarketListingBuilder WithSeller(string sellerName)
    {
        _sellerName = sellerName;
        return this;
    }

    public MarketListingBuilder AsActive(bool active = true)
    {
        _isActive = active;
        return this;
    }

    public MarketListingBuilder CreatedAt(DateTime createdAt)
    {
        _createdAt = createdAt;
        return this;
    }

    public MarketListing Build()
    {
        if (string.IsNullOrWhiteSpace(_fruitType))
            throw new InvalidOperationException("FruitType is required.");
        if (_quantity <= 0)
            throw new InvalidOperationException("Quantity must be positive.");
        if (_pricePerUnit <= 0)
            throw new InvalidOperationException("PricePerUnit must be positive.");
        if (string.IsNullOrWhiteSpace(_sellerName))
            throw new InvalidOperationException("SellerName is required.");

        return new MarketListing
        {
            FruitType = _fruitType,
            Quantity = _quantity,
            PricePerUnit = _pricePerUnit,
            SellerName = _sellerName,
            IsActive = _isActive,
            CreatedAt = _createdAt
        };
    }
}
