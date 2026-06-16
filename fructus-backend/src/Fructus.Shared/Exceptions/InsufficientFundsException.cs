namespace Fructus.Shared.Exceptions;

public class InsufficientFundsException : DomainException
{
    public InsufficientFundsException(decimal required, decimal available)
        : base($"Not enough coins. You need {required} but only have {(int)available}.") { }
}
