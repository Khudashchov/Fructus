using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using Fructus.Application.Observers;
using Fructus.Application.Services;
using Fructus.Domain.Entities;
using Fructus.Domain.Events;
using Fructus.Domain.Interfaces;
using Fructus.Shared.Exceptions;
using MediatR;

namespace Fructus.Application.Handlers;

public class BuyListingHandler(
    IUnitOfWork uow,
    UserOrchardService userOrchard,
    IDomainEventDispatcher dispatcher)
    : IRequestHandler<BuyListingCommand, TransactionResultDto>
{
    public async Task<TransactionResultDto> Handle(BuyListingCommand cmd, CancellationToken ct)
    {
        var listing = await uow.MarketListings.GetByIdAsync(cmd.ListingId, ct)
            ?? throw new NotFoundException("MarketListing", cmd.ListingId);

        if (!listing.IsActive || listing.Quantity < cmd.Quantity)
            throw new BusinessRuleViolationException(
                $"Listing #{cmd.ListingId} cannot fulfill {cmd.Quantity} units (available: {listing.Quantity}).");

        var totalPrice = listing.PricePerUnit * cmd.Quantity;
        var orchard = await userOrchard.GetOrCreateAsync(ct);
        orchard.SpendCoins(totalPrice);
        orchard.AddToWarehouse(listing.FruitType, cmd.Quantity);

        listing.Quantity -= cmd.Quantity;
        if (listing.Quantity == 0) listing.IsActive = false;

        var transaction = new MarketTransaction
        {
            ListingId = listing.Id,
            BuyerName = cmd.BuyerName,
            QuantityBought = cmd.Quantity,
            TotalPrice = totalPrice,
            CreatedAt = DateTime.UtcNow,
            Listing = listing
        };

        await uow.MarketListings.UpdateAsync(listing, ct);
        await uow.Orchards.UpdateAsync(orchard, ct);
        var savedTx = await uow.MarketTransactions.AddAsync(transaction, ct);
        await uow.SaveChangesAsync(ct);

        await dispatcher.DispatchAsync([new MarketPurchaseEvent
        {
            TransactionId = savedTx.Id,
            BuyerName = cmd.BuyerName,
            FruitType = listing.FruitType,
            Quantity = cmd.Quantity,
            TotalPrice = totalPrice
        }], ct);

        return new TransactionResultDto(
            savedTx.Id, listing.Id, listing.FruitType,
            cmd.BuyerName, cmd.Quantity, totalPrice, savedTx.CreatedAt);
    }
}
