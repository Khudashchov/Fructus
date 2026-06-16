namespace Fructus.Application.Configuration;

public class GameOptions
{
    public const string SectionName = "Game";

    public decimal FieldCost { get; init; } = 1000m;
    public decimal PlantCost { get; init; } = 10m;
    public decimal StartingCoins { get; init; } = 150m;
}

public class SeederOptions
{
    public const string SectionName = "Seeder";

    public string DemoUsername { get; init; } = "demo";
    public string DemoPassword { get; init; } = "demo";
}
