namespace Fructus.Application.Strategies;

// Strategy pattern 
public interface IPricingStrategy
{
    decimal CalculatePrice(string fruitType, int quantity, decimal basePrice);
    string StrategyName { get; }
}

public class FixedPricingStrategy : IPricingStrategy
{
    public string StrategyName => "fixed";

    public decimal CalculatePrice(string fruitType, int quantity, decimal basePrice)
        => basePrice;
}

public class DynamicPricingStrategy(ISaleVolumeReader saleVolumeReader) : IPricingStrategy
{
    public string StrategyName => "dynamic";

    public decimal CalculatePrice(string fruitType, int quantity, decimal basePrice)
    {
        var totalSold = saleVolumeReader.GetTotalSold(fruitType);
        var steps = totalSold / 50;
        var discount = Math.Min(steps * 0.05m, 0.50m);
        return Math.Round(basePrice * (1m - discount), 2);
    }
}

public class BulkDiscountPricingStrategy : IPricingStrategy
{
    public string StrategyName => "bulk";

    public decimal CalculatePrice(string fruitType, int quantity, decimal basePrice)
    {
        var discount = quantity switch
        {
            >= 50 => 0.70m,
            >= 20 => 0.80m,
            >= 10 => 0.90m,
            _ => 1.0m
        };
        return Math.Round(basePrice * discount, 2);
    }
}

// ── Context: вибирає та застосовує стратегію ─────────────────────────────────
public class PricingContext(IEnumerable<IPricingStrategy> strategies)
{
    private readonly Dictionary<string, IPricingStrategy> _strategies =
        strategies.ToDictionary(s => s.StrategyName);

    public decimal GetPrice(string strategyName, string fruitType, int quantity, decimal basePrice)
    {
        var strategy = _strategies.GetValueOrDefault(strategyName)
            ?? _strategies["fixed"];
        return strategy.CalculatePrice(fruitType, quantity, basePrice);
    }
}

public static class FruitBasePrices
{
    private static readonly Dictionary<string, decimal> _origin = new()
    {
        ["apple"]  = 5m,
        ["cherry"] = 8m,
        ["orange"] = 6m,
        ["pear"]   = 7m,
        ["peach"]  = 9m,
        ["lemon"]  = 4m,
    };

    private static readonly Dictionary<string, decimal> Prices =
        _origin.ToDictionary(kv => kv.Key, kv => kv.Value);

    public static decimal Get(string fruitType)
        => Prices.GetValueOrDefault(fruitType.ToLower(), 5m);

    public static Dictionary<string, decimal> GetAll() =>
        new(Prices);

    public static void Randomize(Random rng, decimal minFactor = 0.80m, decimal maxFactor = 1.20m)
    {
        foreach (var key in _origin.Keys)
        {
            var factor = minFactor + (decimal)rng.NextDouble() * (maxFactor - minFactor);
            Prices[key] = Math.Round(_origin[key] * factor, 2);
        }
    }
}

public interface IMarketSupplyReader
{
    int GetTotalActiveQuantity(string fruitType);
}

public interface ISaleVolumeReader
{
    int GetTotalSold(string fruitType);
}
