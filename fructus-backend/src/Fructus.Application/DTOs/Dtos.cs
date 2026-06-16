namespace Fructus.Application.DTOs;

// ── Response DTOs (mapping domain → API response) ─────────────────────────────

public record FruitTreeDto(
    string Id,
    string FruitType,
    DateTime PlantedAt,
    string GrowthStage,
    int FruitsProduced
);

public record TreeSlotDto(
    int Id,
    int SlotNumber,
    FruitTreeDto? Tree
);

public record FieldDto(
    string Id,
    string Name,
    IReadOnlyCollection<TreeSlotDto> Slots
);

public record WarehouseDto(Dictionary<string, int> Stock);

public record GameStateDto(
    IReadOnlyCollection<FieldDto> Fields,
    Dictionary<string, int> Warehouse,
    decimal Coins
);

public record HarvestResultDto(int Harvested, string FruitType);

public record SellResultDto(int Sold, decimal Earned);

public record MarketListingDto(
    int Id,
    string FruitType,
    int Quantity,
    decimal PricePerUnit,
    string SellerName,
    DateTime CreatedAt
);

public record MarketPricesDto(Dictionary<string, decimal> Prices, DateTime NextUpdateAt);

public record TransactionResultDto(
    int Id,
    int ListingId,
    string FruitType,
    string BuyerName,
    int QuantityBought,
    decimal TotalPrice,
    DateTime CreatedAt
);

public record GameConfigDto(decimal FieldPrice, decimal PlantCost);

public record PlantTreeRequest(string FruitType, decimal ExtraCost = 0m);
public record BuyFieldRequest(string Name);
public record SellFruitsRequest(string FruitType, int Amount);
public record CreateListingRequest(
    string FruitType,
    int Quantity,
    decimal PricePerUnit,
    string SellerName,
    bool UseDynamicPricing = false
);
public record BuyListingRequest(int ListingId, int Quantity, string BuyerName);