namespace Fructus.Domain.Interfaces;

public interface IFruitSaleVolumeRepository
{
    Task<Dictionary<string, int>> GetAllVolumesAsync(CancellationToken ct = default);
    Task IncrementAsync(string fruitType, int amount, CancellationToken ct = default);
}
