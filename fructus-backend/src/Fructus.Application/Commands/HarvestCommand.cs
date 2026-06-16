using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Commands;

public record HarvestCommand(string FieldId, int SlotNumber) : IRequest<HarvestResultDto>;
