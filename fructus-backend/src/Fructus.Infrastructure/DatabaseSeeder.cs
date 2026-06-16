using Fructus.Application.Configuration;
using Fructus.Domain.Entities;
using Fructus.Domain.Enums;
using Fructus.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Fructus.Infrastructure;

public class DatabaseSeeder(
    FructusDbContext db,
    ILogger<DatabaseSeeder> logger,
    IOptions<GameOptions> gameOptions,
    IOptions<SeederOptions> seederOptions)
{
    public async Task SeedAsync()
    {
        await db.Database.MigrateAsync();

        var username = seederOptions.Value.DemoUsername;

        if (await db.Users.AnyAsync(u => u.Username == username))
        {
            logger.LogInformation("Demo account '{Username}' already exists, skipping seed.", username);
            return;
        }

        logger.LogInformation("Seeding demo account '{Username}'...", username);

        var orchard = Orchard.Create(username, gameOptions.Value.StartingCoins * 3);

        var field1 = orchard.AddField("Весняний сад");
        var field2 = orchard.AddField("Сонячна галявина");

        PlantFruiting(field1, 1, FruitType.Apple);
        PlantFruiting(field1, 2, FruitType.Cherry);
        PlantFruiting(field1, 3, FruitType.Orange);
        PlantFruiting(field1, 4, FruitType.Pear);
        PlantFruiting(field1, 5, FruitType.Peach);
        PlantFruiting(field1, 6, FruitType.Lemon);

        PlantFruiting(field2, 1, FruitType.Lemon);
        PlantFruiting(field2, 2, FruitType.Peach);

        orchard.AddToWarehouse("apple",  25);
        orchard.AddToWarehouse("cherry", 12);
        orchard.AddToWarehouse("orange", 50);
        orchard.AddToWarehouse("pear",    5);
        orchard.AddToWarehouse("peach",   3);
        SyncWarehouseItems(orchard);

        db.Users.Add(new User
        {
            Id = Guid.NewGuid(),
            Username = username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(seederOptions.Value.DemoPassword),
            CreatedAt = DateTime.UtcNow,
            OrchardId = orchard.Id,
            Orchard = orchard,
        });

        await db.SaveChangesAsync();
        logger.LogInformation("Demo account seeded successfully.");
    }

    private static void PlantFruiting(Field field, int slot, FruitType type)
    {
        var cfg = TreeGrowthConfigs.Get(type);
        var tree = field.Slots.First(s => s.SlotNumber == slot).PlantTree(type);
        tree.BackdatePlanting(DateTime.UtcNow.AddMinutes(-(cfg.FruitingMinutes + 5)));
        tree.UpdateGrowth();
    }

    private static void SyncWarehouseItems(Orchard orchard)
    {
        orchard.Warehouse.Items.Clear();
        foreach (var (fruit, qty) in orchard.Warehouse.ToDictionary())
        {
            orchard.Warehouse.Items.Add(new WarehouseItem
            {
                Id = Guid.NewGuid(),
                WarehouseId = orchard.Warehouse.Id,
                FruitType = fruit,
                Quantity = qty,
            });
        }
    }
}
