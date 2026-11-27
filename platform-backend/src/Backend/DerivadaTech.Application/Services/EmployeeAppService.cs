using DerivadaTech.Application.Abstractions;
using DerivadaTech.Application.DTOs;
using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Exceptions;
using DerivadaTech.Domain.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace DerivadaTech.Application.Services;

public class EmployeeAppService(
    IEmployeeRepository employeeRepository,
    IUnitOfWork unitOfWork,
    ICurrentUserService currentUser,
    IPasswordHasher<Employee> passwordHasher)
{
    public async Task<IReadOnlyList<EmployeeResponse>> GetAllAsync(CancellationToken ct = default)
    {
        var employees = await employeeRepository.GetAllAsync(currentUser.UserId, ct);
        return employees.Select(Map).ToList();
    }

    public async Task<EmployeeResponse?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var employee = await employeeRepository.GetByIdAsync(id, currentUser.UserId, ct);
        return employee is null ? null : Map(employee);
    }

    /// <summary>Days an invite token stays valid before the employee must be re-invited.</summary>
    private const int InviteValidityDays = 7;

    public async Task<EmployeeResponse> CreateAsync(CreateEmployeeRequest request, CancellationToken ct = default)
    {
        if (await employeeRepository.EmailExistsAsync(request.Email, ct))
            throw new EmailAlreadyRegisteredException();

        var employee = Employee.Create(currentUser.UserId, request.Name, request.Email, request.HourlyRate, ParseAccessLevel(request.AccessLevel));

        // If an initial password is supplied, activate immediately (no invite). Otherwise issue an
        // activation invite: store only the token hash, return the raw token once to the employer.
        string? inviteToken = null;
        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            employee.SetPassword(passwordHasher.HashPassword(employee, request.Password));
        }
        else
        {
            inviteToken = SecureTokens.Generate();
            employee.IssueInvite(SecureTokens.Hash(inviteToken), DateTime.UtcNow.AddDays(InviteValidityDays));
        }

        await employeeRepository.AddAsync(employee, ct);
        await unitOfWork.SaveChangesAsync(ct);
        return Map(employee) with { InviteToken = inviteToken };
    }

    public async Task<EmployeeResponse?> UpdateAsync(Guid id, UpdateEmployeeRequest request, CancellationToken ct = default)
    {
        var employee = await employeeRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (employee is null) return null;

        employee.Update(request.Name, request.Email, request.HourlyRate, ParseAccessLevel(request.AccessLevel));
        await unitOfWork.SaveChangesAsync(ct);
        return Map(employee);
    }

    public static bool IsValidAccessLevel(string? accessLevel) => TryParseAccessLevel(accessLevel, out _);

    private static AccessLevel ParseAccessLevel(string? accessLevel) =>
        TryParseAccessLevel(accessLevel, out var parsed)
            ? parsed
            : throw new ArgumentOutOfRangeException(nameof(accessLevel), accessLevel, "Invalid access level.");

    private static bool TryParseAccessLevel(string? accessLevel, out AccessLevel parsed) =>
        Enum.TryParse(accessLevel?.Trim(), ignoreCase: true, out parsed) && Enum.IsDefined(parsed);

    public async Task<bool> DeleteAsync(Guid id, CancellationToken ct = default)
    {
        var employee = await employeeRepository.GetByIdAsync(id, currentUser.UserId, ct);
        if (employee is null) return false;

        employeeRepository.Remove(employee);
        await unitOfWork.SaveChangesAsync(ct);
        return true;
    }

    private static EmployeeResponse Map(Employee employee) =>
        new(employee.Id, employee.Name, employee.Email, employee.HourlyRate, employee.AccessLevel.ToString());
}
