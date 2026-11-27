namespace DerivadaTech.Domain.Aggregates.Employee;

/// <summary>
/// Hierarchical access level granted to an employee within an employer's tenant.
/// Higher levels include the rights of all lower ones (Execute ⊇ Write ⊇ Read).
/// </summary>
public enum AccessLevel
{
    Read = 1,
    Write = 2,
    Execute = 3
}
