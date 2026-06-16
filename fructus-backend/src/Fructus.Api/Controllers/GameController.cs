using Fructus.Application.DTOs;
using Fructus.Application.Facades;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fructus.Api.Controllers;

[ApiController]
[Route("api/game")]
[Authorize]
public class GameController(IGameFacade game) : ControllerBase
{
    // GET /api/game/state
    [HttpGet("state")]
    [ProducesResponseType<GameStateDto>(200)]
    public async Task<IActionResult> GetState(CancellationToken ct)
        => Ok(await game.GetStateAsync(ct));

    // GET /api/game/config
    [HttpGet("config")]
    [ProducesResponseType<GameConfigDto>(200)]
    public async Task<IActionResult> GetConfig(CancellationToken ct)
        => Ok(await game.GetConfigAsync(ct));

    // POST /api/game/fields/{fieldId}/slots/{slotNumber}/plant
    [HttpPost("fields/{fieldId}/slots/{slotNumber}/plant")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> Plant(
        string fieldId,
        int slotNumber,
        [FromBody] PlantTreeRequest body,
        CancellationToken ct)
    {
        await game.PlantTreeAsync(fieldId, slotNumber, body.FruitType, body.ExtraCost, ct);
        return NoContent();
    }

    // DELETE /api/game/fields/{fieldId}/slots/{slotNumber}/tree
    [HttpDelete("fields/{fieldId}/slots/{slotNumber}/tree")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> RemoveTree(
        string fieldId,
        int slotNumber,
        CancellationToken ct)
    {
        await game.RemoveTreeAsync(fieldId, slotNumber, ct);
        return NoContent();
    }

    // POST /api/game/fields/{fieldId}/slots/{slotNumber}/harvest
    [HttpPost("fields/{fieldId}/slots/{slotNumber}/harvest")]
    [ProducesResponseType<HarvestResultDto>(200)]
    public async Task<IActionResult> Harvest(
        string fieldId,
        int slotNumber,
        CancellationToken ct)
        => Ok(await game.HarvestAsync(fieldId, slotNumber, ct));

    // POST /api/game/warehouse/sell
    [HttpPost("warehouse/sell")]
    [ProducesResponseType<SellResultDto>(200)]
    public async Task<IActionResult> SellFruits(
        [FromBody] SellFruitsRequest body,
        CancellationToken ct)
        => Ok(await game.SellFruitsAsync(body.FruitType, body.Amount, ct));

    // POST /api/game/fields/buy
    [HttpPost("fields/buy")]
    [ProducesResponseType<FieldDto>(201)]
    public async Task<IActionResult> BuyField(
        [FromBody] BuyFieldRequest body,
        CancellationToken ct)
    {
        var field = await game.BuyFieldAsync(body.Name, ct);
        return CreatedAtAction(nameof(GetState), field);
    }

}
