namespace DerivadaTech.Domain.Aggregates.Users;

public class User
{
    private User()
    {
    }

    private User(
        Guid id,
        string name,
        string role,
        string email,
        string phone,
        decimal hourlyRate,
        string passwordHash,
        DateTime createdAtUtc)
    {
        Id = id;
        Name = name;
        Role = role;
        Email = email;
        Phone = phone;
        HourlyRate = hourlyRate;
        PasswordHash = passwordHash;
        DeletedAtUtc = null;
        CreatedAtUtc = createdAtUtc;
        UpdatedAtUtc = createdAtUtc;
    }

    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Role { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Phone { get; private set; } = string.Empty;
    public decimal HourlyRate { get; private set; }
    public string PasswordHash { get; private set; } = string.Empty;
    public DateTime? DeletedAtUtc { get; private set; }
    public DateTime CreatedAtUtc { get; private set; }
    public DateTime UpdatedAtUtc { get; private set; }
    public string? RefreshTokenHash { get; private set; }
    public DateTime? RefreshTokenExpiryUtc { get; private set; }

    public static User Create(
        string name,
        string role,
        string email,
        string phone,
        decimal hourlyRate,
        string passwordHash,
        DateTime? createdAtUtc = null)
    {
        var timestamp = createdAtUtc ?? DateTime.UtcNow;

        return new User(
            Guid.NewGuid(),
            name.Trim(),
            role.Trim(),
            email.Trim().ToLowerInvariant(),
            phone.Trim(),
            hourlyRate,
            passwordHash,
            timestamp);
    }

    public void UpdateProfile(string name, string email, string phone, decimal hourlyRate, DateTime? updatedAtUtc = null)
    {
        Name = name.Trim();
        Email = email.Trim().ToLowerInvariant();
        Phone = phone.Trim();
        HourlyRate = hourlyRate;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    public void ChangePassword(string passwordHash, DateTime? updatedAtUtc = null)
    {
        PasswordHash = passwordHash;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    public void SetRefreshToken(string tokenHash, DateTime expiryUtc)
    {
        RefreshTokenHash = tokenHash;
        RefreshTokenExpiryUtc = expiryUtc;
    }

    public void RevokeRefreshToken()
    {
        RefreshTokenHash = null;
        RefreshTokenExpiryUtc = null;
    }

    public bool IsRefreshTokenValid(string candidateHash, DateTime nowUtc)
        => RefreshTokenHash is not null
           && RefreshTokenExpiryUtc is not null
           && RefreshTokenExpiryUtc > nowUtc
           && CryptographicEquals(RefreshTokenHash, candidateHash);

    public void Restore(DateTime? updatedAtUtc = null)
    {
        DeletedAtUtc = null;
        UpdatedAtUtc = updatedAtUtc ?? DateTime.UtcNow;
    }

    public void Deactivate(DateTime? updatedAtUtc = null)
    {
        var timestamp = updatedAtUtc ?? DateTime.UtcNow;
        DeletedAtUtc = timestamp;
        UpdatedAtUtc = timestamp;
    }

    private static bool CryptographicEquals(string a, string b)
    {
        if (a.Length != b.Length) return false;
        var diff = 0;
        for (var i = 0; i < a.Length; i++)
            diff |= a[i] ^ b[i];
        return diff == 0;
    }
}
