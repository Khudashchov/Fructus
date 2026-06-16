using Fructus.Application.DTOs;
using MediatR;

namespace Fructus.Application.Commands;

public record BuyListingCommand(int ListingId, int Quantity, string BuyerName) : IRequest<TransactionResultDto>;
