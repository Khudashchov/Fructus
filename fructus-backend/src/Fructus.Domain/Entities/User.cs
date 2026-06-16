namespace Fructus.Domain.Entities;

public class User
{
    public Guid Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public Guid OrchardId { get; set; }
    public Orchard Orchard { get; set; } = default!;
}