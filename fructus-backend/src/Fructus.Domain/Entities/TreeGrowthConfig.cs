namespace Fructus.Domain.Entities;

public record TreeGrowthConfig(
    double SeedMinutes,
    double SproutMinutes,
    double SaplingMinutes,
    double YoungMinutes,
    double MatureMinutes,
    double FruitingMinutes,
    double RegenMinutes,
    int MaxFruits
);
