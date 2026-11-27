using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DerivadaTech.API.Controllers;

[ApiController]
[Route("api/auth/employee")]
public class EmployeeAuthController(EmployeeAuthAppService employeeAuthAppService) : ControllerBase
{
    [HttpPost("accept-invite")]
    public async Task<IActionResult> AcceptInvite([FromBody] AcceptInviteRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Token) || string.IsNullOrWhiteSpace(request.Password))
            return ValidationProblem("Token e senha são obrigatórios.");

        try
        {
            await employeeAuthAppService.AcceptInviteAsync(request, ct);
            return Ok(new { message = "Senha definida com sucesso." });
        }
        catch (InvalidInviteException ex)
        {
            return UnprocessableEntity(new { error = ex.Message });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] EmployeeLoginRequest request, CancellationToken ct)
    {
        try
        {
            var response = await employeeAuthAppService.LoginAsync(request, ct);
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
            var response = await employeeAuthAppService.RefreshTokenAsync(request.AccessToken, request.RefreshToken, ct);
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
        // MapInboundClaims is disabled, so claims keep their JWT names (e.g. "email"), not the
        // long ClaimTypes URIs.
        var email = User.FindFirst(JwtRegisteredClaimNames.Email)?.Value
            ?? User.FindFirst(ClaimTypes.Email)?.Value;
        if (string.IsNullOrEmpty(email))
            return Unauthorized();

        await employeeAuthAppService.LogoutAsync(email, ct);
        return NoContent();
    }
}
