using Fructus.Application.Abstractions;
using Fructus.Application.Configuration;
using Fructus.Domain.Entities;
using Fructus.Domain.Interfaces;
using Fructus.Shared.Exceptions;
using Microsoft.Extensions.Options;

namespace Fructus.Application.Services;

public class UserOrchardService(
    ICurrentUserContext currentUser,
    IUnitOfWork uow,
    IOptions<GameOptions> gameOptions)
{
    public async Task<Orchard> GetOrCreateAsync(CancellationToken ct)
    {
        // JWT contains OrchardId as NameIdentifier claim → look up by ID directly
        if (!Guid.TryParse(currentUser.UserId, out var orchardId))
            throw new UnauthorizedAccessException("Invalid user identifier in token.");

        var orchard = await uow.Orchards.GetByIdAsync(orchardId, ct);
        if (orchard is not null) return orchard;

        // Fallback: orchard doesn't exist yet (shouldn't happen normally, but guard just in case)
        var options = gameOptions.Value;
        var created = Orchard.CreateWithId(orchardId, currentUser.UserId, options.StartingCoins);
        created.AddField("Весняний сад");
        await uow.Orchards.AddAsync(created, ct);
        await uow.SaveChangesAsync(ct);
        return created;
    }

    public async Task<Field> GetOwnedFieldAsync(string fieldId, CancellationToken ct)
    {
        if (!Guid.TryParse(fieldId, out var parsedFieldId))
            throw new BusinessRuleViolationException("FieldId must be a valid GUID.");

        var orchard = await GetOrCreateAsync(ct);
        var field = await uow.Fields.GetByIdAsync(parsedFieldId, ct)
            ?? throw new NotFoundException("Field", fieldId);

        if (field.OrchardId != orchard.Id)
            throw new BusinessRuleViolationException("You do not have access to this field.");

        return field;
    }
}
