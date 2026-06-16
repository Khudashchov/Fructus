using Fructus.Application.Services;

namespace Fructus.Infrastructure.Services;

/// <summary>
/// Зберігає скільки секунд було "вкрадено" у поточного годинного циклу.
/// При прискоренні — збільшуємо stolen. Коли stolen >= залишок до кінця години — переходимо
/// на наступну годину, скидаємо stolen до залишку, і так далі.
///
/// GetRealNextUpdate() повертає DateTime в реальному часі — клієнт порівнює з Date.now().
/// </summary>
public class VirtualClock : IGameClock
{
    private DateTime _nextUpdateUtc;
    private readonly object _lock = new();

    public VirtualClock()
    {
        ResetToNextHour();
    }

    public DateTime UtcNow => DateTime.UtcNow;

    public DateTime GetRealNextUpdate()
    {
        lock (_lock) return _nextUpdateUtc;
    }

    public int Advance(int minutes)
    {
        lock (_lock)
        {
            _nextUpdateUtc = _nextUpdateUtc.AddMinutes(-minutes);
            
            var now = DateTime.UtcNow;
            int cycles = 0;

            while (_nextUpdateUtc <= now)
            {
                _nextUpdateUtc = _nextUpdateUtc.AddHours(1);
                cycles++;
            }
            return cycles;
        }
    }

    public void ResetToNextHour()
    {
        lock (_lock)
        {
            var now = DateTime.UtcNow;
            _nextUpdateUtc = new DateTime(now.Year, now.Month, now.Day, now.Hour, 0, 0, DateTimeKind.Utc).AddHours(1);
        }
    }

    public void ResetCycle() => ResetToNextHour();
}