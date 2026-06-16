using Fructus.Application.Commands;
using Fructus.Application.DTOs;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fructus.Api.Controllers;

[ApiController]
[Route("api/market")]
[Authorize]
public class MarketController(IMediator mediator) : ControllerBase
{
    // GET /api/market/listings
    [HttpGet("listings")]
    [ProducesResponseType<IReadOnlyCollection<MarketListingDto>>(200)]
    public async Task<IActionResult> GetListings(CancellationToken ct)
    {
        var result = await mediator.Send(new GetMarketListingsQuery(), ct);
        return Ok(result);
    }

    // GET /api/market/prices
    [HttpGet("prices")]
    [ProducesResponseType<MarketPricesDto>(200)]
    public async Task<IActionResult> GetPrices(CancellationToken ct)
    {
        var result = await mediator.Send(new GetMarketPricesQuery(), ct);
        return Ok(result);
    }

    // POST /api/market/listings
    [HttpPost("listings")]
    [ProducesResponseType<MarketListingDto>(201)]
    public async Task<IActionResult> CreateListing(
        [FromBody] CreateListingRequest body,
        CancellationToken ct)
    {
        var result = await mediator.Send(new CreateListingCommand(
            body.FruitType,
            body.Quantity,
            body.PricePerUnit,
            body.SellerName,
            body.UseDynamicPricing), ct);

        return CreatedAtAction(nameof(GetListings), result);
    }

    // POST /api/market/buy
    [HttpPost("buy")]
    [ProducesResponseType<TransactionResultDto>(200)]
    public async Task<IActionResult> Buy(
        [FromBody] BuyListingRequest body,
        CancellationToken ct)
    {
        var result = await mediator.Send(
            new BuyListingCommand(body.ListingId, body.Quantity, body.BuyerName), ct);
        return Ok(result);
    }
}
