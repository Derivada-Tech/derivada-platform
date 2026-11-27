using System.Security.Claims;

namespace DerivadaTech.Domain.Interfaces;

public interface IAuthService
{
    string GenerateToken(TokenSubject subject, AuthContext context);
    string GenerateRefreshToken();
    ClaimsPrincipal GetPrincipalFromExpiredToken(string token);
}
