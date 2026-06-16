using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Fructus.Application.Configuration;
using Fructus.Domain.Entities;
using Fructus.Infrastructure.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Fructus.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    IConfiguration configuration,
    IOptions<GameOptions> gameOptions,
    FructusDbContext db) : ControllerBase
{
    // ── POST /api/auth/register ──────────────────────────────────────────────
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] AuthRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { message = "Нікнейм і пароль обов'язкові" });

        if (request.Username.Trim().Length < 3)
            return BadRequest(new { message = "Нікнейм має бути мінімум 3 символи" });

        if (request.Password.Length < 4)
            return BadRequest(new { message = "Пароль має бути мінімум 4 символи" });

        var exists = await db.Users.AnyAsync(u => u.Username == request.Username.Trim());
        if (exists)
            return BadRequest(new { message = "Цей нікнейм вже зайнятий" });

        var user = CreateUser(request.Username.Trim(), request.Password, isGuest: false);
        db.Users.Add(user);
        await db.SaveChangesAsync();

        return Ok(new { token = CreateToken(user) });
    }

    // ── POST /api/auth/login ─────────────────────────────────────────────────
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] AuthRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new { message = "Заповніть усі поля" });

        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == request.Username.Trim());
        if (user == null || string.IsNullOrEmpty(user.PasswordHash) || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Unauthorized(new { message = "Невірний логін або пароль" });

        return Ok(new { token = CreateToken(user) });
    }

    // ── POST /api/auth/guest ─────────────────────────────────────────────────
    [HttpPost("guest")]
    public async Task<IActionResult> IssueGuestToken()
    {
        var guestName = $"Гість_{Guid.NewGuid().ToString("N")[..6]}";
        var user = CreateUser(guestName, password: null, isGuest: true);
        db.Users.Add(user);
        await db.SaveChangesAsync();

        return Ok(new { token = CreateToken(user), guestId = user.Id });
    }

    // ── POST /api/auth/guest/resume ──────────────────────────────────────────
    // Повертає новий JWT для вже існуючого гостьового акаунту.
    // Якщо гостя з таким ID не знайдено — створює новий.
    [HttpPost("guest/resume")]
    public async Task<IActionResult> ResumeGuestToken([FromBody] GuestResumeRequest request)
    {
        if (request.GuestId != Guid.Empty)
        {
            var existing = await db.Users.FirstOrDefaultAsync(u => u.Id == request.GuestId && string.IsNullOrEmpty(u.PasswordHash));
            if (existing != null)
                return Ok(new { token = CreateToken(existing), guestId = existing.Id });
        }

        // Гостя не знайдено — створюємо нового
        var guestName = $"Гість_{Guid.NewGuid().ToString("N")[..6]}";
        var user = CreateUser(guestName, password: null, isGuest: true);
        db.Users.Add(user);
        await db.SaveChangesAsync();

        return Ok(new { token = CreateToken(user), guestId = user.Id });
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private User CreateUser(string username, string? password, bool isGuest)
    {
        var orchard = Orchard.Create(username, gameOptions.Value.StartingCoins);
        orchard.AddField("Весняний сад");

        return new User
        {
            Id = Guid.NewGuid(),
            Username = username,
            PasswordHash = password != null ? BCrypt.Net.BCrypt.HashPassword(password) : string.Empty,
            CreatedAt = DateTime.UtcNow,
            OrchardId = orchard.Id,
            Orchard = orchard,
        };
    }

    private string CreateToken(User user)
    {
        var jwt = configuration.GetSection("Jwt");
        var signingKey = jwt["SigningKey"] ?? throw new InvalidOperationException("Jwt:SigningKey is missing.");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var now = DateTime.UtcNow;
        var expiresMinutes = int.TryParse(jwt["ExpiresMinutes"], out var v) ? v : 10080;

        var isGuest = string.IsNullOrEmpty(user.PasswordHash);
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.OrchardId.ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.OrchardId.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, isGuest ? "guest" : "player"),
        };

        var token = new JwtSecurityToken(
            issuer: jwt["Issuer"] ?? "Fructus.Api",
            audience: jwt["Audience"] ?? "Fructus.Client",
            claims: claims,
            notBefore: now,
            expires: now.AddMinutes(expiresMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

public record AuthRequest(string Username, string Password);
public record GuestResumeRequest(Guid GuestId);