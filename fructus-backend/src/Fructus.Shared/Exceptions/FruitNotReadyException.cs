namespace Fructus.Shared.Exceptions;

/// <summary>
/// Кидається коли гравець намагається зібрати плоди, які ще не дозріли.
/// Обробляється middleware як 422 Unprocessable Content — дружнє повідомлення для UI.
/// </summary>
public class FruitNotReadyException(string message) : Exception(message);
