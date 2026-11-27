using System.Security.Claims;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Application.Services;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Exceptions;
using DerivadaTech.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;

namespace DerivadaTech.Application.Tests;

public class EmployeeAuthAppServiceTests
{
    [Fact]
    public async Task AcceptInvite_ThenLogin_Succeeds()
    {
        var employer = Guid.NewGuid();
        var employee = Employee.Create(employer, "Carol", "carol@example.com", 40, AccessLevel.Write);
        var inviteToken = SecureTokens.Generate();
        employee.IssueInvite(SecureTokens.Hash(inviteToken), DateTime.UtcNow.AddDays(7));

        var employees = new InMemoryEmployeeRepository(employee);
        var unitOfWork = new SpyUnitOfWork();
        var service = CreateService(employees, unitOfWork);

        await service.AcceptInviteAsync(new AcceptInviteRequest(inviteToken, "EmpPassword123!"));

        Assert.True(employee.IsActivated);
        Assert.Null(employee.InviteTokenHash);

        var tokens = await service.LoginAsync(new EmployeeLoginRequest("carol@example.com", "EmpPassword123!"));
        Assert.NotNull(tokens.AccessToken);
        Assert.NotNull(tokens.RefreshToken);
        Assert.NotNull(employee.RefreshTokenHash);
    }

    [Fact]
    public async Task Login_BeforeActivation_Throws()
    {
        var employee = Employee.Create(Guid.NewGuid(), "Carol", "carol@example.com", 40);
        var service = CreateService(new InMemoryEmployeeRepository(employee), new SpyUnitOfWork());

        await Assert.ThrowsAsync<InvalidCredentialsException>(
            () => service.LoginAsync(new EmployeeLoginRequest("carol@example.com", "whatever")));
    }

    [Fact]
    public async Task Login_WithWrongPassword_Throws()
    {
        var employee = Employee.Create(Guid.NewGuid(), "Carol", "carol@example.com", 40);
        var inviteToken = SecureTokens.Generate();
        employee.IssueInvite(SecureTokens.Hash(inviteToken), DateTime.UtcNow.AddDays(7));
        var service = CreateService(new InMemoryEmployeeRepository(employee), new SpyUnitOfWork());
        await service.AcceptInviteAsync(new AcceptInviteRequest(inviteToken, "EmpPassword123!"));

        await Assert.ThrowsAsync<InvalidCredentialsException>(
            () => service.LoginAsync(new EmployeeLoginRequest("carol@example.com", "WrongPassword!")));
    }

    [Fact]
    public async Task AcceptInvite_WithUnknownToken_Throws()
    {
        var service = CreateService(new InMemoryEmployeeRepository(), new SpyUnitOfWork());

        await Assert.ThrowsAsync<InvalidInviteException>(
            () => service.AcceptInviteAsync(new AcceptInviteRequest(SecureTokens.Generate(), "pwd")));
    }

    [Fact]
    public async Task Refresh_AfterLogout_Throws()
    {
        var employee = Employee.Create(Guid.NewGuid(), "Carol", "carol@example.com", 40);
        var inviteToken = SecureTokens.Generate();
        employee.IssueInvite(SecureTokens.Hash(inviteToken), DateTime.UtcNow.AddDays(7));
        var service = CreateService(new InMemoryEmployeeRepository(employee), new SpyUnitOfWork());
        await service.AcceptInviteAsync(new AcceptInviteRequest(inviteToken, "EmpPassword123!"));

        var tokens = await service.LoginAsync(new EmployeeLoginRequest("carol@example.com", "EmpPassword123!"));
        await service.LogoutAsync("carol@example.com");

        await Assert.ThrowsAsync<InvalidRefreshTokenException>(
            () => service.RefreshTokenAsync(tokens.AccessToken, tokens.RefreshToken));
    }

    private static EmployeeAuthAppService CreateService(IEmployeeRepository employees, IUnitOfWork unitOfWork)
    {
        return new EmployeeAuthAppService(
            employees,
            unitOfWork,
            new PasswordHasher<Employee>(),
            new StubAuthService(),
            new ConfigurationBuilder().Build());
    }

    private sealed class InMemoryEmployeeRepository(params Employee[] seed) : IEmployeeRepository
    {
        private readonly List<Employee> _employees = [.. seed];

        public Task AddAsync(Employee employee, CancellationToken cancellationToken = default)
        {
            _employees.Add(employee);
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<Employee>> GetAllAsync(Guid userId, CancellationToken cancellationToken = default)
            => Task.FromResult<IReadOnlyList<Employee>>(_employees.Where(e => e.UserId == userId).ToList());

        public Task<Employee?> GetByIdAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
            => Task.FromResult(_employees.SingleOrDefault(e => e.Id == id && e.UserId == userId));

        public Task<Employee?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
            => Task.FromResult(_employees.SingleOrDefault(e => e.Email == email.Trim().ToLowerInvariant()));

        public Task<Employee?> GetByInviteTokenHashAsync(string tokenHash, CancellationToken cancellationToken = default)
            => Task.FromResult(_employees.SingleOrDefault(e => e.InviteTokenHash == tokenHash));

        public Task<bool> EmailExistsAsync(string email, CancellationToken cancellationToken = default)
            => Task.FromResult(_employees.Any(e => e.Email == email.Trim().ToLowerInvariant()));

        public void Remove(Employee employee) => _employees.Remove(employee);
    }

    private sealed class SpyUnitOfWork : IUnitOfWork
    {
        public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) => Task.FromResult(1);
    }

    private sealed class StubAuthService : IAuthService
    {
        public string GenerateToken(TokenSubject subject, AuthContext context) => subject.Email;

        public string GenerateRefreshToken() => SecureTokens.Generate();

        public ClaimsPrincipal GetPrincipalFromExpiredToken(string token)
        {
            var identity = new ClaimsIdentity([new Claim(ClaimTypes.Name, token)]);
            return new ClaimsPrincipal(identity);
        }
    }
}
