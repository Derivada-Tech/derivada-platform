using System.Security.Cryptography;
using System.Text;

namespace DerivadaTech.Application.Services;

/// <summary>
/// Generation and hashing of opaque secret tokens (invite + refresh tokens). The raw token is shown
/// once to the caller; only its SHA-256 hash is persisted, so a leaked database row can't be replayed.
/// </summary>
public static class SecureTokens
{
    public static string Generate()
    {
        var bytes = new byte[64];
        RandomNumberGenerator.Fill(bytes);
        return Convert.ToBase64String(bytes);
    }

    public static string Hash(string token)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToBase64String(bytes);
    }
}
