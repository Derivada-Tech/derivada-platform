using DerivadaTech.Domain.Aggregates.Employee;
using Microsoft.AspNetCore.Authorization;

namespace DerivadaTech.Infrastructure.Security;

/// <summary>
/// Requires the caller's active context to hold at least <see cref="Minimum"/> access.
/// The level is read from the "access" claim; higher levels include lower ones.
/// </summary>
public sealed class AccessLevelRequirement(AccessLevel minimum) : IAuthorizationRequirement
{
    public AccessLevel Minimum { get; } = minimum;
}

public sealed class AccessLevelHandler : AuthorizationHandler<AccessLevelRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        AccessLevelRequirement requirement)
    {
        var claim = context.User.FindFirst("access")?.Value;

        // No claim ⇒ legacy/user-context token ⇒ owner ⇒ full rights.
        var level = Enum.TryParse<AccessLevel>(claim, out var parsed)
            ? parsed
            : AccessLevel.Execute;

        if (level >= requirement.Minimum)
            context.Succeed(requirement);

        return Task.CompletedTask;
    }
}
