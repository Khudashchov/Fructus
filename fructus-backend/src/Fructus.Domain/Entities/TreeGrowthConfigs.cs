using Fructus.Domain.Enums;

namespace Fructus.Domain.Entities;

public static class TreeGrowthConfigs
{
    private static readonly Dictionary<FruitType, TreeGrowthConfig> Configs = new()
    {
        [FruitType.Apple] = new(1, 3, 6, 10, 15, 20, 8, 60),
        [FruitType.Cherry] = new(1, 2, 4, 6, 9, 12, 5, 30),
        [FruitType.Orange] = new(1, 3, 7, 12, 18, 25, 10, 50),
        [FruitType.Pear] = new(1, 4, 8, 14, 20, 30, 12, 70),
        [FruitType.Peach] = new(1, 2, 5, 8, 12, 16, 7, 45),
        [FruitType.Lemon] = new(1, 3, 6, 11, 16, 22, 6, 40),
    };

    public static TreeGrowthConfig Get(FruitType type) => Configs[type];
}
