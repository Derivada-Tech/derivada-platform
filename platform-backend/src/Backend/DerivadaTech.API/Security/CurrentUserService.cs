using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using DerivadaTech.Application.Abstractions;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Interfaces;

namespace DerivadaTech.API.Security;

public class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private ClaimsPrincipal? Principal => httpContextAccessor.HttpContext?.User;

    public Guid UserId
    {
        get
        {
            // Tenant scope: employer (tenant_id) when acting as employee, otherwise the person's own id.
            var claim = Principal?.FindFirst("tenant_id")?.Value
                ?? Principal?.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                ?? Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? Principal?.FindFirst("nameid")?.Value;

            if (string.IsNullOrEmpty(claim) || !Guid.TryParse(claim, out var id))
            {
                throw new UnauthorizedAccessException("Usuário não autenticado.");
            }
            return id;
        }
    }

    public Guid AuthenticatedUserId
    {
        get
        {
            var claim = Principal?.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                ?? Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? Principal?.FindFirst("nameid")?.Value;

            if (string.IsNullOrEmpty(claim) || !Guid.TryParse(claim, out var id))
            {
                throw new UnauthorizedAccessException("Usuário não autenticado.");
            }
            return id;
        }
    }

    public AuthContextType ContextType =>
        Principal?.FindFirst("ctx")?.Value == "employee"
            ? AuthContextType.Employee
            : AuthContextType.User;

    public AccessLevel AccessLevel =>
        Enum.TryParse<AccessLevel>(Principal?.FindFirst("access")?.Value, out var level)
            ? level
            : AccessLevel.Execute; // No claim ⇒ owner/legacy ⇒ full rights.

    public bool IsAuthenticated =>
        Principal?.Identity?.IsAuthenticated ?? false;
}
