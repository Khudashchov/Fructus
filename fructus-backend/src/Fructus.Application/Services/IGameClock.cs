namespace Fructus.Application.Services;

/// <summary>
/// Абстракція ігрового годинника з підтримкою демо-прискорення.
/// </summary>
public interface IGameClock
{
    DateTime UtcNow { get; }
    DateTime GetRealNextUpdate();
    int Advance(int minutes);
    void ResetToNextHour();
    void ResetCycle();
}