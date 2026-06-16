using Fructus.Domain.Entities;

namespace Fructus.Domain.Factories;


public interface IFieldFactory
{
    Field CreateField(Guid orchardId, string name);
}

public class StandardFieldFactory : IFieldFactory
{
    public Field CreateField(Guid orchardId, string name)
    {
        return Field.Create(orchardId, name);
    }
}

public class PremiumFieldFactory : IFieldFactory
{
    public Field CreateField(Guid orchardId, string name)
    {
        return Field.Create(orchardId, name);
    }
}

public interface IFieldFactorySelector
{
    IFieldFactory GetFactory(string fieldTier);
}

public class FieldFactorySelector : IFieldFactorySelector
{
    private readonly StandardFieldFactory _standard = new();
    private readonly PremiumFieldFactory _premium = new();

    public IFieldFactory GetFactory(string fieldTier) => fieldTier switch
    {
        "premium" => _premium,
        _ => _standard
    };
}
