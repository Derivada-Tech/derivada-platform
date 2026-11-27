using System.Security.Claims;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DerivadaTech.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AuthAppService authAppService) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request, CancellationToken ct)
    {
        try
        {
            await authAppService.RegisterAsync(request, ct);
            return Ok(new { message = "Usuário registrado com sucesso." });
        }
        catch (EmailAlreadyRegisteredException ex)
        {
            return UnprocessableEntity(new { error = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        try
        {
            var response = await authAppService.LoginAsync(request, ct);
            return Ok(response);
        }
        catch (InvalidCredentialsException ex)
        {
            return Unauthorized(new { error = ex.Message });
        }
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshRequest request, CancellationToken ct)
    {
        try
        {
            var response = await authAppService.RefreshTokenAsync(request.AccessToken, request.RefreshToken, ct);
            return Ok(response);
        }
        catch (InvalidRefreshTokenException ex)
        {
            return Unauthorized(new { error = ex.Message });
        }
        catch (Microsoft.IdentityModel.Tokens.SecurityTokenException)
        {
            return Unauthorized(new { error = "Token inválido." });
        }
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        // MapInboundClaims is disabled, so claims keep their JWT names ("sub"/"nameid"), not the
        // long ClaimTypes.NameIdentifier URI.
        var userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value
            ?? User.FindFirst("nameid")?.Value
            ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        await authAppService.LogoutAsync(userId, ct);
        return NoContent();
    }
}
