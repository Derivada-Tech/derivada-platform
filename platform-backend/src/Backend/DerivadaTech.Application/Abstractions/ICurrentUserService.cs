using DerivadaTech.Domain.Aggregates.Employee;
using DerivadaTech.Domain.Interfaces;

namespace DerivadaTech.Application.Abstractions;

public interface ICurrentUserService
{
    /// <summary>
    /// The tenant scope id for data access: the employer's user id when acting as an employee,
    /// otherwise the authenticated person's own user id. All data scoping keys off this.
    /// </summary>
    Guid UserId { get; }

    /// <summary>The authenticated person's own user id, regardless of the active context.</summary>
    Guid AuthenticatedUserId { get; }

    /// <summary>Whether the caller is acting as a user (owner) or as an employee.</summary>
    AuthContextType ContextType { get; }

    /// <summary>The access level of the active context (Execute for the owner/user context).</summary>
    AccessLevel AccessLevel { get; }

    bool IsAuthenticated { get; }
}
