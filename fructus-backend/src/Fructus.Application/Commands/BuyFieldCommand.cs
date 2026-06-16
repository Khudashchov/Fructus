using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Commands;

public record BuyFieldCommand(string Name) : IRequest<FieldDto>;
