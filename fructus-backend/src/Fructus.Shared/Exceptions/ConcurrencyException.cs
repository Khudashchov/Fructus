namespace Fructus.Shared.Exceptions;

public class ConcurrencyException : DomainException
{
    public ConcurrencyException(string message, Exception inner)
        : base(message) { }
}
