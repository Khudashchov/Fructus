using MediatR;

namespace Fructus.Application.Commands;

public record AccelerateTimeCommand(string FieldId, int MinutesBack) : IRequest<AccelerateTimeResult>;

public record AccelerateTimeResult(int TreesAffected, int MinutesBack);
