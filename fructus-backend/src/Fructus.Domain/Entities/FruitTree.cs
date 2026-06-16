using Fructus.Domain.Enums;
using Fructus.Shared.Exceptions;

namespace Fructus.Domain.Entities;

public class FruitTree
{
    public Guid Id { get; private set; }
    public FruitType FruitType { get; private set; }
    public DateTime PlantedAt { get; private set; }
    public int FruitsProduced { get; private set; }
    public DateTime? LastHarvestedAt { get; private set; }
    public TreeGrowthStage GrowthStage { get; private set; } = TreeGrowthStage.Seed;

    private FruitTree() { }

    public static FruitTree Create(FruitType fruitType)
    {
        return new FruitTree
        {
            Id = Guid.NewGuid(),
            FruitType = fruitType,
            PlantedAt = DateTime.UtcNow,
            FruitsProduced = 0,
            LastHarvestedAt = null,
        };
    }

    public void UpdateGrowth()
    {
        var cfg = TreeGrowthConfigs.Get(FruitType);
        var minutes = (DateTime.UtcNow - PlantedAt).TotalMinutes;

        GrowthStage = minutes switch
        {
            var m when m < cfg.SeedMinutes => TreeGrowthStage.Seed,
            var m when m < cfg.SproutMinutes => TreeGrowthStage.Sprout,
            var m when m < cfg.SaplingMinutes => TreeGrowthStage.Sapling,
            var m when m < cfg.YoungMinutes => TreeGrowthStage.Young,
            var m when m < cfg.MatureMinutes => TreeGrowthStage.Mature,
            _ => TreeGrowthStage.Fruiting
        };

        if (GrowthStage == TreeGrowthStage.Fruiting)
        {
            var regenBase = LastHarvestedAt ?? PlantedAt.AddMinutes(cfg.FruitingMinutes);
            var minutesSinceHarvest = Math.Max(0, (DateTime.UtcNow - regenBase).TotalMinutes);
            var regenProgress = minutesSinceHarvest / cfg.RegenMinutes;
            FruitsProduced = (int)Math.Min(cfg.MaxFruits, regenProgress * cfg.MaxFruits);
        }

    }

    public void BackdatePlanting(DateTime plantedAt)
    {
        PlantedAt = plantedAt;
    }

    public int Harvest()
    {
        if (GrowthStage != TreeGrowthStage.Fruiting)
            throw new BusinessRuleViolationException("Tree is not fruiting yet.");

        var harvested = FruitsProduced;
        FruitsProduced = 0;
        LastHarvestedAt = DateTime.UtcNow;
        return harvested;
    }
}
