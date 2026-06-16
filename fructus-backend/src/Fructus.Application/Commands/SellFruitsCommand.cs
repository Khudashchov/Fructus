using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Commands;

public record SellFruitsCommand(string FruitType, int Amount) : IRequest<SellResultDto>;