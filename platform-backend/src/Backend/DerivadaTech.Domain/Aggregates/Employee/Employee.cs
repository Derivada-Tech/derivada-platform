namespace DerivadaTech.Domain.Aggregates.Employee;

public class Employee
{
    private Employee()
    {
    }

    private Employee(
        Guid id,
        Guid userId,
        string name,
        string email,
        decimal hourlyRate,
        AccessLevel accessLevel
    )
    {
        Id = id;
        UserId = userId;
        Name = name;
        HourlyRate = hourlyRate;
        Email = email;
        AccessLevel = accessLevel;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public decimal HourlyRate { get; private set; } = 0;
    public string Email { get; private set; } = string.Empty;
    public AccessLevel AccessLevel { get; private set; } = AccessLevel.Read;

    // Set once the employee accepts their invite and chooses a password.
    public string? PasswordHash { get; private set; }
    public string? RefreshTokenHash { get; private set; }
    public DateTime? RefreshTokenExpiryUtc { get; private set; }
    public string? InviteTokenHash { get; private set; }
    public DateTime? InviteTokenExpiryUtc { get; private set; }

    /// <summary>An employee can log in only after accepting their invite and setting a password.</summary>
    public bool IsActivated => PasswordHash is not null;

    public static Employee Create(Guid userId, string name, string email, decimal hourlyRate, AccessLevel accessLevel = AccessLevel.Read)
    {
        return new Employee(Guid.NewGuid(), userId, name.Trim(), email.Trim().ToLowerInvariant(), hourlyRate, accessLevel);
    }

    public void Update(string name, string email, decimal hourlyRate, AccessLevel accessLevel)
    {
        Name = name.Trim();
        Email = email.Trim().ToLowerInvariant();
        HourlyRate = hourlyRate;
        AccessLevel = accessLevel;
    }

    public void IssueInvite(string tokenHash, DateTime expiryUtc)
    {
        InviteTokenHash = tokenHash;
        InviteTokenExpiryUtc = expiryUtc;
    }

    public bool IsInviteValid(string candidateHash, DateTime nowUtc)
        => InviteTokenHash is not null
           && InviteTokenExpiryUtc is not null
           && InviteTokenExpiryUtc > nowUtc
           && CryptographicEquals(InviteTokenHash, candidateHash);

    /// <summary>Consume the invite and activate the account with the chosen password hash.</summary>
    public void AcceptInvite(string passwordHash)
    {
        PasswordHash = passwordHash;
        InviteTokenHash = null;
        InviteTokenExpiryUtc = null;
    }

    /// <summary>
    /// Set the password directly (activating the account) without an invite — used when an employer
    /// provides an initial password at creation. Also clears any pending invite.
    /// </summary>
    public void SetPassword(string passwordHash)
    {
        PasswordHash = passwordHash;
        InviteTokenHash = null;
        InviteTokenExpiryUtc = null;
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

    private static bool CryptographicEquals(string a, string b)
    {
        if (a.Length != b.Length) return false;
        var diff = 0;
        for (var i = 0; i < a.Length; i++)
            diff |= a[i] ^ b[i];
        return diff == 0;
    }
}
