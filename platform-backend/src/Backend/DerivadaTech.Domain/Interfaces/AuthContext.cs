using DerivadaTech.Domain.Aggregates.Employee;

namespace DerivadaTech.Domain.Interfaces;

public enum AuthContextType
{
    User,
    Employee
}

/// <summary>Identity fields written to a token's subject claims, independent of any aggregate type.</summary>
public sealed record TokenSubject(Guid Id, string Email, string Name, string Role);

/// <summary>
/// The context an authenticated person is acting in for a given token: either their own
/// user account, or as an employee inside an employer's tenant with a restricted access level.
/// </summary>
public sealed record AuthContext(Guid TenantId, AuthContextType Type, Guid? EmployeeId, AccessLevel Access)
{
    /// <summary>The person operates in their own tenant with full (owner) rights.</summary>
    public static AuthContext ForUser(Guid userId) =>
        new(userId, AuthContextType.User, null, AccessLevel.Execute);

    /// <summary>The person operates inside the employer's tenant, gated by their access level.</summary>
    public static AuthContext ForEmployee(Guid employerUserId, Guid employeeId, AccessLevel access) =>
        new(employerUserId, AuthContextType.Employee, employeeId, access);
}
