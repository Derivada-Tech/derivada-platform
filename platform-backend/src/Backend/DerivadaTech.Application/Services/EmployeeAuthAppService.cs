using System.Security.Claims;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Exceptions;
using DerivadaTech.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace DerivadaTech.Application.Services;

/// <summary>
/// Authentication for employees, who hold their own credentials (independent of any User account)
/// and log in via the dedicated employee endpoints. Tokens are issued in the employee context, so
/// they scope to the employer's tenant and carry the employee's access level.
/// </summary>
public class EmployeeAuthAppService(
    IEmployeeRepository employeeRepository,
    IUnitOfWork unitOfWork,
    IPasswordHasher<Employee> passwordHasher,
    IAuthService authService,
    IConfiguration configuration)
{
    public async Task AcceptInviteAsync(AcceptInviteRequest request, CancellationToken ct = default)
    {
        var employee = await employeeRepository.GetByInviteTokenHashAsync(SecureTokens.Hash(request.Token), ct);
        if (employee is null || !employee.IsInviteValid(SecureTokens.Hash(request.Token), DateTime.UtcNow))
            throw new InvalidInviteException();

        var passwordHash = passwordHasher.HashPassword(employee, request.Password);
        employee.AcceptInvite(passwordHash);
        await unitOfWork.SaveChangesAsync(ct);
    }

    public async Task<TokenResponse> LoginAsync(EmployeeLoginRequest request, CancellationToken ct = default)
    {
        var employee = await employeeRepository.GetByEmailAsync(request.Email, ct);
        if (employee is null || !employee.IsActivated)
            throw new InvalidCredentialsException();

        var verification = passwordHasher.VerifyHashedPassword(employee, employee.PasswordHash!, request.Password);
        if (verification == PasswordVerificationResult.Failed)
            throw new InvalidCredentialsException();

        return await IssueTokensAsync(employee, ct);
    }

    public async Task<TokenResponse> RefreshTokenAsync(string accessToken, string refreshToken, CancellationToken ct = default)
    {
        var principal = authService.GetPrincipalFromExpiredToken(accessToken);
        var email = principal.FindFirst(ClaimTypes.Name)?.Value
            ?? principal.Identity?.Name;

        if (string.IsNullOrEmpty(email))
            throw new InvalidRefreshTokenException();

        var employee = await employeeRepository.GetByEmailAsync(email, ct);
        if (employee is null)
            throw new InvalidRefreshTokenException();

        if (!employee.IsRefreshTokenValid(SecureTokens.Hash(refreshToken), DateTime.UtcNow))
            throw new InvalidRefreshTokenException();

        return await IssueTokensAsync(employee, ct);
    }

    public async Task LogoutAsync(string email, CancellationToken ct = default)
    {
        var employee = await employeeRepository.GetByEmailAsync(email, ct);
        if (employee is null) return;

        employee.RevokeRefreshToken();
        await unitOfWork.SaveChangesAsync(ct);
    }

    private async Task<TokenResponse> IssueTokensAsync(Employee employee, CancellationToken ct)
    {
        var subject = new TokenSubject(employee.Id, employee.Email, employee.Name, "Employee");
        var context = AuthContext.ForEmployee(employee.UserId, employee.Id, employee.AccessLevel);

        var accessToken = authService.GenerateToken(subject, context);
        var refreshToken = authService.GenerateRefreshToken();
        var refreshDays = configuration.GetValue<int>("Jwt:RefreshTokenDays", 7);

        employee.SetRefreshToken(SecureTokens.Hash(refreshToken), DateTime.UtcNow.AddDays(refreshDays));
        await unitOfWork.SaveChangesAsync(ct);

        return new TokenResponse(accessToken, refreshToken);
    }
}
