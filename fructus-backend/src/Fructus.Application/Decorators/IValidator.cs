namespace Fructus.Application.Decorators;

public interface IValidator<in T>
{
    IEnumerable<string> Validate(T request);
}
