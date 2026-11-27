using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Aggregates.Users;
using DerivadaTech.Domain.Exceptions;
using DerivadaTech.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace DerivadaTech.Application.Tests;

public class AuthAppServiceTests
{
    [Fact]
    public async Task RegisterAsync_WhenEmailIsAvailable_CreatesUserWithHashedPassword()
    {
        var users = new InMemoryUserRepository();
        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var request = new RegisterRequest(
            "Maria Silva",
            "MARIA@EXAMPLE.COM",
            "11999999999",
            "StrongPassword123!");

        await service.RegisterAsync(request);

        var user = Assert.Single(users.Users);
        Assert.Equal("Maria Silva", user.Name);
        Assert.Equal("User", user.Role);
        Assert.Equal("maria@example.com", user.Email);
        Assert.Equal("11999999999", user.Phone);
        Assert.NotEqual(request.Password, user.PasswordHash);
        Assert.Equal(1, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task RegisterAsync_WhenEmailAlreadyExists_ThrowsEmailAlreadyRegisteredException()
    {
        var users = new InMemoryUserRepository();
        await users.AddAsync(User.Create(
            "Existing User",
            "User",
            "maria@example.com",
            "11999999999",
            0,
            "hashed-password"));

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var request = new RegisterRequest(
            "Maria Silva",
            "maria@example.com",
            "11999999999",
            "StrongPassword123!");

        await Assert.ThrowsAsync<EmailAlreadyRegisteredException>(() => service.RegisterAsync(request));
        Assert.Equal(0, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task LoginAsync_WhenCredentialsAreValid_ReturnsTokenResponse()
    {
        var users = new InMemoryUserRepository();
        var user = CreateUserWithPassword("maria@example.com", "StrongPassword123!");
        await users.AddAsync(user);

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var request = new LoginRequest("maria@example.com", "StrongPassword123!");
        var response = await service.LoginAsync(request, CancellationToken.None);

        Assert.NotNull(response);
        Assert.NotNull(response.AccessToken);
        Assert.NotNull(response.RefreshToken);
        Assert.NotNull(user.RefreshTokenHash);
        Assert.Equal(1, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task LoginAsync_WhenCredentialsAreInvalid_ThrowsInvalidCredentialsException()
    {
        var users = new InMemoryUserRepository();
        await users.AddAsync(CreateUserWithPassword("maria@example.com", "StrongPassword123!"));

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var request = new LoginRequest("maria@example.com", "WrongPassword123!");
        await Assert.ThrowsAsync<InvalidCredentialsException>(() => service.LoginAsync(request, CancellationToken.None));
        Assert.Equal(0, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task LogoutAsync_WhenUserExists_RevokesRefreshToken()
    {
        var users = new InMemoryUserRepository();
        var user = CreateUserWithPassword("maria@example.com", "StrongPassword123!");
        await users.AddAsync(user);

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var request = new LoginRequest("maria@example.com", "StrongPassword123!");
        await service.LoginAsync(request, CancellationToken.None);

        await service.LogoutAsync(user.Id, CancellationToken.None);

        var savedUser = Assert.Single(users.Users);
        Assert.Null(savedUser.RefreshTokenHash);
        Assert.Equal(2, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task RefreshTokenAsync_WhenTokenIsExpired_ThrowsInvalidRefreshTokenException()
    {
        var users = new InMemoryUserRepository();
        var user = CreateUserWithPassword("maria@example.com", "StrongPassword123!");
        user.SetRefreshToken(HashRefreshToken("refresh-token"), DateTime.UtcNow.AddMinutes(-1));
        await users.AddAsync(user);

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        await Assert.ThrowsAsync<InvalidRefreshTokenException>(
            () => service.RefreshTokenAsync("maria@example.com", "refresh-token", CancellationToken.None));
        Assert.Equal(0, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task RefreshTokenAsync_WhenTokenIsInvalid_ThrowsInvalidRefreshTokenException()
    {
        var users = new InMemoryUserRepository();
        var user = CreateUserWithPassword("maria@example.com", "StrongPassword123!");
        user.SetRefreshToken(HashRefreshToken("refresh-token"), DateTime.UtcNow.AddMinutes(30));
        await users.AddAsync(user);

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        await Assert.ThrowsAsync<InvalidRefreshTokenException>(
            () => service.RefreshTokenAsync("maria@example.com", "wrong-refresh-token", CancellationToken.None));
        Assert.Equal(0, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task RefreshTokenAsync_WhenTokenIsRevoked_ThrowsInvalidRefreshTokenException()
    {
        var users = new InMemoryUserRepository();
        var user = CreateUserWithPassword("maria@example.com", "StrongPassword123!");
        await users.AddAsync(user);

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var request = new LoginRequest("maria@example.com", "StrongPassword123!");
        var response = await service.LoginAsync(request, CancellationToken.None);

        await service.LogoutAsync(user.Id, CancellationToken.None);
        var saveChangesBeforeRefresh = unitOfWork.SaveChangesCalls;

        await Assert.ThrowsAsync<InvalidRefreshTokenException>(
            () => service.RefreshTokenAsync(response.AccessToken, response.RefreshToken, CancellationToken.None));
        Assert.Equal(saveChangesBeforeRefresh, unitOfWork.SaveChangesCalls);
    }

    [Fact]
    public async Task RefreshTokenAsync_WhenTokenIsValid_ReturnsNewTokenResponse()
    {
        var users = new InMemoryUserRepository();
        var user = CreateUserWithPassword("maria@example.com", "StrongPassword123!");
        await users.AddAsync(user);

        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(users, unitOfWork);

        var loginResponse = await service.LoginAsync(
            new LoginRequest("maria@example.com", "StrongPassword123!"),
            CancellationToken.None);

        var refreshResponse = await service.RefreshTokenAsync(
            loginResponse.AccessToken,
            loginResponse.RefreshToken,
            CancellationToken.None);

        Assert.NotNull(refreshResponse.AccessToken);
        Assert.NotNull(refreshResponse.RefreshToken);
        Assert.Equal(2, unitOfWork.SaveChangesCalls);
    }

    private static AuthAppService CreateService(
        IUserRepository userRepository,
        IUnitOfWork unitOfWork)
    {
        return new AuthAppService(
            userRepository,
            unitOfWork,
            new PasswordHasher<User>(),
            new StubAuthService(),
            new ConfigurationBuilder().Build());
    }

    private static User CreateUserWithPassword(string email, string password)
    {
        var user = User.Create("Maria Silva", "User", email, "11999999999", 0, passwordHash: string.Empty);
        var passwordHash = new PasswordHasher<User>().HashPassword(user, password);
        user.ChangePassword(passwordHash);
        return user;
    }

    private static string HashRefreshToken(string token)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToBase64String(bytes);
    }

    private sealed class InMemoryUserRepository : IUserRepository
    {
        private readonly List<User> _users = [];

        public IReadOnlyList<User> Users => _users;

        public Task AddAsync(User user, CancellationToken cancellationToken = default)
        {
            _users.Add(user);
            return Task.CompletedTask;
        }

        public Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.Any(user => user.Email == email.Trim().ToLowerInvariant()));
        }

        public Task<IReadOnlyList<User>> GetAllAsync(CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyList<User>>(_users);
        }

        public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.SingleOrDefault(user => user.Id == id));
        }

        public Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.SingleOrDefault(user => user.Email == email.Trim().ToLowerInvariant()));
        }

        public void Remove(User user)
        {
            _users.Remove(user);
        }
    }

    private sealed class SpyUnitOfWork : IUnitOfWork
    {
        public int SaveChangesCalls { get; private set; }

        public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            SaveChangesCalls++;
            return Task.FromResult(1);
        }
    }

    private sealed class StubAuthService : IAuthService
    {
        public string GenerateToken(TokenSubject subject, AuthContext context) => subject.Email;

        public string GenerateRefreshToken() => "refresh-token";

        public ClaimsPrincipal GetPrincipalFromExpiredToken(string token)
        {
            var identity = new ClaimsIdentity([new Claim(ClaimTypes.Name, token)]);
            return new ClaimsPrincipal(identity);
        }
    }
}
