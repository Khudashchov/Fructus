namespace Fructus.Shared.Exceptions;

public class NotFoundException : DomainException
{
    public NotFoundException(string resource, object id)
        : base($"{resource} not found.") { }
}
