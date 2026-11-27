using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Users;
using DerivadaTech.Domain.Exceptions;
using DerivadaTech.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace DerivadaTech.Application.Services;

public class AuthAppService(
    IUserRepository userRepository,
    IUnitOfWork unitOfWork,
    IPasswordHasher<User> passwordHasher,
    IAuthService authService,
    IConfiguration configuration)
{
    public async Task RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        if (await userRepository.EmailExistsAsync(request.Email, ct))
            throw new EmailAlreadyRegisteredException();

        var user = User.Create(request.Name, "User", request.Email, request.Phone, hourlyRate: 0m, passwordHash: string.Empty);
        var passwordHash = passwordHasher.HashPassword(user, request.Password);
        user.ChangePassword(passwordHash);

        await userRepository.AddAsync(user, ct);
        await unitOfWork.SaveChangesAsync(ct);
    }

    public async Task<TokenResponse> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var user = await userRepository.GetByEmailAsync(request.Email, ct)
            ?? throw new InvalidCredentialsException();

        var verification = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (verification == PasswordVerificationResult.Failed)
            throw new InvalidCredentialsException();

        return await IssueTokensAsync(user, ct);
    }

    public async Task LogoutAsync(Guid userId, CancellationToken ct)
    {
        var user = await userRepository.GetByIdAsync(userId, ct);
        if (user is null) return;

        user.RevokeRefreshToken();
        await unitOfWork.SaveChangesAsync(ct);
    }

    public async Task<TokenResponse> RefreshTokenAsync(string accessToken, string refreshToken, CancellationToken ct)
    {
        var principal = authService.GetPrincipalFromExpiredToken(accessToken);
        var email = principal.FindFirst(ClaimTypes.Name)?.Value
            ?? principal.Identity?.Name;

        if (string.IsNullOrEmpty(email))
            throw new InvalidRefreshTokenException();

        var user = await userRepository.GetByEmailAsync(email, ct);
        if (user is null)
            throw new InvalidRefreshTokenException();

        if (!user.IsRefreshTokenValid(HashRefreshToken(refreshToken), DateTime.UtcNow))
            throw new InvalidRefreshTokenException();

        return await IssueTokensAsync(user, ct);
    }

    private async Task<TokenResponse> IssueTokensAsync(User user, CancellationToken ct)
    {
        var subject = new TokenSubject(user.Id, user.Email, user.Name, user.Role);
        var accessToken = authService.GenerateToken(subject, AuthContext.ForUser(user.Id));
        var refreshToken = authService.GenerateRefreshToken();
        var refreshDays = configuration.GetValue<int>("Jwt:RefreshTokenDays", 7);

        user.SetRefreshToken(HashRefreshToken(refreshToken), DateTime.UtcNow.AddDays(refreshDays));
        await unitOfWork.SaveChangesAsync(ct);

        return new TokenResponse(accessToken, refreshToken);
    }

    private static string HashRefreshToken(string token)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToBase64String(bytes);
    }
}
